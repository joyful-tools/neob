import { Tabs as BaseTabs } from '@base-ui/react/tabs';
import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';

import { SegmentedLabels } from './segmented-labels';

interface SegmentedPositionProperties extends BaseTabs.Indicator.State {
	readonly onMount: () => void;
	readonly onPositionChange: (
		activeTabPosition: BaseTabs.Indicator.State['activeTabPosition'],
		activeTabSize: BaseTabs.Indicator.State['activeTabSize'],
	) => void;
	readonly onUnmount: () => void;
}

function SegmentedPosition({ onMount, onPositionChange, onUnmount, activeTabPosition, activeTabSize }: SegmentedPositionProperties) {
	useLayoutEffect(() => {
		onMount();
		return onUnmount;
	}, [onMount, onUnmount]);

	useLayoutEffect(() => {
		onPositionChange(activeTabPosition, activeTabSize);
	}, [onPositionChange, activeTabPosition, activeTabSize]);

	return null;
}
SegmentedPosition.displayName = 'SegmentedPosition';

function SegmentedIndicator() {
	const indicatorRef = useRef<HTMLSpanElement | null>(null);
	const hasMountedRef = useRef(false);
	const positionMountedRef = useRef(false);
	const allowEntryAnimationRef = useRef(false);

	useEffect(() => {
		hasMountedRef.current = true;
		if (!positionMountedRef.current) {
			allowEntryAnimationRef.current = true;
		}
		return () => {
			hasMountedRef.current = false;
			positionMountedRef.current = false;
			allowEntryAnimationRef.current = false;
		};
	}, []);

	const handleMount = useCallback(() => {
		positionMountedRef.current = true;
	}, []);

	const handlePositionChange = useCallback(
		(activeTabPosition: BaseTabs.Indicator.State['activeTabPosition'], activeTabSize: BaseTabs.Indicator.State['activeTabSize']) => {
			const indicator = indicatorRef.current;
			if (!indicator) return;
			if (!activeTabPosition || !activeTabSize || activeTabSize.width <= 0 || activeTabSize.height <= 0) {
				indicator.toggleAttribute('data-active', false);
				return;
			}
			const entering = indicator.dataset.active === undefined;
			const animateEntry = entering && allowEntryAnimationRef.current;
			if (entering) {
				if (animateEntry) {
					indicator.style.setProperty('opacity', getComputedStyle(indicator).opacity);
				}
				indicator.style.setProperty('transition-property', 'none');
				indicator.style.setProperty('transition-duration', '0s');
			}
			for (const [name, value] of Object.entries({
				'--active-tab-left': activeTabPosition.left,
				'--active-tab-top': activeTabPosition.top,
				'--active-tab-right': activeTabPosition.right,
				'--active-tab-bottom': activeTabPosition.bottom,
				'--active-tab-width': activeTabSize.width,
				'--active-tab-height': activeTabSize.height,
			})) {
				indicator.style.setProperty(name, `${value}px`);
			}
			if (entering && !animateEntry) {
				indicator.toggleAttribute('data-active', true);
			}
			if (entering) {
				// Commit layout and opacity before restoring transitions so initial selections do not fade in.
				indicator.getBoundingClientRect();
				getComputedStyle(indicator).getPropertyValue('opacity');
				indicator.style.removeProperty('transition-property');
				indicator.style.removeProperty('transition-duration');
			}
			if (animateEntry) {
				indicator.toggleAttribute('data-active', true);
				indicator.style.removeProperty('opacity');
			}
		},
		[],
	);

	const handleUnmount = useCallback(() => {
		indicatorRef.current?.toggleAttribute('data-active', false);
		positionMountedRef.current = false;
		if (hasMountedRef.current) {
			allowEntryAnimationRef.current = true;
		}
	}, []);

	return (
		<>
			<span
				ref={indicatorRef}
				role="presentation"
				aria-hidden="true"
				data-segmented-indicator=""
				className="neo-segmented-indicator z-20 overflow-hidden bg-primary-container text-primary-container-foreground"
			>
				<SegmentedLabels />
			</span>
			{/* Base UI unmounts its indicator at value=null; retain the surface while it fades out. */}
			<BaseTabs.Indicator
				render={(_properties, state) => (
					<SegmentedPosition onMount={handleMount} onPositionChange={handlePositionChange} onUnmount={handleUnmount} {...state} />
				)}
			/>
		</>
	);
}
SegmentedIndicator.displayName = 'SegmentedIndicator';

export { SegmentedIndicator };
