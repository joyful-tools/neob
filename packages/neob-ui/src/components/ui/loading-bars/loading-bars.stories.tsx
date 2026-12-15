import { expect, within } from 'storybook/test';

import { guardPlay } from '@/lib/storybook-interactions';

import { LoadingBars } from './loading-bars';

import type { Meta, StoryObj } from '@storybook/react-vite';

/**
 * LoadingBars is an animated loader showing jumping/pulsing bars.
 *
 * ### Usage
 * ```tsx
 * import { LoadingBars } from '@joyful-tools/neob';
 *
 * <LoadingBars />
 * ```
 */
const meta = {
	title: 'Feedback/LoadingBars',
	component: LoadingBars,
	tags: ['autodocs'],
	parameters: {
		layout: 'centered',
	},
} satisfies Meta<typeof LoadingBars>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: guardPlay(async ({ canvasElement, step }) => {
		await step('Keep the finish at the same size and anchored at the bottom', () => {
			const bar = within(canvasElement).getByRole('status').firstElementChild;
			if (!(bar instanceof HTMLElement)) throw new Error('Loading bar is missing');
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

export const GoldLoader: Story = {
	args: {
		colorClassName: 'bg-gold',
	},
};

export const BlueLoader: Story = {
	args: {
		colorClassName: 'bg-blue',
	},
};
