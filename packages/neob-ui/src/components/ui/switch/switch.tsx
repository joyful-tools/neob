import { Switch as BaseSwitch } from '@base-ui/react/switch';
import { CheckIcon, XIcon } from '@phosphor-icons/react';
import { ComponentPropsWithoutRef, ReactNode, Ref, useId } from 'react';

import { useOptimisticAction } from '@/hooks/use-optimistic-action';
import { cn } from '@/lib/utilities';

import type { Action } from '@/lib/actions';

export interface SwitchProperties extends Omit<
	ComponentPropsWithoutRef<typeof BaseSwitch.Root>,
	'checked' | 'defaultChecked' | 'onCheckedChange'
> {
	readonly ref?: Ref<HTMLButtonElement>;
	readonly checked?: boolean;
	readonly defaultChecked?: boolean;
	readonly action?: Action<[checked: boolean, eventDetails: BaseSwitch.Root.ChangeEventDetails]>;
	readonly label?: ReactNode;
	readonly description?: ReactNode;
	readonly controlFirst?: boolean;
	readonly error?: string;
	readonly variant?: 'default' | 'cyan' | 'gold' | 'zinc' | 'coral' | 'blue' | 'purple' | 'pink' | 'yellow' | 'red' | 'green' | 'success';
}

const VARIANT_TRACK_CLASSES = {
	default: 'bg-primary-container',
	cyan: 'bg-cyan',
	gold: 'bg-gold',
	zinc: 'bg-zinc',
	coral: 'bg-coral',
	blue: 'bg-blue',
	purple: 'bg-purple',
	pink: 'bg-pink',
	yellow: 'bg-yellow',
	red: 'bg-red',
	green: 'bg-green',
	success: 'bg-green',
} satisfies Record<NonNullable<SwitchProperties['variant']>, string>;

const SWITCH_ROOT_CLASSES = `
	group peer relative isolate inline-flex h-6 w-11 shrink-0 cursor-pointer items-center
	rounded-md border border-edge bg-muted shadow-cel-inset-sm transition-all
	duration-240 [transition-timing-function:cubic-bezier(0.2,1.15,0.3,1)] neo-focus-ring outline-hidden
	disabled:cursor-not-allowed disabled:opacity-disabled
`;

const SWITCH_THUMB_CLASSES = `
	pointer-events-none relative flex h-[24px] w-[23px] items-center justify-center rounded-md border border-edge bg-control
	shadow-cel-xs transition-all duration-240 [transition-timing-function:cubic-bezier(0.2,1.15,0.3,1)] -translate-x-px -translate-y-px
	group-data-[checked]:translate-x-5
`;

/**
 * Sliding Switch toggle control component inspired by tactile S.C.R.A.P.S. design.
 * Supports neutral, semantic, and all palette-color active variants.
 */
export function Switch({
	label,
	description,
	controlFirst = true,
	error,
	variant = 'default',
	className,
	ref,
	checked,
	defaultChecked = false,
	action,
	...properties
}: SwitchProperties) {
	const descriptionId = useId();
	const errorId = useId();
	const hasDescription = Boolean(description);
	const hasError = Boolean(error);
	const isInvalid = hasError || properties['aria-invalid'] === true || properties['aria-invalid'] === 'true';

	const describedBy = cn(hasDescription && descriptionId, hasError && errorId) || undefined;
	const { optimisticValue, runAction, isPending } = useOptimisticAction({ value: checked, defaultValue: defaultChecked, action });

	const switchControl = (
		<BaseSwitch.Root
			ref={ref}
			className={cn(SWITCH_ROOT_CLASSES, isInvalid && 'neo-invalid', className)}
			aria-describedby={describedBy}
			aria-invalid={isInvalid ? true : undefined}
			checked={optimisticValue}
			onCheckedChange={runAction}
			aria-busy={isPending || undefined}
			data-pending={isPending ? '' : undefined}
			{...properties}
		>
			<span aria-hidden="true" className="pointer-events-none absolute inset-0 flex overflow-hidden rounded-[inherit]">
				<span
					className={cn(
						'w-1/4 shrink-0 neo-action transition-[width,background-color] duration-240 ease-[cubic-bezier(0.2,1.15,0.3,1)] group-data-checked:w-3/4',
						VARIANT_TRACK_CLASSES[variant],
					)}
				/>
				<span className="min-w-0 flex-1 bg-muted transition-colors duration-240 ease-[cubic-bezier(0.2,1.15,0.3,1)]" />
			</span>
			<BaseSwitch.Thumb className={SWITCH_THUMB_CLASSES}>
				<span className="absolute inset-0 flex scale-100 items-center justify-center text-control-foreground opacity-100 transition-all duration-120 ease-[cubic-bezier(0.2,1.15,0.3,1)] group-data-checked:scale-75 group-data-checked:opacity-0">
					<XIcon className="size-3.5" weight="bold" />
				</span>
				<span className="absolute inset-0 flex scale-75 items-center justify-center text-control-foreground opacity-0 transition-all duration-120 ease-[cubic-bezier(0.2,1.15,0.3,1)] group-data-checked:scale-100 group-data-checked:opacity-100">
					<CheckIcon className="size-3.5" weight="bold" />
				</span>
			</BaseSwitch.Thumb>
		</BaseSwitch.Root>
	);

	if (!label) {
		return switchControl;
	}

	return (
		<div className="flex flex-col gap-1.5">
			<label
				className={cn(
					'inline-flex items-start gap-4 select-none',
					properties.disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
					!controlFirst && 'flex-row-reverse justify-end',
				)}
			>
				<span className="mt-0.5">{switchControl}</span>
				<div className="flex flex-col gap-0.5">
					<span className="text-base/tight font-bold text-foreground">{label}</span>
					{description && (
						<span id={descriptionId} className="text-xs/normal text-muted-foreground">
							{description}
						</span>
					)}
					{error && (
						<span id={errorId} className="text-xs/normal font-bold text-destructive">
							{error}
						</span>
					)}
				</div>
			</label>
		</div>
	);
}
Switch.displayName = 'Switch';
