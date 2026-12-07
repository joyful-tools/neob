import { Collapsible as BaseCollapsible } from '@base-ui/react/collapsible';
import { AnimatePresence, motion } from 'motion/react';
import { type ReactNode } from 'react';

import { useOverlayTransitions } from '@/hooks/use-overlay-motion';
import { cn } from '@/lib/utilities';

export interface CollapsibleProperties {
	readonly open: boolean;
	readonly children: ReactNode;
	readonly className?: string;
}

export function Collapsible({ open, children, className }: CollapsibleProperties) {
	const { prefersReducedMotion, enterTransition, exitTransition } = useOverlayTransitions();

	return (
		<BaseCollapsible.Root open={open} inert={!open}>
			<AnimatePresence initial={false}>
				{open && (
					<BaseCollapsible.Panel
						// AnimatePresence owns removal; Base UI must not hide the panel during its exit.
						keepMounted
						hidden={false}
						render={
							<motion.div
								initial={prefersReducedMotion ? false : { height: 0, opacity: 0 }}
								animate={{ height: 'auto', opacity: 1, transition: enterTransition }}
								exit={{ height: 0, opacity: 0, transition: exitTransition }}
								className={cn('overflow-hidden', className)}
							/>
						}
					>
						{children}
					</BaseCollapsible.Panel>
				)}
			</AnimatePresence>
		</BaseCollapsible.Root>
	);
}
Collapsible.displayName = 'Collapsible';
