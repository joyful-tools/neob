import { Meter as BaseMeter } from '@base-ui/react/meter';

import { cn } from '@/lib/utilities';

interface MeterProperties {
	readonly value?: number | undefined;
	readonly max?: number;
	readonly className?: string;
	readonly trackClassName?: string;
	readonly indicatorClassName?: string;
	readonly 'aria-label'?: string;
	readonly 'aria-labelledby'?: string;
}

export function Meter({
	value,
	max = 100,
	className,
	trackClassName,
	indicatorClassName,
	'aria-label': ariaLabel = 'Meter',
	'aria-labelledby': ariaLabelledby,
}: MeterProperties) {
	return (
		<BaseMeter.Root
			value={value ?? 0}
			max={max}
			className={cn('flex w-full items-center', className)}
			aria-label={ariaLabel}
			aria-labelledby={ariaLabelledby}
		>
			<BaseMeter.Track
				className={cn(`h-4 w-full overflow-hidden rounded-full border-2 border-edge bg-card shadow-cel-inset-sm`, trackClassName)}
			>
				<BaseMeter.Indicator
					className={cn(
						'h-full bg-indicator transition-all duration-300 ease-out',
						value !== undefined && value > 0 && value < max && 'border-e-2 border-edge',
						indicatorClassName,
					)}
				/>
			</BaseMeter.Track>
		</BaseMeter.Root>
	);
}
Meter.displayName = 'Meter';

export type { MeterProperties };
