import { AlertDialog as AlertDialogPrimitive } from '@base-ui/react/alert-dialog';
import { type VariantProps } from 'class-variance-authority';
import { AnimatePresence, motion } from 'motion/react';
import {
	HTMLAttributes,
	isValidElement,
	MouseEventHandler,
	ReactNode,
	Ref,
	createContext,
	useCallback,
	useContext,
	useRef,
	useState,
} from 'react';

import { Button, buttonVariants } from '@/components/ui/button';
import { useDialogStackPresence } from '@/components/ui/dialog/dialog-stack';
import { useDeferredOpen } from '@/hooks/use-deferred-open';
import { useOverlayMotion } from '@/hooks/use-overlay-motion';
import { useQueuedAction } from '@/hooks/use-queued-action';
import { afterAction } from '@/lib/actions';
import { cn } from '@/lib/utilities';

import type { Action } from '@/lib/actions';

const CONTENT_CLASS_NAME = `
	relative grid w-full max-w-[calc(100vw-2rem)] gap-4 rounded-xl
	border border-edge bg-popover p-6 text-popover-foreground
	sm:max-w-lg
`;

const AlertDialogContext = createContext<{
	open: boolean;
	runAction: (action: Action) => Promise<void>;
	isPending: boolean;
	isTop: boolean;
	dialogOpen: boolean;
	animateEntry: boolean;
	onExitComplete: () => void;
} | null>(null);

interface AlertDialogProperties extends Omit<AlertDialogPrimitive.Root.Props, 'children' | 'open' | 'defaultOpen' | 'onOpenChange'> {
	readonly children?: ReactNode;
	readonly open?: boolean;
	readonly defaultOpen?: boolean;
	readonly onOpenChange?: (open: boolean) => void;
}

interface AlertDialogContentProperties {
	readonly ref?: Ref<HTMLDivElement>;
	readonly className?: string;
	readonly children?: ReactNode;
	readonly onAnimationEnd?: () => void;
}

interface AlertDialogTitleProperties {
	readonly ref?: Ref<HTMLHeadingElement>;
	readonly className?: string;
	readonly children?: ReactNode;
}

interface AlertDialogDescriptionProperties {
	readonly ref?: Ref<HTMLParagraphElement>;
	readonly className?: string;
	readonly children?: ReactNode;
}

interface AlertDialogActionProperties extends VariantProps<typeof buttonVariants> {
	readonly ref?: Ref<HTMLButtonElement>;
	readonly className?: string;
	readonly children?: ReactNode;
	readonly action: Action;
}

interface AlertDialogCancelProperties {
	readonly ref?: Ref<HTMLButtonElement>;
	readonly className?: string;
	readonly children?: ReactNode;
	readonly onClick?: MouseEventHandler<HTMLButtonElement>;
	readonly disabled?: boolean;
}

interface AlertDialogTriggerProperties {
	readonly children?: ReactNode;
	readonly className?: string;
	readonly asChild?: boolean;
	readonly ref?: Ref<HTMLButtonElement>;
}

/** Alert dialog root with controllable open state. */
function AlertDialogRoot({ children, open: controlledOpen, defaultOpen, onOpenChange, ...properties }: AlertDialogProperties) {
	const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen ?? false);
	const actionsReference = useRef<AlertDialogPrimitive.Root.Actions>(null);

	const isControlled = controlledOpen !== undefined;
	const open = isControlled ? controlledOpen : uncontrolledOpen;
	const [animateEntry, setAnimateEntry] = useState(!open);

	if (!open && !animateEntry) {
		setAnimateEntry(true);
	}

	const { isTop, onExitComplete: unregisterFromStack } = useDialogStackPresence(open, undefined, { instant: !animateEntry });
	const { dialogOpen, show, onExitComplete } = useDeferredOpen(open && isTop);

	const handleOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (!isControlled) {
				setUncontrolledOpen(nextOpen);
			}
			onOpenChange?.(nextOpen);
		},
		[isControlled, onOpenChange],
	);
	const { runAction, isPending } = useQueuedAction((action: Action) => afterAction(action(), () => handleOpenChange(false)));

	return (
		<AlertDialogContext.Provider
			value={{
				open: show,
				runAction,
				isPending,
				isTop,
				dialogOpen,
				animateEntry,
				onExitComplete: () => {
					onExitComplete();
					unregisterFromStack();
				},
			}}
		>
			<AlertDialogPrimitive.Root open={dialogOpen} onOpenChange={handleOpenChange} actionsRef={actionsReference} {...properties}>
				{children}
			</AlertDialogPrimitive.Root>
		</AlertDialogContext.Provider>
	);
}

/** Button that opens the alert dialog. Supports asChild via render prop. */
function AlertDialogTrigger({ children, asChild, ref, ...properties }: AlertDialogTriggerProperties) {
	if (asChild && isValidElement<Record<string, unknown>>(children)) {
		return <AlertDialogPrimitive.Trigger ref={ref} render={children} {...properties} />;
	}
	return (
		<AlertDialogPrimitive.Trigger ref={ref} {...properties}>
			{children}
		</AlertDialogPrimitive.Trigger>
	);
}

/** Alert dialog content with animated overlay and panel. */
function AlertDialogContent({ className, children, ref, onAnimationEnd, ...properties }: AlertDialogContentProperties) {
	const context = useContext(AlertDialogContext);
	const overlayMotion = useOverlayMotion();
	if (!context) return null;
	const { open, isPending, isTop, dialogOpen, animateEntry, onExitComplete } = context;

	return (
		<>
			{dialogOpen && (
				<AlertDialogPrimitive.Portal keepMounted>
					<div
						className={cn(
							'pointer-events-none fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4',
							!isTop && 'invisible',
						)}
					>
						<AnimatePresence
							onExitComplete={() => {
								onExitComplete();
								onAnimationEnd?.();
							}}
						>
							{open && (
								<AlertDialogPrimitive.Popup
									ref={ref}
									render={
										<motion.div
											className={cn(CONTENT_CLASS_NAME, 'pointer-events-auto', className)}
											{...overlayMotion}
											initial={animateEntry ? overlayMotion.initial : false}
											aria-busy={isPending || undefined}
											data-pending={isPending ? '' : undefined}
										/>
									}
									{...properties}
								>
									{children}
								</AlertDialogPrimitive.Popup>
							)}
						</AnimatePresence>
					</div>
				</AlertDialogPrimitive.Portal>
			)}
		</>
	);
}
AlertDialogContent.displayName = 'AlertDialog.Content';

/** Alert dialog header for title and description. */
function AlertDialogHeader({ className, ...properties }: HTMLAttributes<HTMLDivElement>) {
	return <div className={cn(`flex flex-col space-y-2 text-center sm:text-left`, className)} {...properties} />;
}
AlertDialogHeader.displayName = 'AlertDialog.Header';

/** Alert dialog footer for action buttons. */
function AlertDialogFooter({ className, ...properties }: HTMLAttributes<HTMLDivElement>) {
	return <div className={cn('flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2', className)} {...properties} />;
}
AlertDialogFooter.displayName = 'AlertDialog.Footer';

/** Alert dialog title text. */
function AlertDialogTitle({ className, ref, ...properties }: AlertDialogTitleProperties) {
	return <AlertDialogPrimitive.Title ref={ref} className={cn('font-display text-2xl font-bold', className)} {...properties} />;
}
AlertDialogTitle.displayName = 'AlertDialog.Title';

/** Alert dialog description text. */
function AlertDialogDescription({ className, ref, ...properties }: AlertDialogDescriptionProperties) {
	return (
		<AlertDialogPrimitive.Description ref={ref} className={cn('text-base font-medium text-muted-foreground', className)} {...properties} />
	);
}
AlertDialogDescription.displayName = 'AlertDialog.Description';

/** Primary action button for alert dialog. */
function AlertDialogAction({ className, variant, size, ref, action, ...properties }: AlertDialogActionProperties) {
	const context = useContext(AlertDialogContext);
	if (!context) return null;
	const { runAction, isPending } = context;

	return (
		<Button
			ref={ref}
			type="button"
			variant={variant}
			size={size}
			action={() => runAction(action)}
			disabled={isPending}
			className={className}
			{...properties}
		/>
	);
}
AlertDialogAction.displayName = 'AlertDialog.Action';

/** Cancel button for alert dialog. Uses AlertDialog.Close internally. */
function AlertDialogCancel({ className, ref, ...properties }: AlertDialogCancelProperties) {
	const context = useContext(AlertDialogContext);
	if (!context) return null;
	return (
		<AlertDialogPrimitive.Close
			ref={ref}
			disabled={context.isPending}
			className={cn(buttonVariants({ variant: 'subtle' }), `mt-2 sm:mt-0`, className)}
			{...properties}
		/>
	);
}
AlertDialogCancel.displayName = 'AlertDialog.Cancel';

export const AlertDialog = Object.assign(AlertDialogRoot, {
	Trigger: AlertDialogTrigger,
	Content: AlertDialogContent,
	Header: AlertDialogHeader,
	Footer: AlertDialogFooter,
	Title: AlertDialogTitle,
	Description: AlertDialogDescription,
	Action: AlertDialogAction,
	Cancel: AlertDialogCancel,
});
