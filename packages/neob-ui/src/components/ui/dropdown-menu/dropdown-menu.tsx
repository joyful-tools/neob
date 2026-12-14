import { Menu } from '@base-ui/react/menu';
import {
	createContext,
	HTMLAttributes,
	ReactElement,
	ReactNode,
	Ref,
	RefCallback,
	useCallback,
	useContext,
	useMemo,
	useState,
} from 'react';

import { useEdgeFade } from '@/hooks/use-edge-fade';
import { useQueuedAction } from '@/hooks/use-queued-action';
import { cn } from '@/lib/utilities';

import type { Action } from '@/lib/actions';

const DropdownMenuContext = createContext<{
	readonly anchorRef: RefCallback<HTMLDivElement | null>;
	readonly anchorElement: HTMLDivElement | null;
	readonly runItemAction: (action: Action) => Promise<void>;
	readonly isPending: boolean;
} | null>(null);

interface DropdownMenuProperties {
	readonly children?: ReactNode;
	readonly open?: boolean;
	readonly defaultOpen?: boolean;
	readonly onOpenChange?: (open: boolean) => void;
	readonly modal?: boolean;
}

function DropdownMenuRoot({ children, ...properties }: DropdownMenuProperties) {
	const [anchorElement, setAnchorElement] = useState<HTMLDivElement | null>(null);
	const { runAction: runItemAction, isPending } = useQueuedAction((action: Action) => action());

	const contextValue = useMemo(() => {
		return {
			anchorRef: setAnchorElement,
			anchorElement,
			runItemAction,
			isPending,
		};
	}, [anchorElement, isPending, runItemAction]);

	return (
		<DropdownMenuContext.Provider value={contextValue}>
			<Menu.Root {...properties}>{children}</Menu.Root>
		</DropdownMenuContext.Provider>
	);
}
DropdownMenuRoot.displayName = 'DropdownMenu';

const DropdownMenuGroup = Menu.Group;

interface DropdownMenuTriggerProperties {
	readonly children: ReactElement<Record<string, unknown>>;
	readonly disabled?: boolean;
}

function DropdownMenuTrigger({ children, disabled }: DropdownMenuTriggerProperties) {
	const context = useContext(DropdownMenuContext);
	return (
		<div ref={context?.anchorRef} className="inline-flex">
			<Menu.Trigger disabled={disabled} render={children} />
		</div>
	);
}
DropdownMenuTrigger.displayName = 'DropdownMenuTrigger';

interface DropdownMenuContentProperties extends HTMLAttributes<HTMLDivElement> {
	/** Fade edges with hidden menu items. Defaults to true. */
	readonly edgeFade?: boolean;
	readonly align?: 'start' | 'center' | 'end';
	readonly sideOffset?: number;
	readonly ref?: Ref<HTMLDivElement>;
}

function DropdownMenuContent({
	children,
	className,
	align = 'end',
	sideOffset,
	ref,
	edgeFade = true,
	...properties
}: DropdownMenuContentProperties) {
	const edgeFadeRef = useEdgeFade<HTMLDivElement>({ enabled: edgeFade });
	const context = useContext(DropdownMenuContext);

	const resolvedSideOffset = useCallback(
		(data: { side: string }) => {
			if (sideOffset !== undefined) {
				return sideOffset;
			}
			return data.side === 'top' ? 12 : 6;
		},
		[sideOffset],
	);

	return (
		<Menu.Portal>
			<Menu.Positioner align={align} sideOffset={resolvedSideOffset} className="z-100" anchor={context?.anchorElement}>
				<Menu.Popup
					ref={ref}
					className={cn(
						`neo-popup-motion z-50 flex max-h-(--available-height) min-h-[min(8rem,var(--available-height))] min-w-40 flex-col overflow-hidden rounded-xl border-2 border-edge bg-popover p-1.5 text-popover-foreground shadow-md outline-hidden select-none`,
						className,
					)}
					{...properties}
					aria-busy={context?.isPending || undefined}
					data-pending={context?.isPending ? '' : undefined}
				>
					<div ref={edgeFadeRef} className={cn('min-h-0 overflow-y-auto overscroll-contain', edgeFade && 'edge-fade-y')}>
						{children}
					</div>
				</Menu.Popup>
			</Menu.Positioner>
		</Menu.Portal>
	);
}
DropdownMenuContent.displayName = 'DropdownMenuContent';

interface DropdownMenuItemProperties {
	readonly children: ReactNode;
	readonly className?: string;
	readonly disabled?: boolean;
	readonly action?: Action;
	readonly ref?: Ref<HTMLDivElement>;
	readonly 'aria-current'?: 'true' | undefined;
}

function DropdownMenuItem({ children, className, disabled, action, ref, 'aria-current': ariaCurrent }: DropdownMenuItemProperties) {
	const context = useContext(DropdownMenuContext);

	return (
		<Menu.Item
			ref={ref}
			disabled={disabled || context?.isPending}
			onClick={() => {
				if (!action || !context) return;
				void context.runItemAction(action).catch(() => {});
			}}
			aria-current={ariaCurrent}
			className={cn(
				`relative flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm font-bold text-popover-foreground outline-hidden transition-all select-none focus:bg-primary-container focus:text-primary-container-foreground data-disabled:pointer-events-none data-disabled:opacity-disabled`,
				className,
			)}
		>
			{children}
		</Menu.Item>
	);
}
DropdownMenuItem.displayName = 'DropdownMenuItem';

function DropdownMenuSeparator({ className }: { readonly className?: string }) {
	return <Menu.Separator className={cn('my-1.5 h-0.5 bg-border/30', className)} />;
}
DropdownMenuSeparator.displayName = 'DropdownMenuSeparator';

function DropdownMenuLabel({ children, className }: { readonly children: ReactNode; readonly className?: string }) {
	return <div className={cn('px-3 py-1.5 text-xs font-bold tracking-wider text-muted-foreground uppercase', className)}>{children}</div>;
}
DropdownMenuLabel.displayName = 'DropdownMenuLabel';

export const DropdownMenu = Object.assign(DropdownMenuRoot, {
	Trigger: DropdownMenuTrigger,
	Content: DropdownMenuContent,
	Group: DropdownMenuGroup,
	Item: DropdownMenuItem,
	Separator: DropdownMenuSeparator,
	Label: DropdownMenuLabel,
});

export type { DropdownMenuTriggerProperties, DropdownMenuContentProperties, DropdownMenuItemProperties };
