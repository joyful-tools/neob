import { useId, useLayoutEffect, useState } from 'react';

import { createTooltipOutline, TOOLTIP_ARROW_LENGTH } from './tooltip-outline';

import type { TooltipSide } from './tooltip-outline';
import type { ComponentProps, CSSProperties } from 'react';

interface SurfaceGeometry {
	readonly width: number;
	readonly height: number;
	readonly borderLeft: number;
	readonly borderTop: number;
	readonly borderWidth: number;
	readonly borderColor: string;
	readonly radii: readonly string[];
	readonly background: CSSProperties;
}

function useSurfaceGeometry(popup: HTMLDivElement | null) {
	const [geometry, setGeometry] = useState<SurfaceGeometry | null>(null);
	useLayoutEffect(() => {
		if (!popup) return;
		const measure = () => {
			const style = getComputedStyle(popup);
			const source = popup.querySelector('[data-slot="tooltip-style-source"]');
			if (!source) return;
			const surface = getComputedStyle(source);
			const contentBox = style.boxSizing !== 'border-box';
			const next = {
				width:
					Number.parseFloat(style.width) +
					(contentBox
						? Number.parseFloat(style.paddingLeft) +
							Number.parseFloat(style.paddingRight) +
							Number.parseFloat(style.borderLeftWidth) +
							Number.parseFloat(style.borderRightWidth)
						: 0),
				height:
					Number.parseFloat(style.height) +
					(contentBox
						? Number.parseFloat(style.paddingTop) +
							Number.parseFloat(style.paddingBottom) +
							Number.parseFloat(style.borderTopWidth) +
							Number.parseFloat(style.borderBottomWidth)
						: 0),
				borderLeft: Number.parseFloat(style.borderLeftWidth),
				borderTop: Number.parseFloat(style.borderTopWidth),
				borderWidth: Number.parseFloat(style.borderTopWidth),
				borderColor: surface.borderTopColor,
				radii: [style.borderTopLeftRadius, style.borderTopRightRadius, style.borderBottomRightRadius, style.borderBottomLeftRadius],
				background: {
					backgroundColor: surface.backgroundColor,
					backgroundImage: surface.backgroundImage,
					backgroundSize: surface.backgroundSize,
					backgroundPosition: surface.backgroundPosition,
					backgroundRepeat: surface.backgroundRepeat,
					backgroundOrigin: surface.backgroundOrigin,
					backgroundClip: surface.backgroundClip,
					backgroundBlendMode: surface.backgroundBlendMode,
				},
			};
			setGeometry((current) => (JSON.stringify(current) === JSON.stringify(next) ? current : next));
		};
		measure();
		const resizeObserver = new ResizeObserver(measure);
		resizeObserver.observe(popup);
		const themeObserver = new MutationObserver(measure);
		themeObserver.observe(popup, { attributes: true, attributeFilter: ['class', 'data-side'] });
		for (let ancestor: Element | null = popup.parentElement; ancestor; ancestor = ancestor.parentElement) {
			themeObserver.observe(ancestor, { attributes: true, attributeFilter: ['class', 'style', 'data-side'] });
		}
		window.addEventListener('resize', measure);
		return () => {
			resizeObserver.disconnect();
			themeObserver.disconnect();
			window.removeEventListener('resize', measure);
		};
	}, [popup]);
	return geometry;
}

export function TooltipSurface({
	popup,
	side,
	arrowProperties,
	surfaceClassName,
}: {
	readonly popup: HTMLDivElement | null;
	readonly side: TooltipSide;
	readonly arrowProperties: ComponentProps<'div'>;
	readonly surfaceClassName: string;
}) {
	const geometry = useSurfaceGeometry(popup);
	const clipId = useId();
	const vertical = side === 'top' || side === 'bottom';
	const arrowStyle = arrowProperties.style;
	const arrow = (
		<div
			{...arrowProperties}
			style={{
				...arrowStyle,
				marginLeft: vertical ? -(geometry?.borderLeft ?? 1) : undefined,
				marginTop: vertical ? undefined : -(geometry?.borderTop ?? 1),
			}}
		/>
	);
	// The hidden source preserves consumer background classes without painting a second gradient.
	const source = (
		<div data-slot="tooltip-style-source" data-side={side} aria-hidden="true" className={surfaceClassName} style={{ display: 'none' }} />
	);
	if (!geometry || geometry.width === 0 || geometry.height === 0)
		return (
			<>
				{arrow}
				{source}
			</>
		);
	const arrowOffset = vertical ? arrowStyle?.left : arrowStyle?.top;
	const center = typeof arrowOffset === 'number' ? arrowOffset + 8 : (vertical ? geometry.width : geometry.height) / 2;
	const { path } = createTooltipOutline(geometry.width, geometry.height, geometry.radii, side, center);
	const bounds: CSSProperties = {
		left: -TOOLTIP_ARROW_LENGTH - geometry.borderLeft,
		top: -TOOLTIP_ARROW_LENGTH - geometry.borderTop,
		width: geometry.width + 2 * TOOLTIP_ARROW_LENGTH,
		height: geometry.height + 2 * TOOLTIP_ARROW_LENGTH,
	};

	return (
		<>
			{arrow}
			{source}
			<div
				data-slot="tooltip-fill"
				aria-hidden="true"
				className="pointer-events-none absolute -z-1"
				style={{ ...bounds, ...geometry.background, clipPath: `path('${path}')` }}
			/>
			<svg data-slot="tooltip-outline" aria-hidden="true" className="pointer-events-none absolute -z-1 overflow-visible" style={bounds}>
				<defs>
					<clipPath id={clipId}>
						<path d={path} />
					</clipPath>
				</defs>
				<path
					d={path}
					fill="none"
					stroke={geometry.borderColor}
					strokeWidth={geometry.borderWidth * 2}
					strokeLinejoin="round"
					clipPath={`url(#${clipId})`}
				/>
			</svg>
		</>
	);
}
TooltipSurface.displayName = 'Tooltip.Surface';
