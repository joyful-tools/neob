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

const itemVariants: Variants = {
	hidden: { scale: 0.9, opacity: 0, y: -6 },
	show: {
		scale: 1,
		opacity: 1,
		y: 0,
		transition: {
			type: 'spring',
			duration: 0.4,
			bounce: 0.18,
			opacity: { duration: 0.2 },
		},
	},
	exit: {
		scale: 1,
		y: 0,
		opacity: 0,
		transition: {
			duration: 0.16,
			ease: [0.22, 0.61, 0.36, 1],
		},
	},
};

const reducedItemVariants: Variants = {
	hidden: { opacity: 0, scale: 1, y: 0, transition: { duration: 0 } },
	show: { opacity: 1, scale: 1, y: 0, transition: { duration: 0 } },
	exit: { opacity: 0, scale: 1, y: 0, transition: { duration: 0 } },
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
		hidden: {},
		show: {
			transition: {
				// Bound the total stagger so long menus remain immediately usable.
				delayChildren: (index: number, total: number) => (prefersReducedMotion ? 0 : index * Math.min(0.04, 0.12 / Math.max(total - 1, 1))),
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
							render={<motion.div variants={containerVariants} initial="hidden" animate={isOpen ? 'show' : 'exit'} />}
							className={cn(
								// Items own the exit fade; fading their parent as well compounds opacity.
								'neo-popup-motion max-h-(--available-height) min-h-[min(8rem,var(--available-height))] min-w-44 scroll-py-2 overflow-y-auto overscroll-contain outline-hidden select-none data-ending-style:opacity-100',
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
							'w-full bg-white px-4 py-2 font-mono font-black text-black hover:bg-yellow focus-visible:bg-yellow dark:bg-zinc dark:text-white dark:hover:text-black dark:focus-visible:text-black',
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
