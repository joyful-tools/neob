import { CSSProperties, ReactNode, useEffect, useRef, useState } from 'react';

import { cn } from '@/lib/utilities';

import { Marquee } from './marquee';

import type { Meta, StoryObj } from '@storybook/react-vite';

interface CustomCSSProperties extends CSSProperties {
	[key: `--${string}`]: string | number;
}

const GAP_REM = 6;
const GAP_PX = GAP_REM * 16;
const SCROLL_SPEED = 60;

const marqueeStyle: CustomCSSProperties = { '--gap': `${GAP_REM}rem` };

const meta = {
	title: 'Compositions/Scrolling Text',
	tags: ['autodocs'],
	parameters: {
		docs: {
			description: {
				component:
					'A composition of Marquee and ResizeObserver that scrolls a single-line label only when it overflows. The helper is local to this example; copy the pattern when building a responsive label.',
			},
		},
		layout: 'centered',
	},
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function ScrollingText({ text, className }: { readonly text: ReactNode; readonly className?: string }) {
	const measureRef = useRef<HTMLSpanElement>(null);
	const [hasOverflow, setHasOverflow] = useState(false);
	const [duration, setDuration] = useState('0s');

	useEffect(() => {
		const element = measureRef.current;
		if (!element) {
			return;
		}

		const measure = () => {
			const overflow = element.scrollWidth > element.clientWidth;
			setHasOverflow(overflow);
			if (overflow) {
				// Keep px/sec constant by scaling the duration to the scroll distance
				// (one track = text width + trailing gap) rather than using a fixed time.
				setDuration(`${(element.scrollWidth + GAP_PX) / SCROLL_SPEED}s`);
			}
		};

		measure();

		const observer = new ResizeObserver(measure);
		observer.observe(element);

		return () => {
			observer.disconnect();
		};
	}, [text]);

	return (
		<div className={cn('relative overflow-hidden rounded-lg border-2 border-edge bg-card p-2', className)}>
			<span ref={measureRef} aria-hidden="true" className="invisible block h-0 overflow-hidden font-mono font-bold whitespace-nowrap">
				{text}
			</span>

			{hasOverflow ? (
				<Marquee duration={duration} style={marqueeStyle}>
					<span className="font-mono font-bold whitespace-nowrap">{text}</span>
				</Marquee>
			) : (
				<span className="block font-mono font-bold whitespace-nowrap">{text}</span>
			)}
		</div>
	);
}

ScrollingText.displayName = 'ScrollingText';

export const ResponsiveLabels: Story = {
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story:
					'Change the available width to compare a label that overflows with a short label that stays still. Scrolling starts only when the text needs more room.',
			},
		},
	},
	render: () => {
		const [width, setWidth] = useState(256);
		return (
			<div className="space-y-6">
				<label className="flex flex-col gap-2 text-sm font-bold">
					Available width: {width}px
					<input type="range" min={160} max={480} value={width} onChange={(event) => setWidth(Number(event.currentTarget.value))} />
				</label>
				<div style={{ width }} className="space-y-3">
					<ScrollingText text="Production workspace deployment history" />
					<ScrollingText text="Workspace" />
				</div>
			</div>
		);
	},
};
