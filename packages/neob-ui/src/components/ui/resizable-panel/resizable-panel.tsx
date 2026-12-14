import {
	useCallback,
	useEffect,
	useRef,
	useState,
	AriaAttributes,
	KeyboardEvent,
	PointerEvent as ReactPointerEvent,
	ReactNode,
} from 'react';

import { useQueuedAction } from '@/hooks/use-queued-action';
import { cn } from '@/lib/utilities';

import type { Action } from '@/lib/actions';

export interface ResizablePanelProperties {
	readonly children?: ReactNode;
	readonly direction?: 'horizontal' | 'vertical';
	readonly defaultSize?: number;
	readonly minSize?: number;
	readonly maxSize?: number;
	readonly onInput?: (size: number) => void;
	readonly action?: Action<[size: number]>;
	readonly className?: string;
	readonly handlePosition?: 'start' | 'end';
}

export function ResizablePanel({
	children,
	direction = 'horizontal',
	defaultSize = 200,
	minSize = 100,
	maxSize = 800,
	onInput,
	action,
	className,
	handlePosition = 'end',
}: ResizablePanelProperties) {
	const [size, setSize] = useState(() => Math.min(maxSize, Math.max(minSize, defaultSize)));
	const [isResizing, setIsResizing] = useState(false);
	const [isHandleHovered, setIsHandleHovered] = useState(false);
	const panelReference = useRef<HTMLDivElement>(null);
	const startPositionReference = useRef(0);
	const startSizeReference = useRef(0);
	const latestSizeReference = useRef(size);
	const { runAction, isPending } = useQueuedAction(action);

	const handlePointerDown = useCallback(
		(event: ReactPointerEvent) => {
			event.preventDefault();
			event.currentTarget.setPointerCapture(event.pointerId);
			setIsResizing(true);
			startPositionReference.current = direction === 'horizontal' ? event.clientX : event.clientY;
			startSizeReference.current = size;
		},
		[direction, size],
	);

	useEffect(() => {
		if (!isResizing) return;

		const handlePointerMove = (event: PointerEvent) => {
			const currentPosition = direction === 'horizontal' ? event.clientX : event.clientY;
			const delta = currentPosition - startPositionReference.current;

			// Invert delta if handle is at start
			const adjustedDelta = handlePosition === 'start' ? -delta : delta;

			const newSize = Math.min(maxSize, Math.max(minSize, startSizeReference.current + adjustedDelta));
			latestSizeReference.current = newSize;
			setSize(newSize);
			onInput?.(newSize);
		};

		const handlePointerUp = () => {
			setIsResizing(false);
			void runAction(latestSizeReference.current).catch(() => {});
		};

		document.addEventListener('pointermove', handlePointerMove);
		document.addEventListener('pointerup', handlePointerUp);
		document.addEventListener('pointercancel', handlePointerUp);

		return () => {
			document.removeEventListener('pointermove', handlePointerMove);
			document.removeEventListener('pointerup', handlePointerUp);
			document.removeEventListener('pointercancel', handlePointerUp);
		};
	}, [action, direction, handlePosition, isResizing, maxSize, minSize, onInput, runAction]);

	// Prevent text selection during resize
	useEffect(() => {
		if (!isResizing) return;

		const previousUserSelect = document.body.style.userSelect;
		const previousCursor = document.body.style.cursor;
		document.body.style.userSelect = 'none';
		document.body.style.cursor = direction === 'horizontal' ? 'col-resize' : 'row-resize';

		return () => {
			document.body.style.userSelect = previousUserSelect;
			document.body.style.cursor = previousCursor;
		};
	}, [isResizing, direction]);

	const isHorizontal = direction === 'horizontal';
	const sizeStyle = isHorizontal ? { width: size } : { height: size };

	const handleOrientation: AriaAttributes['aria-orientation'] = isHorizontal ? 'vertical' : 'horizontal';

	const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		const step = event.shiftKey ? 10 : 1;
		let nextSize = size;

		switch (event.key) {
			case 'Home': {
				nextSize = minSize;
				break;
			}
			case 'End': {
				nextSize = maxSize;
				break;
			}
			case 'ArrowLeft':
			case 'ArrowUp': {
				nextSize = Math.max(minSize, size - step);
				break;
			}
			case 'ArrowRight':
			case 'ArrowDown': {
				nextSize = Math.min(maxSize, size + step);
				break;
			}
			default: {
				return;
			}
		}

		event.preventDefault();
		setSize(nextSize);
		latestSizeReference.current = nextSize;
		onInput?.(nextSize);
		void runAction(nextSize).catch(() => {});
	};

	const handleProperties = {
		role: 'separator' as const,
		tabIndex: 0,
		'aria-orientation': handleOrientation,
		'aria-valuemin': minSize,
		'aria-valuemax': maxSize,
		'aria-valuenow': size,
		'aria-label': isHorizontal ? 'Resize panel width' : 'Resize panel height',
		onKeyDown: handleKeyDown,
	};

	const handleStateClasses = isResizing || isHandleHovered ? 'bg-primary' : 'bg-border';

	function renderHandle() {
		return (
			<div className={cn('group relative shrink-0', isHorizontal ? 'w-0 cursor-col-resize' : 'h-0 cursor-row-resize')}>
				<div
					className={cn(
						'absolute z-10 transition-[width,height,background-color] duration-100 ease-out',
						handleStateClasses,
						isHorizontal
							? isResizing || isHandleHovered
								? 'top-0 left-1/2 h-full w-1 -translate-x-1/2 cursor-col-resize'
								: 'top-0 left-1/2 h-full w-0.5 -translate-x-1/2 cursor-col-resize'
							: isResizing || isHandleHovered
								? 'top-1/2 left-0 h-1 w-full -translate-y-1/2 cursor-row-resize'
								: 'top-1/2 left-0 h-0.5 w-full -translate-y-1/2 cursor-row-resize',
					)}
				/>
				<div
					className={cn(
						'absolute z-20 -translate-1/2 touch-none bg-transparent',
						isHorizontal ? 'top-1/2 left-1/2 h-full w-4 cursor-col-resize' : 'top-1/2 left-1/2 h-4 w-full cursor-row-resize',
					)}
					onPointerDown={handlePointerDown}
					onMouseEnter={() => setIsHandleHovered(true)}
					onMouseLeave={() => setIsHandleHovered(false)}
					{...handleProperties}
				/>
			</div>
		);
	}

	return (
		<div
			ref={panelReference}
			className={cn('relative flex shrink-0', isHorizontal ? 'flex-row' : 'flex-col', className)}
			style={sizeStyle}
			aria-busy={isPending || undefined}
			data-pending={isPending ? '' : undefined}
		>
			{handlePosition === 'start' && renderHandle()}
			<div className="flex-1 overflow-hidden">{children}</div>
			{handlePosition === 'end' && renderHandle()}
		</div>
	);
}
ResizablePanel.displayName = 'ResizablePanel';
