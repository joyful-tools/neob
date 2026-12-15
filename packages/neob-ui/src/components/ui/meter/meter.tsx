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
	value = 0,
	max = 100,
	className,
	trackClassName,
	indicatorClassName,
	'aria-label': ariaLabel = 'Meter',
	'aria-labelledby': ariaLabelledby,
}: MeterProperties) {
	return (
		<BaseMeter.Root
			value={value}
			max={max}
			className={cn('flex w-full items-center', className)}
			aria-label={ariaLabel}
			aria-labelledby={ariaLabelledby}
		>
			<BaseMeter.Track
				className={cn(
					'@container-size h-4 w-full overflow-hidden rounded-full border-2 border-track-edge bg-muted shadow-cel-inset-sm',
					trackClassName,
				)}
			>
				<BaseMeter.Indicator
					style={{ height: '100%' }}
					className={cn(
						'relative bg-indicator neo-track-finish transition-[width,background-color] duration-300 ease-out',
						value > 0 && value < max && 'after:absolute after:inset-y-0 after:inset-e-0 after:w-[min(50%,2px)] after:bg-indicator-edge',
						indicatorClassName,
					)}
				/>
			</BaseMeter.Track>
		</BaseMeter.Root>
	);
}
Meter.displayName = 'Meter';

export type { MeterProperties };
