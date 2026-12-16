import { Tabs as BaseTabs } from '@base-ui/react/tabs';
import { useLayoutEffect, useRef } from 'react';

import { SegmentedLabels } from './segmented-labels';

import type { RefObject } from 'react';

interface SegmentedPositionProperties extends BaseTabs.Indicator.State {
	readonly indicatorRef: RefObject<HTMLSpanElement | null>;
}

function SegmentedPosition({ indicatorRef, activeTabPosition, activeTabSize }: SegmentedPositionProperties) {
	useLayoutEffect(() => {
		const indicator = indicatorRef.current;
		if (!indicator) return;
		if (!activeTabPosition || !activeTabSize || activeTabSize.width <= 0 || activeTabSize.height <= 0) {
			indicator.toggleAttribute('data-active', false);
			return;
		}
		const entering = indicator.dataset.active === undefined;
		if (entering) {
			indicator.style.setProperty('opacity', getComputedStyle(indicator).opacity);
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
		if (entering) {
			// Place a new selection before fading it in, including interrupted exits.
			indicator.getBoundingClientRect();
			indicator.style.removeProperty('transition-property');
			indicator.style.removeProperty('transition-duration');
		}
		indicator.toggleAttribute('data-active', true);
		indicator.style.removeProperty('opacity');
	}, [indicatorRef, activeTabPosition, activeTabSize]);

	useLayoutEffect(() => {
		const indicator = indicatorRef.current;
		return () => {
			indicator?.toggleAttribute('data-active', false);
		};
	}, [indicatorRef]);
	return null;
}
SegmentedPosition.displayName = 'SegmentedPosition';

function SegmentedIndicator() {
	const indicatorRef = useRef<HTMLSpanElement | null>(null);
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
			<BaseTabs.Indicator render={(_properties, state) => <SegmentedPosition indicatorRef={indicatorRef} {...state} />} />
		</>
	);
}
SegmentedIndicator.displayName = 'SegmentedIndicator';

export { SegmentedIndicator };
