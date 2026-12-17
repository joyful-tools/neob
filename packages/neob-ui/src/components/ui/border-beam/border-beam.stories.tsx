/* oxlint-disable better-tailwindcss/no-unknown-classes */
import { cn } from '@/lib/utilities';

import { BorderBeam } from './border-beam';

import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties } from 'react';

interface BorderBeamStoryProps {
	borderOffset: string;
	strokeWidth: string;
	strokeOffset: number;
	radius: number;
	color: string;
	duration: string;
}

interface CustomCSSProperties extends CSSProperties {
	[key: `--${string}`]: string | number;
}

const meta: Meta<BorderBeamStoryProps> = {
	title: 'Experiments/Border Beam',
	tags: ['autodocs'],
	parameters: {
		docs: {
			description: {
				component:
					'BorderBeam adds a repeating animated outline to a positioned container; duration sets its speed in seconds. For SVG traces that run once or a fixed number of times, use the border-beam CSS utilities shown in the additional examples.',
			},
		},
		layout: 'centered',
	},
	args: {
		borderOffset: '12px',
		strokeWidth: '6px',
		strokeOffset: -15,
		radius: 8,
		color: 'var(--color-gold)',
		duration: '3s',
	},
};

export default meta;
type Story = StoryObj<BorderBeamStoryProps>;

const getStrokeColor = (colorName: string) => {
	if (colorName.startsWith('var(')) return colorName;
	return `var(--color-${colorName}, ${colorName})`;
};

export const Component: Story = {
	parameters: { docs: { description: { story: 'Add the public BorderBeam component to a highlighted project surface.' } } },
	render: () => (
		<div className="relative rounded-xl bg-card p-8 text-card-foreground">
			<BorderBeam duration={3} />
			<p>Featured project</p>
		</div>
	),
};

export const Infinite: Story = {
	parameters: { docs: { description: { story: 'Keep a live collaboration card outlined with a repeating beam.' } } },
	render: (args) => {
		const customVars: CustomCSSProperties = {
			'--border-beam-offset': args.borderOffset,
			'--border-beam-stroke-width': args.strokeWidth,
			'--border-beam-color': getStrokeColor(args.color),
			'--border-beam-duration': args.duration,
			'--border-beam-stroke-offset-start': 200 + args.strokeOffset,
			'--border-beam-stroke-offset-end': 0 + args.strokeOffset,
		};

		return (
			<div
				className={cn(
					'group relative whitespace-nowrap',
					'flex items-center justify-center',
					'rounded-sm border border-edge/10 bg-muted/20 dark:bg-muted/10',
					'h-24 w-48',
				)}
				style={customVars}
			>
				<div className="font-sans font-bold">Live collaboration</div>

				<svg className="border-beam-svg pointer-events-none absolute">
					<rect
						className="border-beam"
						fill="none"
						stroke="currentColor"
						strokeLinecap="round"
						vectorEffect="non-scaling-stroke"
						rx={args.radius}
						pathLength="200"
						strokeDasharray="100 100"
					/>
				</svg>
			</div>
		);
	},
};

export const Once: Story = {
	parameters: { docs: { description: { story: 'Trace a border once to draw attention to a newly created workspace.' } } },
	render: (args) => {
		const customVars: CustomCSSProperties = {
			'--border-beam-offset': args.borderOffset,
			'--border-beam-stroke-width': args.strokeWidth,
			'--border-beam-color': getStrokeColor(args.color),
			'--border-beam-duration': args.duration,
		};

		return (
			<div
				className={cn(
					'group relative whitespace-nowrap',
					'flex items-center justify-center',
					'rounded-sm border border-edge/10 bg-muted/20 dark:bg-muted/10',
					'h-24 w-48',
				)}
				style={customVars}
			>
				<div className="font-sans font-bold">Workspace ready</div>

				<svg className="border-beam-svg pointer-events-none absolute">
					<rect
						className="border-beam-once"
						fill="none"
						stroke="currentColor"
						strokeLinecap="round"
						vectorEffect="non-scaling-stroke"
						rx={args.radius}
						pathLength="100"
						strokeDashoffset={args.strokeOffset}
					/>
				</svg>
			</div>
		);
	},
};

export const Multiple: Story = {
	parameters: { docs: { description: { story: 'Draw attention to a new release with a finite sequence of border traces.' } } },
	render: (args) => {
		const customVars: CustomCSSProperties = {
			'--border-beam-offset': args.borderOffset,
			'--border-beam-stroke-width': args.strokeWidth,
			'--border-beam-color': getStrokeColor(args.color),
			'--border-beam-duration': args.duration,
		};

		return (
			<div
				className={cn(
					'group relative whitespace-nowrap',
					'flex items-center justify-center',
					'rounded-sm border border-edge/10 bg-muted/20 dark:bg-muted/10',
					'h-24 w-48',
				)}
				style={customVars}
			>
				<div className="font-sans font-bold">New release</div>

				<svg className="border-beam-svg pointer-events-none absolute">
					<rect
						className="border-beam-multiple"
						fill="none"
						stroke="currentColor"
						strokeLinecap="round"
						vectorEffect="non-scaling-stroke"
						rx={args.radius}
						pathLength="100"
						strokeDashoffset={args.strokeOffset}
					/>
				</svg>
			</div>
		);
	},
};
