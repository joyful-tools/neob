import { action } from 'storybook/actions';
import { expect, userEvent, within } from 'storybook/test';

import { guardPlay } from '@/lib/storybook-interactions';

import { Slider } from './slider';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Inputs/Slider',
	component: Slider,
	parameters: {
		docs: {
			description: {
				component:
					'Slider selects a number or range with pointer and keyboard input. Use ticks for stepped values, an array for a range, and thumbLabels to name each range endpoint.',
			},
		},
		layout: 'centered',
	},
	tags: ['autodocs'],
	argTypes: {
		mode: {
			control: 'inline-radio',
			options: ['continuous', 'ticks'],
		},
		orientation: {
			control: 'inline-radio',
			options: ['horizontal', 'vertical'],
		},
	},
} satisfies Meta<typeof Slider>;

export default meta;
type Story = StoryObj<typeof meta>;

function expectAnchoredRange(slider: HTMLElement, vertical: boolean, rtl = false) {
	const indicator = slider.closest('[data-index]')?.parentElement?.firstElementChild;
	const track = indicator?.parentElement;
	if (!indicator || !track) throw new Error('Slider track or indicator is missing');
	const finish = getComputedStyle(indicator);
	const trackBounds = track.getBoundingClientRect();
	const fillBounds = indicator.getBoundingClientRect();
	expect(finish.backgroundSize).toBe(`${track.clientWidth}px ${track.clientHeight}px, auto`);
	if (vertical) expect(Number.parseFloat(finish.backgroundPositionY)).toBeCloseTo(trackBounds.top - fillBounds.top, 1);
	else expect(Number.parseFloat(finish.backgroundPositionX)).toBeCloseTo(trackBounds.left - fillBounds.left, 1);
	if (rtl) expect(getComputedStyle(track).direction).toBe('rtl');
}

export const Continuous: Story = {
	parameters: { docs: { description: { story: 'Adjust a continuous volume value.' } } },
	args: {
		label: 'Volume',
		'aria-label': 'Volume',
		defaultValue: 35,
		className: 'w-80',
		onInput: action('slider-value-change'),
	},
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const slider = canvas.getByRole('slider', { name: 'Volume' });
		await expect(slider).toHaveValue('35');
		await userEvent.click(slider);
		await userEvent.keyboard('{ArrowRight}');
		await expect(slider).toHaveValue('36');
	}),
};

export const Ticks: Story = {
	parameters: { docs: { description: { story: 'Choose opacity in fixed increments with larger keyboard steps.' } } },
	args: {
		mode: 'ticks',
		label: 'Opacity',
		'aria-label': 'Opacity',
		defaultValue: 40,
		min: 0,
		max: 100,
		step: 10,
		largeStep: 20,
		className: 'w-80',
	},
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const slider = canvas.getByRole('slider', { name: 'Opacity' });
		await userEvent.click(slider);
		await userEvent.keyboard('{ArrowRight}');
		await expect(slider).toHaveValue('50');
	}),
};

export const Range: Story = {
	parameters: { docs: { description: { story: 'Compare horizontal and vertical two-thumb price ranges.' } } },
	args: {
		mode: 'ticks',
		label: 'Price range',
		defaultValue: [20, 80],
		thumbLabels: ['Minimum price', 'Maximum price'],
		min: 0,
		max: 100,
		step: 10,
		className: 'w-80',
	},
	render: (args) => (
		<div className="flex items-center gap-6">
			<Slider {...args} />
			<Slider {...args} orientation="vertical" thumbAlignment="edge" thumbLabels={['Minimum vertical price', 'Maximum vertical price']} />
		</div>
	),
	play: guardPlay(async ({ canvasElement, step }) => {
		const canvas = within(canvasElement);
		const minimum = canvas.getByRole('slider', { name: 'Minimum price' });
		await expect(minimum).toHaveValue('20');
		await expect(canvas.getByRole('slider', { name: 'Maximum price' })).toHaveValue('80');
		await step('Anchor both ends of the finish when the range moves', async () => {
			const vertical = canvas.getByRole('slider', { name: 'Minimum vertical price' });
			expectAnchoredRange(minimum, false);
			expectAnchoredRange(vertical, true);
			await userEvent.click(minimum);
			await userEvent.keyboard('{ArrowRight}');
			await expect(minimum).toHaveValue('30');
			expectAnchoredRange(minimum, false);
			const initialDirection = canvasElement.dir;
			try {
				canvasElement.dir = 'rtl';
				expectAnchoredRange(minimum, false, true);
			} finally {
				canvasElement.dir = initialDirection;
			}
			await userEvent.click(vertical);
			await userEvent.keyboard('{ArrowUp}');
			await expect(vertical).toHaveValue('30');
			expectAnchoredRange(vertical, true);
		});
	}),
};

export const Disabled: Story = {
	parameters: { docs: { description: { story: 'Show a locked numeric setting.' } } },
	args: {
		label: 'Locked setting',
		'aria-label': 'Locked setting',
		defaultValue: 60,
		disabled: true,
		className: 'w-80',
	},
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole('slider', { name: 'Locked setting' })).toBeDisabled();
	}),
};
