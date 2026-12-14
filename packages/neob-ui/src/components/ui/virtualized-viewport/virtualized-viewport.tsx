import { CSSProperties, ReactNode, Ref, UIEvent, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { useEdgeFade } from '@/hooks/use-edge-fade';
import { cn } from '@/lib/utilities';

export interface VirtualizedViewportProps<T> {
	/** Fade edges with hidden content. Defaults to true. */
	readonly edgeFade?: boolean;
	/** Array of items to be virtualized. */
	readonly items: T[];
	/** Render function for each item in the viewport. */
	readonly renderItem: (item: T, index: number) => ReactNode;
	/** Estimated size (height) of an item. Defaults to 50. */
	readonly estimatedItemHeight?: number;
	/** Number of items to render outside the visible area. Defaults to 5. */
	readonly overscan?: number;
	/** Class name applied to the scrollable viewport container. */
	readonly className?: string;
	/** Inline styles applied to the scrollable viewport container. */
	readonly style?: CSSProperties;
	/** Class name applied to the inner items container wrapper. */
	readonly itemContainerClassName?: string;
	/** Class name applied to the top/bottom spacers (useful for styling/debugging). */
	readonly spacerClassName?: string;
	/** Inline styles applied to the top/bottom spacers. */
	readonly spacerStyle?: CSSProperties;
	/** Optional custom scroll event handler. */
	readonly onScroll?: (event: UIEvent<HTMLDivElement>) => void;
	/** Forwarded ref for the scrollable viewport element. */
	readonly viewportRef?: Ref<HTMLDivElement>;
	/** Optional function to get a unique key for each item. If not provided, defaults to item.id or item.key, falling back to index. */
	readonly getItemKey?: (item: T, index: number) => string | number;
	/** Tab index of the scroll container. Defaults to 0 for accessibility. */
	readonly tabIndex?: number;
	/** Accessible label for the focusable scroll region. */
	readonly 'aria-label'?: string;
	/** Optional callback fired when the rendered or visible item ranges change. */
	readonly onRangeChange?: (range: { startIndex: number; endIndex: number; firstVisibleIndex: number; lastVisibleIndex: number }) => void;
}

/**
 * Binary search to find the item index spanning the target scroll offset.
 * Clamps coordinates to guarantee safe index returns even on rapid scroll overshoots.
 */
export function findIndex(offsets: number[], target: number): number {
	if (offsets.length <= 1) return 0;
	if (target <= 0) return 0;
	const lastIndex = offsets.length - 2;
	if (target >= (offsets.at(-1) ?? 0)) return lastIndex;

	let low = 0;
	let high = lastIndex;
	while (low <= high) {
		const mid = (low + high) >> 1;
		const start = offsets[mid] ?? 0;
		const end = offsets[mid + 1] ?? 0;
		if (target >= start && target < end) {
			return mid;
		}
		if (target < start) {
			high = mid - 1;
		} else {
			low = mid + 1;
		}
	}
	return 0;
}

/**
 * Computes cumulative item offsets where offsets[i] is the top of item i.
 * Safeguards against NaN or negative height values.
 */
export function computeOffsets(sizes: number[]): number[] {
	const arr: number[] = Array.from({ length: sizes.length + 1 }, () => 0);
	arr[0] = 0;
	for (const [i, size] of sizes.entries()) {
		const safeSize = typeof size === 'number' && !Number.isNaN(size) && size > 0 ? size : 0;
		arr[i + 1] = (arr[i] ?? 0) + safeSize;
	}
	return arr;
}

/**
 * Computes sticky offset (always <= 0) based on viewport and content height.
 */
export function calculateStickyOffset(viewportHeight: number, contentHeight: number): number {
	return Math.min(0, viewportHeight - contentHeight);
}

/**
 * Determines visible items and applies overscan buffer ranges.
 */
export function calculateRenderRange(
	offsets: number[],
	scrollTop: number,
	viewportHeight: number,
	itemsLength: number,
	overscan: number,
): {
	startIndex: number;
	endIndex: number;
	firstVisibleIndex: number;
	lastVisibleIndex: number;
} {
	if (itemsLength === 0) {
		return { startIndex: 0, endIndex: -1, firstVisibleIndex: 0, lastVisibleIndex: -1 };
	}

	const firstVisibleIndex = Math.min(itemsLength - 1, Math.max(0, findIndex(offsets, scrollTop)));
	const lastVisibleIndex = Math.min(itemsLength - 1, Math.max(0, findIndex(offsets, scrollTop + viewportHeight)));

	const startIndex = Math.max(0, firstVisibleIndex - overscan);
	const endIndex = Math.min(itemsLength - 1, lastVisibleIndex + overscan);

	return { startIndex, endIndex, firstVisibleIndex, lastVisibleIndex };
}

/**
 * Calculates the adjusted scroll position to maintain anchor stability.
 */
export function calculateAdjustedScrollTop(
	anchorOffset: number,
	newIndex: number,
	offsets: number[],
	scrollHeight: number,
	clientHeight: number,
): number {
	const newOffset = offsets[newIndex];
	if (newOffset === undefined) return 0;
	const newScrollTop = newOffset - anchorOffset;
	const maxScroll = scrollHeight - clientHeight;
	return Math.min(maxScroll, Math.max(0, newScrollTop));
}

/**
 * Fallback helper to retrieve a unique key from an item object if possible.
 */
function getItemKeyDefault<T>(item: T, index: number): string | number {
	if (item && typeof item === 'object') {
		if ('id' in item && (typeof item.id === 'string' || typeof item.id === 'number')) {
			return item.id;
		}
		if ('key' in item && (typeof item.key === 'string' || typeof item.key === 'number')) {
			return item.key;
		}
	}
	return index;
}

export function VirtualizedViewport<T>({
	items,
	edgeFade = true,
	renderItem,
	estimatedItemHeight = 50,
	overscan = 5,
	className,
	style,
	itemContainerClassName,
	spacerClassName,
	spacerStyle,
	onScroll,
	viewportRef,
	getItemKey,
	tabIndex = 0,
	'aria-label': ariaLabel = 'Scrollable content',
	onRangeChange,
}: VirtualizedViewportProps<T>) {
	const localViewportRef = useRef<HTMLDivElement | null>(null);
	const setViewportRef = useCallback(
		(node: HTMLDivElement | null) => {
			localViewportRef.current = node;
			if (viewportRef) {
				if (typeof viewportRef === 'function') {
					viewportRef(node);
				} else {
					Object.assign(viewportRef, { current: node });
				}
			}
		},
		[viewportRef],
	);

	const [sizeMap, setSizeMap] = useState<Map<string, number>>(() => new Map());
	const edgeFadeRef = useEdgeFade({ enabled: edgeFade, ref: setViewportRef });
	const [viewportHeight, setViewportHeight] = useState(0);
	const [scrollTop, setScrollTop] = useState(0);
	const scrollRafIdRef = useRef<number | null>(null);

	useEffect(() => {
		return () => {
			if (scrollRafIdRef.current !== null) {
				cancelAnimationFrame(scrollRafIdRef.current);
				scrollRafIdRef.current = null;
			}
		};
	}, []);

	const sizes = useMemo(() => {
		const getK = getItemKey || getItemKeyDefault;
		return items.map((item, index) => {
			const key = String(getK(item, index));
			return sizeMap.get(key) ?? estimatedItemHeight;
		});
	}, [items, sizeMap, estimatedItemHeight, getItemKey]);

	const offsets = useMemo(() => computeOffsets(sizes), [sizes]);
	const totalHeight = offsets.at(-1) ?? 0;

	const previousLayoutRef = useRef({ items, offsets });
	const measuredScrollTopRef = useRef<number | null>(null);
	const resizeObserverRef = useRef<ResizeObserver | null>(null);
	const elementsRef = useRef<Map<string | number, HTMLDivElement>>(new Map());

	const { startIndex, endIndex, firstVisibleIndex, lastVisibleIndex } = useMemo(
		() => calculateRenderRange(offsets, scrollTop, viewportHeight, items.length, overscan),
		[offsets, scrollTop, viewportHeight, items.length, overscan],
	);

	// Range Callback Trigger (safely tracks ref to avoid triggers on callback changes)
	const onRangeChangeRef = useRef(onRangeChange);
	useLayoutEffect(() => {
		onRangeChangeRef.current = onRangeChange;
	}, [onRangeChange]);

	useEffect(() => {
		if (onRangeChangeRef.current) {
			onRangeChangeRef.current({
				startIndex,
				endIndex,
				firstVisibleIndex,
				lastVisibleIndex,
			});
		}
	}, [startIndex, endIndex, firstVisibleIndex, lastVisibleIndex]);

	const preHeight = offsets[startIndex] ?? 0;
	const contentHeight = (offsets[endIndex + 1] ?? 0) - preHeight;
	const postHeight = Math.max(0, totalHeight - (offsets[endIndex + 1] ?? 0));
	const stickyOffset = useMemo(() => calculateStickyOffset(viewportHeight, contentHeight), [viewportHeight, contentHeight]);

	useEffect(() => {
		let pendingSizes = new Map<string, number>();
		let frame: number | undefined;
		const observer = new ResizeObserver((entries) => {
			for (const entry of entries) {
				if (!(entry.target instanceof HTMLElement)) continue;
				const keyAttr = entry.target.dataset.key;
				if (keyAttr === undefined) continue;

				const height = entry.borderBoxSize?.[0]?.blockSize ?? entry.target.getBoundingClientRect().height;
				if (height > 0 && !Number.isNaN(height)) {
					pendingSizes.set(keyAttr, height);
				}
			}

			// Flush updates on animation frame to prevent layout thrashing
			if (frame !== undefined || pendingSizes.size === 0) return;
			measuredScrollTopRef.current = localViewportRef.current?.scrollTop ?? null;
			frame = requestAnimationFrame(() => {
				frame = undefined;
				const measurements = pendingSizes;
				pendingSizes = new Map();
				setSizeMap((previous) => {
					let updated: Map<string, number> | undefined;
					for (const [key, height] of measurements) {
						const previousHeight = previous.get(key);
						if (previousHeight === undefined || Math.abs(previousHeight - height) > 0.5) {
							updated ??= new Map(previous);
							updated.set(key, height);
						}
					}
					return updated ?? previous;
				});
			});
		});

		resizeObserverRef.current = observer;

		for (const el of elementsRef.current.values()) {
			observer.observe(el);
		}

		return () => {
			observer.disconnect();
			resizeObserverRef.current = null;
			if (frame !== undefined) cancelAnimationFrame(frame);
		};
	}, []);

	// Viewport resize observer
	useEffect(() => {
		const viewport = localViewportRef.current;
		if (!viewport) return;

		const observer = new ResizeObserver((entries) => {
			if (entries[0]) {
				const height = entries[0].contentRect.height;
				setViewportHeight(height);
			}
		});

		observer.observe(viewport);
		return () => observer.disconnect();
	}, []);

	useLayoutEffect(() => {
		const previous = previousLayoutRef.current;
		previousLayoutRef.current = { items, offsets };
		const measuredScrollTop = measuredScrollTopRef.current;
		measuredScrollTopRef.current = null;
		const viewport = localViewportRef.current;
		if (!viewport || previous.items.length === 0 || items.length === 0) return;
		const currentScrollTop = viewport.scrollTop;
		if (currentScrollTop <= 0) return;
		if (items === previous.items && currentScrollTop !== measuredScrollTop) return;

		const anchorIndex = findIndex(previous.offsets, currentScrollTop);
		let newIndex = anchorIndex;
		if (items !== previous.items) {
			const anchorItem = previous.items[anchorIndex];
			if (anchorItem === undefined) return;
			const keyFor = getItemKey ?? getItemKeyDefault;
			const anchorKey = keyFor(anchorItem, anchorIndex);
			newIndex = items.findIndex((item, index) => keyFor(item, index) === anchorKey);
			if (newIndex === -1) return;
		}

		const anchorOffset = previous.offsets[anchorIndex] - currentScrollTop;
		const targetScroll = calculateAdjustedScrollTop(anchorOffset, newIndex, offsets, viewport.scrollHeight, viewport.clientHeight);
		if (Math.abs(currentScrollTop - targetScroll) <= 0.5) return;
		viewport.scrollTop = targetScroll;
		setScrollTop(viewport.scrollTop);
	}, [items, offsets, getItemKey]);

	const handleScroll = (event: UIEvent<HTMLDivElement>) => {
		const viewport = event.currentTarget;
		if (scrollRafIdRef.current === null) {
			scrollRafIdRef.current = requestAnimationFrame(() => {
				scrollRafIdRef.current = null;
				setScrollTop(viewport.scrollTop);
			});
		}
		onScroll?.(event);
	};

	const handleItemRef = (el: HTMLDivElement | null, key: string | number) => {
		if (el) {
			el.dataset.key = String(key);
			elementsRef.current.set(key, el);
			resizeObserverRef.current?.observe(el);
		} else {
			const existing = elementsRef.current.get(key);
			if (existing) {
				resizeObserverRef.current?.unobserve(existing);
				elementsRef.current.delete(key);
			}
		}
	};
	const renderedItems = useMemo(() => {
		const result: ReactNode[] = [];
		const getK = getItemKey || getItemKeyDefault;
		for (let i = startIndex; i <= endIndex; i++) {
			const item = items[i];
			if (item === undefined) continue;

			const key = getK(item, i);

			result.push(
				<div key={key} ref={(el) => handleItemRef(el, key)}>
					{renderItem(item, i)}
				</div>,
			);
		}
		return result;
	}, [items, startIndex, endIndex, renderItem, getItemKey]);

	return (
		<div
			ref={edgeFadeRef}
			className={cn('relative size-full overflow-y-auto', edgeFade && 'edge-fade-y', className)}
			style={style}
			onScroll={handleScroll}
			tabIndex={tabIndex}
			role="region"
			aria-label={ariaLabel}
		>
			<div style={{ height: totalHeight, position: 'relative', width: '100%' }}>
				{/* Spacer Top */}
				{preHeight > 0 && <div className={cn('w-full', spacerClassName)} style={{ height: preHeight, ...spacerStyle }} />}

				{/* Sticky Content Container */}
				<div
					style={{
						position: 'sticky',
						top: stickyOffset,
						bottom: stickyOffset,
						height: contentHeight,
						width: '100%',
					}}
				>
					<div className={itemContainerClassName}>{renderedItems}</div>
				</div>

				{/* Spacer Bottom */}
				{postHeight > 0 && <div className={cn('w-full', spacerClassName)} style={{ height: postHeight, ...spacerStyle }} />}
			</div>
		</div>
	);
}

VirtualizedViewport.displayName = 'VirtualizedViewport';
