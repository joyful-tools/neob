import { motion } from 'motion/react';

import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion';
import { cn } from '@/lib/utilities';

import type { CSSProperties } from 'react';

const BAR_COUNT = 5;

interface LoadingBarsProperties {
	readonly className?: string;
	readonly colorClassName?: string;
}

export function LoadingBars({ className, colorClassName = 'bg-indicator' }: LoadingBarsProperties) {
	const prefersReducedMotion = usePrefersReducedMotion();
	return (
		<div className={cn('flex h-8 items-end gap-1', className)} role="status">
			{Array.from({ length: BAR_COUNT }, (_, index) => {
				const restHeight = 12 + index * 4;
				const peakHeight = 24 + index * 2;
				const style: CSSProperties & { '--surface-gradient-size': string } = {
					height: restHeight,
					'--surface-gradient-size': `100% ${peakHeight}px`,
				};
				return (
					<motion.div
						key={index}
						className={cn('w-1.5 rounded-xs border border-track-edge bg-bottom-left bg-origin-border', colorClassName)}
						animate={
							prefersReducedMotion
								? { height: restHeight, opacity: 1 }
								: { height: [restHeight, peakHeight, restHeight], opacity: [0.5, 1, 0.5] }
						}
						transition={prefersReducedMotion ? { duration: 0 } : { duration: 1, repeat: Infinity, delay: index * 0.12, ease: 'easeInOut' }}
						style={style}
						aria-hidden="true"
					/>
				);
			})}
			<span className="sr-only">Loading</span>
		</div>
	);
}
LoadingBars.displayName = 'LoadingBars';
