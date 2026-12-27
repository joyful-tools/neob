import { Tabs as BaseTabs } from '@base-ui/react/tabs';
import { AnimatePresence, motion } from 'motion/react';
import { ComponentPropsWithoutRef, createContext, Ref, useContext, useId, useState } from 'react';

import { useOptimisticAction } from '@/hooks/use-optimistic-action';
import { cn } from '@/lib/utilities';

import { SegmentedIndicator } from './segmented-indicator';

import type { Action } from '@/lib/actions';

export type TabsVariant = 'segmented' | 'subtle';

const TabsVariantContext = createContext<TabsVariant>('segmented');
const TabsIdContext = createContext<string>('');
const TabsAnimateEntryContext = createContext<boolean>(false);

/**
 * Root Tabs container.
 * Wraps Base UI Tabs.Root.
 */
interface TabsRootProperties<Value extends string | number = string> extends Omit<
	ComponentPropsWithoutRef<typeof BaseTabs.Root>,
	'value' | 'defaultValue' | 'onValueChange'
> {
	readonly value?: Value | null;
	readonly defaultValue?: Value | null;
	readonly action?: Action<[value: Value | null, eventDetails: BaseTabs.Root.ChangeEventDetails]>;
}
function TabsRoot<Value extends string | number = string>({
	children,
	value,
	defaultValue,
	action,
	...properties
}: TabsRootProperties<Value>) {
	const id = useId();
	const { optimisticValue, runAction, isPending } = useOptimisticAction({ value, defaultValue, action });
	const [animateEntry, setAnimateEntry] = useState(optimisticValue === null);

	if (optimisticValue === null && !animateEntry) {
		setAnimateEntry(true);
	}

	return (
		<TabsIdContext.Provider value={id}>
			<TabsAnimateEntryContext.Provider value={animateEntry}>
				<BaseTabs.Root
					{...properties}
					value={optimisticValue}
					onValueChange={runAction}
					aria-busy={isPending || undefined}
					data-pending={isPending ? '' : undefined}
				>
					{children}
				</BaseTabs.Root>
			</TabsAnimateEntryContext.Provider>
		</TabsIdContext.Provider>
	);
}
TabsRoot.displayName = 'Tabs';

/**
 * TabsList component.
 * Flex container for holding TabsTriggers (tab headers).
 */
function TabsList({
	className,
	variant = 'segmented',
	ref,
	...properties
}: ComponentPropsWithoutRef<typeof BaseTabs.List> & {
	readonly variant?: TabsVariant;
	readonly ref?: Ref<HTMLDivElement>;
}) {
	const listClasses =
		variant === 'segmented'
			? 'relative inline-flex items-center gap-1 rounded-group border border-edge bg-muted p-1'
			: 'relative flex w-full space-x-1 border-b border-border pb-px';

	return (
		<TabsVariantContext.Provider value={variant}>
			<BaseTabs.List ref={ref} className={cn(listClasses, className)} {...properties}>
				{properties.children}
				{variant === 'segmented' && <SegmentedIndicator />}
			</BaseTabs.List>
		</TabsVariantContext.Provider>
	);
}
TabsList.displayName = 'Tabs.List';

/**
 * TabsTrigger component.
 * Individual tab header button.
 */
function TabsTrigger({
	className,
	ref,
	children,
	...properties
}: ComponentPropsWithoutRef<typeof BaseTabs.Tab> & {
	readonly ref?: Ref<HTMLButtonElement>;
}) {
	const variant = useContext(TabsVariantContext);
	const rootId = useContext(TabsIdContext);
	const animateEntry = useContext(TabsAnimateEntryContext);

	return (
		<BaseTabs.Tab
			ref={ref}
			{...properties}
			render={(buttonProps, tabState) => {
				const isSelected = tabState.active;

				const triggerClasses =
					variant === 'segmented'
						? cn(
								`neo-focus-ring relative z-10 inline-flex cursor-pointer items-center justify-center rounded-lg border border-transparent px-3.5 py-1.5 font-sans text-sm font-bold text-foreground outline-hidden select-none`,
								className,
							)
						: cn(
								`neo-focus-ring relative z-10 -mb-0.5 inline-flex cursor-pointer items-center justify-center border border-transparent px-4 py-2 font-sans text-sm font-semibold text-foreground outline-hidden transition-colors duration-150 select-none`,
								isSelected && 'z-20 text-primary',
								className,
							);

				return (
					<button {...buttonProps} className={triggerClasses}>
						{variant === 'subtle' && (
							<AnimatePresence initial={false}>
								{isSelected && (
									<motion.div
										layoutId={`${rootId}-active-indicator`}
										layout="x"
										initial={animateEntry ? { opacity: 0, scale: 0.9 } : false}
										animate={{ opacity: 1, scale: 1 }}
										exit={{ opacity: 0, scale: 0.9 }}
										transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
										className="absolute inset-x-0 bottom-0 z-10 h-1 bg-primary"
									/>
								)}
							</AnimatePresence>
						)}
						<span className="relative z-20">{children}</span>
					</button>
				);
			}}
		/>
	);
}
TabsTrigger.displayName = 'Tabs.Trigger';

/**
 * TabsContent component.
 * Content panel corresponding to an individual tab value.
 */
function TabsContent({
	className,
	ref,
	...properties
}: ComponentPropsWithoutRef<typeof BaseTabs.Panel> & {
	readonly ref?: Ref<HTMLDivElement>;
}) {
	return <BaseTabs.Panel ref={ref} className={cn(`neo-focus-ring outline-hidden`, className)} {...properties} />;
}
TabsContent.displayName = 'Tabs.Content';

export const Tabs = Object.assign(TabsRoot, {
	List: TabsList,
	Trigger: TabsTrigger,
	Content: TabsContent,
});
