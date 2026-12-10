import { Menu } from '@base-ui/react/menu';
import { motion, type Variants } from 'motion/react';
import {
	createContext,
	useContext,
	useState,
	useCallback,
	type ReactNode,
	type ReactElement,
	type Dispatch,
	type SetStateAction,
	type MouseEvent,
} from 'react';

import { Button } from '@/components/ui/button';
import { useEdgeFade } from '@/hooks/use-edge-fade';
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import { useQueuedAction } from '@/hooks/use-queued-action';
import { afterAction } from '@/lib/actions';
import { cn } from '@/lib/utilities';

import type { Action } from '@/lib/actions';

interface DropMenuProperties {
	readonly trigger: (props: {
		readonly isOpen: boolean;
		readonly setIsOpen: Dispatch<SetStateAction<boolean>>;
		readonly anchor: (node: HTMLButtonElement | null) => void;
	}) => ReactElement;
	readonly children: ReactNode;
	readonly className?: string;
	/** Fade edges with hidden menu items. Defaults to true. */
	readonly edgeFade?: boolean;
}

export interface DropMenuItemProperties {
	readonly children: ReactNode;
	readonly action?: Action;
	readonly className?: string;
}

const DropMenuContext = createContext<{
	readonly runItemAction: (action: Action) => Promise<void>;
	readonly isPending: boolean;
	readonly prefersReducedMotion: boolean;
} | null>(null);

const backOut: [number, number, number, number] = [1 / 3, 1.5672, 2 / 3, 1];

const itemVariants: Variants = {
	show: {
		transform: ['scale(0)', 'scale(1)'],
		opacity: [0, 1],
		transition: { type: 'tween', duration: 0.3, ease: backOut },
	},
	exit: {
		transform: 'scale(1)',
		opacity: 0,
		transition: {
			duration: 0.16,
			ease: [0.22, 0.61, 0.36, 1],
		},
	},
};

const reducedItemVariants: Variants = {
	show: { opacity: 1, transform: 'none', transition: { duration: 0 } },
	exit: { opacity: 0, transform: 'none', transition: { duration: 0 } },
};

/**
 * DropMenu provides an animated dropdown with staggered item animations.
 * Built on Base UI Menu with custom staggered scale animations and centered overlay behavior.
 */
export function DropMenu({ trigger, children, className, edgeFade = true }: DropMenuProperties) {
	const edgeFadeRef = useEdgeFade<HTMLDivElement>({ enabled: edgeFade });
	const prefersReducedMotion = usePrefersReducedMotion();
	const [isOpen, setIsOpen] = useState(false);
	const [anchorElement, setAnchorElement] = useState<HTMLButtonElement | null>(null);
	const containerVariants: Variants = {
		show: {
			transition: {
				// Bound the total stagger so long menus remain immediately usable.
				delayChildren: (index: number, total: number) => (prefersReducedMotion ? 0 : index * Math.min(0.06, 0.3 / Math.max(total - 1, 1))),
			},
		},
		exit: {},
	};

	const closeMenu = useCallback(() => {
		setIsOpen(false);
		anchorElement?.focus();
	}, [anchorElement]);
	const { runAction: runItemAction, isPending } = useQueuedAction((action: Action) => afterAction(action(), closeMenu));

	const triggerNode = trigger({
		isOpen,
		setIsOpen,
		anchor: setAnchorElement,
	});

	return (
		<DropMenuContext.Provider value={{ runItemAction, isPending, prefersReducedMotion }}>
			<Menu.Root open={isOpen} onOpenChange={setIsOpen}>
				<Menu.Trigger render={triggerNode} />

				<Menu.Portal keepMounted>
					<Menu.Positioner align="center" side="bottom" sideOffset={8} anchor={anchorElement} className="z-100">
						<Menu.Popup
							ref={edgeFadeRef}
							role="menu"
							render={<motion.div variants={containerVariants} initial={false} animate={isOpen ? 'show' : 'exit'} />}
							className={cn(
								'max-h-(--available-height) min-h-[min(8rem,var(--available-height))] min-w-44 scroll-py-2 overflow-y-auto overscroll-contain outline-hidden select-none',
								// Items own the exit fade; fading their parent as well compounds opacity.
								!isOpen && 'neo-popup-motion data-ending-style:opacity-100',
								edgeFade && 'edge-fade-y',
								className,
							)}
							aria-busy={isPending || undefined}
							data-pending={isPending ? '' : undefined}
						>
							<div className="flex flex-col gap-2 p-2">{children}</div>
						</Menu.Popup>
					</Menu.Positioner>
				</Menu.Portal>
			</Menu.Root>
		</DropMenuContext.Provider>
	);
}
DropMenu.displayName = 'DropMenu';

/**
 * DropMenuItem animates dynamically using Framer Motion variants and integrates with Base UI Menu.Item.
 */
export function DropMenuItem({ children, action, className }: DropMenuItemProperties) {
	const context = useContext(DropMenuContext);

	const handleItemClick = (event: MouseEvent) => {
		event.preventDefault();
		if (!action || !context) return;
		void context.runItemAction(action).catch(() => {});
	};

	return (
		<motion.div variants={context?.prefersReducedMotion ? reducedItemVariants : itemVariants} className="w-full">
			<Menu.Item
				nativeButton
				disabled={context?.isPending}
				render={
					<Button
						type="button"
						variant="default"
						size="sm"
						className={cn(
							'w-full border-edge bg-popover px-4 py-2 font-mono font-black text-popover-foreground hover:bg-primary-soft hover:text-primary focus-visible:bg-primary-soft focus-visible:text-primary',
							className,
						)}
					/>
				}
				onClick={handleItemClick}
			>
				{children}
			</Menu.Item>
		</motion.div>
	);
}
DropMenuItem.displayName = 'DropMenuItem';
