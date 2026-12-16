import { useRef } from 'react';

import { useScrollPercentage } from './scroll-percentage';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	tags: ['autodocs'],
	title: 'Experiments/Scroll Percentage',
	parameters: {
		docs: {
			description: {
				component:
					'useScrollPercentage reports progress through a scrollable element. Pass an axis and a ref to the viewport to drive a progress display.',
			},
		},
		layout: 'centered',
	},
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	parameters: { controls: { disable: true }, docs: { description: { story: 'Scroll a bounded panel to update a percentage indicator.' } } },
	render: () => {
		const containerRef = useRef<HTMLDivElement>(null);
		const percentage = useScrollPercentage('y', containerRef);

		return (
			<div className="flex flex-col items-center gap-4 p-6">
				<div className="w-full text-center">
					<span className="rounded-md border-2 border-edge bg-yellow px-4 py-2 font-mono text-lg font-black text-black shadow-cel-sm">
						Scroll percentage: {percentage.toFixed(0)}%
					</span>
				</div>
				<div className="h-96 w-64 overflow-hidden rounded-xl border-4 border-edge bg-card shadow-cel-lg select-none dark:bg-zinc">
					<div ref={containerRef} className="relative size-full overflow-y-auto">
						<div className="h-[200%] w-full bg-linear-to-b from-cyan via-gold to-purple opacity-90" />
						<div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-between p-4">
							<span className="rounded-sm border-2 border-edge bg-card px-2 py-1 font-sans text-sm font-black text-card-foreground dark:bg-zinc dark:text-white">
								Scroll Down ↓
							</span>
						</div>
					</div>
				</div>
			</div>
		);
	},
};
