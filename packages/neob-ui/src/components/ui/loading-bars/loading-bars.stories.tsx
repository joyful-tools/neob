import { expect, within } from 'storybook/test';

import { guardPlay } from '@/lib/storybook-interactions';

import { LoadingBars } from './loading-bars';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Feedback/Loading Bars',
	component: LoadingBars,
	tags: ['autodocs'],
	parameters: {
		docs: {
			description: {
				component:
					'LoadingBars communicates that work is in progress with an animated status indicator. Use colorClassName to match its surrounding context.',
			},
		},
		layout: 'centered',
	},
} satisfies Meta<typeof LoadingBars>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	parameters: { docs: { description: { story: 'Show the standard loading indicator.' } } },
	play: guardPlay(async ({ canvasElement, step }) => {
		await step('Keep the finish at the same size and anchored at the bottom', () => {
			const bar = within(canvasElement).getByRole('status').firstElementChild;
			if (!(bar instanceof HTMLElement)) throw new TypeError('Loading bar is missing');
			const height = bar.style.height;
			try {
				for (const nextHeight of ['12px', '24px']) {
					bar.style.height = nextHeight;
					const style = getComputedStyle(bar);
					expect(style.height).toBe(nextHeight);
					expect(style.backgroundSize).toBe('100% 24px, auto');
					expect(style.backgroundPositionY).toBe('100%');
				}
			} finally {
				bar.style.height = height;
			}
		});
	}),
};

export const Colors: Story = {
	parameters: { controls: { disable: true }, docs: { description: { story: 'Compare two palette colors for loading feedback.' } } },
	render: () => (
		<div className="flex items-center gap-8">
			<LoadingBars colorClassName="bg-gold" />
			<LoadingBars colorClassName="bg-blue" />
		</div>
	),
};
