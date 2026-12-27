import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip';
import { AnimatePresence, motion } from 'motion/react';
import { ReactElement, ReactNode, useCallback, useEffect, useRef, useState } from 'react';

import { useLastInteractionWasTouch } from '@/hooks/use-interaction-modality';
import { useOverlayMotion } from '@/hooks/use-overlay-motion';
import { cn } from '@/lib/utilities';

import { TooltipSurface } from './tooltip-surface';

const LONG_PRESS_DURATION = 700;

function useTouchGatedTooltip() {
	const [open, setOpen] = useState(false);
	const getLastInteractionWasTouch = useLastInteractionWasTouch();
	const longPressTimerReference = useRef<ReturnType<typeof setTimeout>>(undefined);
	const longPressFiredReference = useRef(false);
	const mountedReference = useRef(false);

	useEffect(() => {
		const frame = requestAnimationFrame(() => {
			mountedReference.current = true;
		});
		return () => cancelAnimationFrame(frame);
	}, []);

	const onTriggerTouchStart = useCallback(() => {
		longPressFiredReference.current = false;
		longPressTimerReference.current = setTimeout(() => {
			longPressFiredReference.current = true;
			setOpen(true);
		}, LONG_PRESS_DURATION);
	}, []);

	const cancelLongPress = useCallback(() => {
		clearTimeout(longPressTimerReference.current);
	}, []);

	useEffect(() => {
		return () => clearTimeout(longPressTimerReference.current);
	}, []);

	const onOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (nextOpen) {
				if (!mountedReference.current) return;
				if (!getLastInteractionWasTouch() || longPressFiredReference.current) {
					setOpen(true);
				}
			} else {
				longPressFiredReference.current = false;
				setOpen(false);
			}
		},
		[getLastInteractionWasTouch],
	);

	return { open, onOpenChange, onTriggerTouchStart, cancelLongPress };
}

interface TooltipProperties {
	readonly children?: ReactElement<Record<string, unknown>>;
	readonly content?: ReactNode;
	readonly side?: 'top' | 'right' | 'bottom' | 'left';
	readonly delayDuration?: number;
	readonly className?: string;
	readonly forceOpen?: boolean;
	readonly showArrow?: boolean;
}

function TooltipProvider({ children }: { children: ReactNode }) {
	return <BaseTooltip.Provider delay={300}>{children}</BaseTooltip.Provider>;
}
TooltipProvider.displayName = 'Tooltip.Provider';

function TooltipRoot({
	children,
	content,
	side = 'top',
	delayDuration,
	className,
	forceOpen = false,
	showArrow = true,
}: TooltipProperties) {
	const { open, onOpenChange, onTriggerTouchStart, cancelLongPress } = useTouchGatedTooltip();
	const overlayMotion = useOverlayMotion(0.85);
	const [popupElement, setPopupElement] = useState<HTMLDivElement | null>(null);
	const isOpen = forceOpen || open;

	const handleOpenChange = useCallback(
		(nextOpen: boolean, eventDetails: BaseTooltip.Root.ChangeEventDetails) => {
			if (forceOpen) return;
			// An action can finish before its native blur arrives; hovering still keeps the tooltip open.
			if (
				!nextOpen &&
				eventDetails.reason === 'trigger-focus' &&
				eventDetails.event.target instanceof Element &&
				eventDetails.event.target.matches(':hover')
			) {
				eventDetails.cancel();
				return;
			}
			onOpenChange(nextOpen);
		},
		[forceOpen, onOpenChange],
	);

	if (!children) return null;
	const popupClassName = cn(
		'relative isolate origin-(--transform-origin) rounded-full border border-edge bg-popover px-2 py-1 text-xs font-bold text-popover-foreground shadow-sm select-none',
		className,
	);

	return (
		<BaseTooltip.Root open={isOpen} onOpenChange={handleOpenChange}>
			<BaseTooltip.Trigger
				closeOnClick={false}
				delay={delayDuration}
				onTouchStart={onTriggerTouchStart}
				onTouchEnd={cancelLongPress}
				onTouchMove={cancelLongPress}
				render={children}
			/>
			<AnimatePresence initial={false}>
				{isOpen && (
					<BaseTooltip.Portal keepMounted>
						<BaseTooltip.Positioner side={side} sideOffset={showArrow ? 12 : 6} arrowPadding={12} className="z-100">
							<BaseTooltip.Popup
								ref={setPopupElement}
								role="tooltip"
								render={<motion.div {...overlayMotion} />}
								className={popupClassName}
								style={showArrow ? { background: 'none', borderColor: 'transparent' } : undefined}
							>
								{content}
								{showArrow && (
									<BaseTooltip.Arrow
										data-slot="tooltip-arrow"
										className="neo-tooltip-arrow"
										render={(properties, state) => {
											if (state.side === 'inline-start' || state.side === 'inline-end') return <div {...properties} />;
											return (
												<TooltipSurface
													popup={popupElement}
													side={state.side}
													arrowProperties={properties}
													surfaceClassName={popupClassName}
												/>
											);
										}}
									/>
								)}
							</BaseTooltip.Popup>
						</BaseTooltip.Positioner>
					</BaseTooltip.Portal>
				)}
			</AnimatePresence>
		</BaseTooltip.Root>
	);
}
TooltipRoot.displayName = 'Tooltip';

export const Tooltip = Object.assign(TooltipRoot, {
	Provider: TooltipProvider,
});
