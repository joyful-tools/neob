import { Select as BaseSelect } from '@base-ui/react/select';
import { CaretUpDownIcon, CheckIcon } from '@phosphor-icons/react';
import { Children, isValidElement, ReactNode, Ref, RefObject, useId, useState } from 'react';

import { buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useEdgeFade } from '@/hooks/use-edge-fade';
import { useOptimisticAction } from '@/hooks/use-optimistic-action';
import { cn } from '@/lib/utilities';

import { SelectPopupMotion } from './select-popup-motion';

import type { Action } from '@/lib/actions';

/** Shape for items that carry extra metadata (disabled state). */
export interface SelectItemDescriptor {
	/** Display label for the option. */
	label: ReactNode;
	/** When `true`, the option cannot be selected. */
	disabled?: boolean;
}

/** Value type accepted by the `items` object-map prop. */
export type SelectItemValue = ReactNode | SelectItemDescriptor;

type SelectValue<T, Multiple extends boolean | undefined> = Parameters<NonNullable<BaseSelect.Root.Props<T, Multiple>['onValueChange']>>[0];

export interface SelectProps<T = unknown, Multiple extends boolean | undefined = false> extends Omit<
	BaseSelect.Root.Props<T, Multiple>,
	'items' | 'value' | 'defaultValue' | 'onValueChange'
> {
	value?: SelectValue<T, Multiple>;
	defaultValue?: SelectValue<T, Multiple>;
	action?: Action<[value: SelectValue<T, Multiple>, eventDetails: BaseSelect.Root.ChangeEventDetails]>;
	'aria-label'?: string;
	'aria-labelledby'?: string;
	'aria-invalid'?: boolean | 'true' | 'false';
	multiple?: Multiple;
	renderValue?: (value: Multiple extends true ? T[] : T) => ReactNode;
	className?: string;
	size?: 'default' | 'sm' | 'lg' | 'xl';
	label?: ReactNode;
	hideLabel?: boolean;
	placeholder?: string;
	loading?: boolean;
	labelTooltip?: ReactNode;
	description?: ReactNode;
	error?: string;
	container?: HTMLElement | null | RefObject<HTMLElement | null>;
	containerClassName?: string;
	popupClassName?: string;
	/** Fade popup edges with hidden options. Defaults to true. */
	edgeFade?: boolean;
	items?: Record<string, SelectItemValue> | ReadonlyArray<{ label: ReactNode; value: T }>;
}

function isItemDescriptor(value: SelectItemValue): value is SelectItemDescriptor {
	if (value && typeof value === 'object' && !Array.isArray(value) && !(value instanceof Promise)) {
		if ('$$typeof' in value) {
			return false;
		}
		if ('label' in value) {
			return value.label !== undefined && value.label !== null;
		}
	}
	return false;
}

function normalizeItems<T>(
	items: Record<string, SelectItemValue> | ReadonlyArray<{ label: ReactNode; value: T }>,
): ReadonlyArray<{ label: ReactNode; value: T }> {
	if (Array.isArray(items)) {
		return items;
	}
	return Object.entries(items).map(([key, entry]) => {
		const label = isItemDescriptor(entry) ? entry.label : entry;
		// oxlint-disable-next-line typescript/consistent-type-assertions
		const value = key as unknown as T;
		return {
			value,
			label,
		};
	});
}

function renderOptionsFromItems<T>(items: Record<string, SelectItemValue> | ReadonlyArray<{ label: ReactNode; value: T }>): ReactNode {
	const normalizedItems = normalizeItems(items);
	const disabledLookup = new Map<string, { disabled?: boolean }>();
	if (!Array.isArray(items)) {
		for (const [key, entry] of Object.entries(items)) {
			if (isItemDescriptor(entry)) {
				disabledLookup.set(key, { disabled: entry.disabled });
			}
		}
	}

	return normalizedItems
		.filter((item) => item.value !== null)
		.map((item, index) => {
			const key = typeof item.value === 'string' ? item.value : `option-${index}`;
			const meta = typeof item.value === 'string' ? disabledLookup.get(item.value) : undefined;

			return (
				<Option key={key} value={item.value} disabled={meta?.disabled}>
					{item.label}
				</Option>
			);
		});
}

function collectOptionItems<T>(children: ReactNode): { label: ReactNode; value: T }[] {
	const items: { label: ReactNode; value: T }[] = [];
	Children.forEach(children, (child) => {
		if (isValidElement<SelectOptionProps<T>>(child) && child.type === Option) {
			items.push({ label: child.props.children, value: child.props.value });
			return;
		}
		if (isValidElement<{ children?: ReactNode }>(child)) items.push(...collectOptionItems<T>(child.props.children));
	});
	return items;
}

function SelectRoot<T = unknown, Multiple extends boolean | undefined = false>({
	children,
	className,
	renderValue,
	label,
	hideLabel,
	placeholder,
	loading,
	size = 'default',
	labelTooltip,
	description,
	error,
	'aria-label': ariaLabel,
	'aria-labelledby': ariaLabelledby,
	'aria-invalid': ariaInvalidProp,
	required,
	container,
	containerClassName,
	popupClassName,
	edgeFade = true,
	...props
}: SelectProps<T, Multiple>) {
	const edgeFadeRef = useEdgeFade<HTMLDivElement>({ enabled: edgeFade });
	const normalizedItems = props.items ? normalizeItems(props.items) : collectOptionItems<T>(children);
	const renderedChildren = children || (props.items ? renderOptionsFromItems(props.items) : null);

	const valueChildrenFn = renderValue
		? (value: unknown) => {
				const placeholderNode = placeholder == null ? null : <span className="text-muted-foreground">{placeholder}</span>;

				if (value == null || value === '') {
					return placeholderNode;
				}

				// oxlint-disable-next-line typescript/no-explicit-any, typescript/consistent-type-assertions
				const rendered = renderValue(value as any);

				if (rendered == null) {
					return placeholderNode;
				}

				return rendered;
			}
		: undefined;

	const { items: _items, value, defaultValue, action, onOpenChange, ...baseProps } = props;
	const { optimisticValue, runAction, isPending } = useOptimisticAction({ value, defaultValue, action });
	const [animateEntry, setAnimateEntry] = useState(() => !(baseProps.open ?? baseProps.defaultOpen));

	if (baseProps.open === false && !animateEntry) {
		setAnimateEntry(true);
	}

	const handleOpenChange: NonNullable<BaseSelect.Root.Props<T, Multiple>['onOpenChange']> = (nextOpen, eventDetails) => {
		if (!nextOpen && !animateEntry) {
			setAnimateEntry(true);
		}
		onOpenChange?.(nextOpen, eventDetails);
	};

	const triggerId = useId();
	const descriptionId = useId();
	const errorId = useId();
	const hasDescription = Boolean(description);
	const hasError = Boolean(error);
	const isInvalid = hasError || ariaInvalidProp === true || ariaInvalidProp === 'true';

	const describedBy = cn(hasDescription && descriptionId, hasError && errorId) || undefined;

	const selectControl = (
		<BaseSelect.Root
			{...baseProps}
			items={normalizedItems}
			value={optimisticValue}
			onValueChange={runAction}
			onOpenChange={handleOpenChange}
			disabled={loading || props.disabled}
		>
			<BaseSelect.Trigger
				id={triggerId}
				className={cn(
					buttonVariants({ variant: null, size }),
					'w-full justify-between border border-edge bg-field font-bold text-field-foreground shadow-cel-inset-md transition-[background-color,border-color,box-shadow] duration-(--duration-control) ease-spring',
					isInvalid && 'neo-invalid',
					className,
				)}
				aria-describedby={describedBy}
				aria-label={ariaLabel}
				aria-labelledby={ariaLabelledby}
				aria-invalid={isInvalid ? true : undefined}
				aria-busy={loading || isPending || undefined}
				data-pending={isPending ? '' : undefined}
			>
				{loading ? (
					<Skeleton className="h-4 w-24" />
				) : (
					<BaseSelect.Value
						data-select-value=""
						placeholder={placeholder}
						className="min-w-0 truncate data-placeholder:text-muted-foreground"
					>
						{valueChildrenFn}
					</BaseSelect.Value>
				)}
				<BaseSelect.Icon className="ml-2 flex shrink-0 items-center opacity-70">
					<CaretUpDownIcon className="size-4" />
				</BaseSelect.Icon>
			</BaseSelect.Trigger>
			<BaseSelect.Portal container={container}>
				<BaseSelect.Positioner side="bottom" align="start" sideOffset={6} className="z-50">
					<BaseSelect.Popup
						render={(properties, state) => (
							<div {...properties}>
								<SelectPopupMotion
									triggerId={triggerId}
									open={state.open}
									side={state.side}
									animateEntry={animateEntry}
									value={optimisticValue}
								/>
								{properties.children}
							</div>
						)}
						className={cn(
							'neo-popup-motion relative isolate flex neo-select-motion flex-col overflow-hidden border border-edge bg-popover p-2 text-popover-foreground shadow-sm',
							'max-h-[min(300px,var(--available-height))] min-w-[calc(var(--anchor-width)+4px)]',
							size === 'sm' ? 'rounded-md' : 'rounded-lg',
							popupClassName,
						)}
					>
						<BaseSelect.List
							ref={edgeFadeRef}
							aria-label={ariaLabel ?? 'Options'}
							className={cn('flex min-h-0 flex-1 scroll-py-2 flex-col gap-1 overflow-y-auto overscroll-none', edgeFade && 'edge-fade-y')}
						>
							{renderedChildren}
						</BaseSelect.List>
					</BaseSelect.Popup>
				</BaseSelect.Positioner>
			</BaseSelect.Portal>
		</BaseSelect.Root>
	);

	if (label || description || error || labelTooltip) {
		return (
			<Input.Wrapper
				label={label}
				description={description}
				error={error}
				required={required}
				labelTooltip={labelTooltip}
				hideLabel={hideLabel}
				descriptionId={descriptionId}
				errorId={errorId}
				controlId={triggerId}
				className={containerClassName}
			>
				{selectControl}
			</Input.Wrapper>
		);
	}

	return selectControl;
}

export interface SelectOptionProps<T = unknown> {
	children: ReactNode;
	value: T;
	disabled?: boolean;
	className?: string;
}

function Option<T>({ children, value, disabled, className }: SelectOptionProps<T>) {
	return (
		<BaseSelect.Item
			value={value}
			disabled={disabled}
			className={cn(
				'relative flex w-full cursor-pointer items-center justify-between rounded-md px-3 py-1.5 text-sm font-bold text-popover-foreground outline-hidden transition-colors select-none',
				'data-disabled:pointer-events-none data-disabled:opacity-disabled',
				'data-highlighted:bg-primary-container data-highlighted:text-primary-container-foreground',
				className,
			)}
		>
			<BaseSelect.ItemText data-select-item-text="" className="truncate">
				{children}
			</BaseSelect.ItemText>
			<BaseSelect.ItemIndicator className="ml-2 shrink-0">
				<CheckIcon className="size-4" weight="bold" />
			</BaseSelect.ItemIndicator>
		</BaseSelect.Item>
	);
}
Option.displayName = 'Select.Option';

export interface SelectGroupProps {
	children: ReactNode;
	className?: string;
	ref?: Ref<HTMLDivElement>;
}

function Group({ children, className, ref }: SelectGroupProps) {
	return (
		<BaseSelect.Group ref={ref} className={cn(className)}>
			{children}
		</BaseSelect.Group>
	);
}
Group.displayName = 'Select.Group';

export interface SelectGroupLabelProps {
	children: ReactNode;
	className?: string;
	ref?: Ref<HTMLDivElement>;
}

function GroupLabel({ children, className, ref }: SelectGroupLabelProps) {
	return (
		<BaseSelect.GroupLabel
			ref={ref}
			className={cn('px-3.5 py-1.5 text-xs font-black tracking-wider text-muted-foreground uppercase', className)}
		>
			{children}
		</BaseSelect.GroupLabel>
	);
}
GroupLabel.displayName = 'Select.GroupLabel';

export interface SelectSeparatorProps {
	className?: string;
	ref?: Ref<HTMLDivElement>;
}

function Separator({ className, ref }: SelectSeparatorProps) {
	return (
		<BaseSelect.Separator ref={ref} role="presentation" aria-hidden="true" className={cn('-mx-1 my-1 h-px bg-border/30', className)} />
	);
}
Separator.displayName = 'Select.Separator';

export const Select = Object.assign(SelectRoot, {
	Option,
	Group,
	GroupLabel,
	Separator,
});
