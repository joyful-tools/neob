import { Popover } from '@base-ui/react/popover';
import { motion, useAnimationControls, type TargetAndTransition, type Transition } from 'motion/react';
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';

import { Button, buttonVariants } from '@/components/ui/button';
import { useConfirmationScale } from '@/hooks/use-confirmation-scale';
import { useQueuedAction } from '@/hooks/use-queued-action';
import { afterAction } from '@/lib/actions';
import { cn } from '@/lib/utilities';

import type { ButtonProperties } from '@/components/ui/button';
import type { Action } from '@/lib/actions';
import type { KeyboardEvent, ReactNode } from 'react';

interface ConfirmButtonProperties {
	readonly children: ReactNode;
	readonly title: string;
	readonly description?: string;
	readonly confirmLabel: string;
	readonly cancelLabel?: string;
	readonly action: Action;
	readonly variant?: ButtonProperties['variant'];
	readonly color?: ButtonProperties['color'];
	readonly size?: ButtonProperties['size'];
	readonly confirmVariant?: ButtonProperties['variant'];
	readonly confirmColor?: ButtonProperties['color'];
	readonly className?: string;
	readonly disabled?: boolean;
}

const springOpen: Transition = {
	type: 'spring',
	stiffness: 550,
	damping: 35,
};

const springClose: Transition = {
	type: 'spring',
	stiffness: 700,
	damping: 40,
};

const contentExitDuration = 0.06;

const labelProperties = [
	'width',
	'white-space',
	'overflow-wrap',
	'word-break',
	'font-family',
	'font-size',
	'font-style',
	'font-weight',
	'letter-spacing',
	'line-height',
	'text-align',
	'text-transform',
];

export function ConfirmButton({
	children,
	title,
	description,
	confirmLabel,
	cancelLabel = 'Cancel',
	action,
	variant = 'subtle',
	color,
	size = 'sm',
	confirmVariant = 'danger',
	confirmColor,
	className,
	disabled = false,
}: ConfirmButtonProperties) {
	const [anchorElement, setAnchorElement] = useState<HTMLDivElement | null>(null);
	const [open, setOpen] = useState(false);
	const [popupElement, setPopupElement] = useState<HTMLDivElement | null>(null);
	const [morphTarget, setMorphTarget] = useState<TargetAndTransition | null>(null);
	const [morphBorderTarget, setMorphBorderTarget] = useState<TargetAndTransition | null>(null);
	const { popupScale, labelScale } = useConfirmationScale();
	const [surfaceHandedOff, setSurfaceHandedOff] = useState(false);
	const [opening, setOpening] = useState(false);
	const [closing, setClosing] = useState(false);
	const openRef = useRef(false);
	const titleId = useId();
	const descriptionId = useId();
	const wasOpen = useRef(false);
	const confirmButtonRef = useRef<HTMLButtonElement | null>(null);
	const cancelButtonRef = useRef<HTMLButtonElement>(null);
	const triggerButtonRef = useRef<HTMLButtonElement>(null);
	const triggerLabelRef = useRef<HTMLSpanElement>(null);
	const morphLabelRef = useRef<HTMLSpanElement>(null);
	const closingRef = useRef(false);
	const popupAnimation = useAnimationControls();
	const borderAnimation = useAnimationControls();

	const closeOverlay = useCallback(() => {
		if (closingRef.current) return;
		openRef.current = false;

		if (!morphTarget) {
			setOpen(false);
			setOpening(false);
			setSurfaceHandedOff(false);
			return;
		}

		closingRef.current = true;
		setClosing(true);
		const animations = [popupAnimation.start({ ...morphTarget, transition: springClose })];
		if (morphBorderTarget) animations.push(borderAnimation.start({ ...morphBorderTarget, transition: springClose }));
		void Promise.all(animations).then(() => {
			setOpen(false);
			setSurfaceHandedOff(false);
			setMorphTarget(null);
			setMorphBorderTarget(null);
			setOpening(false);
			setClosing(false);
			closingRef.current = false;
		});
	}, [borderAnimation, morphBorderTarget, morphTarget, popupAnimation]);

	const openOverlay = useCallback(() => {
		openRef.current = true;
		setOpening(true);
		setOpen(true);
	}, []);

	const { runAction, isPending } = useQueuedAction(() => afterAction(action(), closeOverlay));

	useEffect(() => {
		if (open) {
			wasOpen.current = true;
		}
	}, [open]);

	useLayoutEffect(() => {
		if (open || surfaceHandedOff || !wasOpen.current) return;

		triggerButtonRef.current?.focus();
		wasOpen.current = false;
	}, [open, surfaceHandedOff]);

	const handleOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (nextOpen) {
				openOverlay();
				return;
			}

			if (!isPending) closeOverlay();
		},
		[closeOverlay, isPending, openOverlay],
	);

	function handleKeyDown(event: KeyboardEvent) {
		switch (event.key) {
			case 'Escape': {
				event.preventDefault();
				event.stopPropagation();
				if (!isPending) {
					closeOverlay();
				}
				return;
			}
			case 'Tab':
			case 'ArrowLeft':
			case 'ArrowRight': {
				event.preventDefault();
				event.stopPropagation();
				if (document.activeElement === confirmButtonRef.current) {
					cancelButtonRef.current?.focus();
				} else {
					confirmButtonRef.current?.focus();
				}
				return;
			}
			default: {
				return;
			}
		}
	}

	useLayoutEffect(() => {
		const trigger = triggerButtonRef.current;
		const triggerLabel = triggerLabelRef.current;
		const morphLabel = morphLabelRef.current;
		if (!open || !anchorElement || !popupElement || !trigger || !triggerLabel || !morphLabel) return;

		const ownerWindow = popupElement.ownerDocument.defaultView;
		if (!ownerWindow) return;

		let animationFrame = ownerWindow.requestAnimationFrame(() => {
			if (!openRef.current) return;
			const anchorBounds = anchorElement.getBoundingClientRect();
			const popupBounds = popupElement.getBoundingClientRect();
			if (popupBounds.width === 0 || popupBounds.height === 0) return;
			const scaleX = anchorBounds.width / popupBounds.width;
			const scaleY = anchorBounds.height / popupBounds.height;

			const triggerStyles = ownerWindow.getComputedStyle(trigger);
			const labelStyles = ownerWindow.getComputedStyle(triggerLabel);
			const popupStyles = ownerWindow.getComputedStyle(popupElement);
			const triggerRadius = Number.parseFloat(triggerStyles.borderTopLeftRadius);
			const popupRadius = popupStyles.borderTopLeftRadius;
			const popupBackgroundColor = popupStyles.backgroundColor;
			const popupColor = popupStyles.color;
			const popupBoxShadow = popupStyles.boxShadow;
			const popupBorderTopWidth = popupStyles.borderTopWidth;
			const popupBorderRightWidth = popupStyles.borderRightWidth;
			const popupBorderBottomWidth = popupStyles.borderBottomWidth;
			const popupBorderLeftWidth = popupStyles.borderLeftWidth;
			const popupBorderTopColor = popupStyles.borderTopColor;
			const popupBorderRightColor = popupStyles.borderRightColor;
			const popupBorderBottomColor = popupStyles.borderBottomColor;
			const popupBorderLeftColor = popupStyles.borderLeftColor;
			const borderTarget: TargetAndTransition = {
				borderTopWidth: `${Math.max(0, Number.parseFloat(triggerStyles.borderTopWidth) / scaleY - Number.parseFloat(popupBorderTopWidth))}px`,
				borderRightWidth: `${Math.max(0, Number.parseFloat(triggerStyles.borderRightWidth) / scaleX - Number.parseFloat(popupBorderRightWidth))}px`,
				borderBottomWidth: `${Math.max(0, Number.parseFloat(triggerStyles.borderBottomWidth) / scaleY - Number.parseFloat(popupBorderBottomWidth))}px`,
				borderLeftWidth: `${Math.max(0, Number.parseFloat(triggerStyles.borderLeftWidth) / scaleX - Number.parseFloat(popupBorderLeftWidth))}px`,
				borderTopColor: triggerStyles.borderTopColor,
				borderRightColor: triggerStyles.borderRightColor,
				borderBottomColor: triggerStyles.borderBottomColor,
				borderLeftColor: triggerStyles.borderLeftColor,
			};
			const target: TargetAndTransition = {
				x: anchorBounds.left + anchorBounds.width / 2 - (popupBounds.left + popupBounds.width / 2),
				y: anchorBounds.top + anchorBounds.height / 2 - (popupBounds.top + popupBounds.height / 2),
				scaleX,
				scaleY,
				borderRadius: `${triggerRadius / scaleX}px / ${triggerRadius / scaleY}px`,
				backgroundColor: triggerStyles.backgroundColor,
				color: triggerStyles.color,
				boxShadow: triggerStyles.boxShadow,
				borderTopColor: triggerStyles.borderTopColor,
				borderRightColor: triggerStyles.borderRightColor,
				borderBottomColor: triggerStyles.borderBottomColor,
				borderLeftColor: triggerStyles.borderLeftColor,
				opacity: 1,
			};

			setMorphTarget(target);
			setMorphBorderTarget(borderTarget);
			for (const property of labelProperties) {
				morphLabel.style.setProperty(property, labelStyles.getPropertyValue(property));
			}
			borderAnimation.set(borderTarget);
			popupAnimation.set(target);
			animationFrame = ownerWindow.requestAnimationFrame(() => {
				// Cancelling between frames must not restart the opening animation.
				if (!openRef.current) return;
				setSurfaceHandedOff(true);
				void popupAnimation
					.start({
						x: 0,
						y: 0,
						scaleX: 1,
						scaleY: 1,
						borderRadius: `${popupRadius} / ${popupRadius}`,
						backgroundColor: popupBackgroundColor,
						color: popupColor,
						boxShadow: popupBoxShadow,
						borderTopColor: popupBorderTopColor,
						borderRightColor: popupBorderRightColor,
						borderBottomColor: popupBorderBottomColor,
						borderLeftColor: popupBorderLeftColor,
						opacity: 1,
						transition: springOpen,
					})
					.then(() => setOpening(false));
				void borderAnimation.start({
					borderTopWidth: 0,
					borderRightWidth: 0,
					borderBottomWidth: 0,
					borderLeftWidth: 0,
					transition: springOpen,
				});
			});
		});

		return () => {
			ownerWindow.cancelAnimationFrame(animationFrame);
		};
	}, [anchorElement, borderAnimation, open, popupAnimation, popupElement]);

	return (
		<Popover.Root open={open} onOpenChange={handleOpenChange}>
			<div ref={setAnchorElement} className="relative inline-flex items-center justify-center">
				<button
					ref={triggerButtonRef}
					type="button"
					className={cn(buttonVariants({ variant, color, size, className }), 'relative')}
					disabled={disabled}
					aria-hidden={open || undefined}
					tabIndex={open ? -1 : undefined}
					onClick={openOverlay}
					style={{
						transition: 'none',
						pointerEvents: open ? 'none' : undefined,
						visibility: surfaceHandedOff ? 'hidden' : undefined,
					}}
					data-morph-source={surfaceHandedOff ? 'hidden' : undefined}
				>
					<span ref={triggerLabelRef} className="inline-flex items-center gap-2">
						{children}
					</span>
				</button>
			</div>
			{open ? (
				<Popover.Portal>
					<Popover.Positioner
						anchor={anchorElement}
						positionMethod="fixed"
						side="bottom"
						sideOffset={({ anchor, positioner }) => -(anchor.height + positioner.height) / 2}
						collisionBoundary={anchorElement?.ownerDocument.documentElement}
						collisionPadding={8}
						collisionAvoidance={{ side: 'shift', align: 'shift', fallbackAxisSide: 'none' }}
						sticky
						className="z-100"
					>
						<Popover.Popup
							ref={setPopupElement}
							render={
								<motion.div
									initial={{ opacity: 0, scaleX: 1, scaleY: 1 }}
									animate={popupAnimation}
									style={{ ...popupScale, transformOrigin: 'center' }}
								/>
							}
							initialFocus={cancelButtonRef}
							finalFocus={false}
							className={cn(
								`relative flex max-h-[min(var(--available-height),calc(100vh-1rem))] max-w-[min(24rem,calc(100vw-1rem))] min-w-[min(14rem,calc(100vw-1rem))] flex-col items-center overflow-hidden rounded-xl border-2 border-edge bg-popover p-3 wrap-anywhere text-popover-foreground shadow-md outline-hidden`,
							)}
							role="dialog"
							aria-labelledby={titleId}
							aria-describedby={description ? descriptionId : undefined}
							aria-busy={isPending || undefined}
							data-pending={isPending ? '' : undefined}
							data-opening={opening ? '' : undefined}
							data-closing={closing ? '' : undefined}
							onKeyDown={handleKeyDown}
						>
							<motion.span
								aria-hidden="true"
								initial={false}
								animate={borderAnimation}
								style={{ borderRadius: 'inherit', borderStyle: 'solid' }}
								className="pointer-events-none absolute inset-0"
							/>
							<motion.div
								initial={{ opacity: 0 }}
								animate={{ opacity: closing ? 0 : 1 }}
								transition={{ duration: closing ? contentExitDuration : 0.18, ease: 'easeOut' }}
								className="flex w-full flex-col items-center"
							>
								<Popover.Title id={titleId} className="w-full text-center text-sm font-bold text-popover-foreground">
									{title}
								</Popover.Title>
								{description && (
									<Popover.Description
										id={descriptionId}
										className="mt-1 w-full text-center text-xs/relaxed text-black/60 dark:text-white/60"
									>
										{description}
									</Popover.Description>
								)}
								<div className="mt-3 flex w-full min-w-0 items-center justify-center gap-1.5">
									<Button
										ref={cancelButtonRef}
										type="button"
										variant="subtle"
										size="sm"
										disabled={isPending}
										className="h-auto min-h-7 max-w-full min-w-0 px-3 py-1 whitespace-normal"
										action={closeOverlay}
									>
										{cancelLabel}
									</Button>
									<Button
										ref={confirmButtonRef}
										type="button"
										variant={confirmVariant}
										color={confirmColor}
										size="sm"
										action={runAction}
										className="h-auto min-h-7 max-w-full min-w-0 px-3 py-1 whitespace-normal"
									>
										{confirmLabel}
									</Button>
								</div>
							</motion.div>
							<motion.span
								aria-hidden="true"
								initial={false}
								animate={{ opacity: closing ? 1 : 0 }}
								transition={{ delay: closing ? contentExitDuration : 0, duration: 0.12, ease: 'easeOut' }}
								style={labelScale}
								className="pointer-events-none absolute inset-0 flex items-center justify-center"
								data-morph-label=""
							>
								<span ref={morphLabelRef} className="inline-flex shrink-0 items-center gap-2">
									{children}
								</span>
							</motion.span>
						</Popover.Popup>
					</Popover.Positioner>
				</Popover.Portal>
			) : null}
		</Popover.Root>
	);
}
ConfirmButton.displayName = 'ConfirmButton';
