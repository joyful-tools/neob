import { DirectionProvider } from '@base-ui/react/direction-provider';
import { action } from 'storybook/actions';
import { expect, userEvent, waitFor, within } from 'storybook/test';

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

const priceTicks = [10, 30, 60, 90];

function expectTickAtThumb(slider: HTMLElement, value: number, vertical = false) {
	const thumb = slider.closest('[data-index]');
	const ticks = [...(thumb?.parentElement?.querySelectorAll<HTMLElement>('span[style]') ?? [])].filter(
		(element) => element.childElementCount === 0,
	);
	const tick = ticks[priceTicks.indexOf(value)];
	if (!thumb || !tick) throw new Error(`Slider thumb or tick for ${value} is missing`);
	const thumbBounds = thumb.getBoundingClientRect();
	const tickBounds = tick.getBoundingClientRect();
	if (vertical) expect(tickBounds.top + tickBounds.height / 2).toBeCloseTo(thumbBounds.top + thumbBounds.height / 2, 1);
	else expect(tickBounds.left + tickBounds.width / 2).toBeCloseTo(thumbBounds.left + thumbBounds.width / 2, 1);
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
	parameters: {
		docs: {
			description: {
				story:
					'Compare horizontal, vertical, and right-to-left price filters with reference ticks. Edge-aligned thumbs stay inside the track.',
			},
		},
	},
	args: {
		mode: 'ticks',
		label: 'Price range',
		defaultValue: [20, 80],
		thumbLabels: ['Minimum price', 'Maximum price'],
		min: 0,
		max: 100,
		step: 10,
		tickValues: priceTicks,
		className: 'w-80',
	},
	render: (args) => (
		<div className="flex max-w-3xl flex-wrap items-center gap-6">
			<Slider {...args} />
			<Slider {...args} orientation="vertical" thumbAlignment="edge" thumbLabels={['Minimum vertical price', 'Maximum vertical price']} />
			<DirectionProvider direction="rtl">
				<div dir="rtl">
					<Slider {...args} label="Price range (RTL)" thumbAlignment="edge" thumbLabels={['Minimum RTL price', 'Maximum RTL price']} />
				</div>
			</DirectionProvider>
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
			expectTickAtThumb(minimum, 30);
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
		await step('Keep reference ticks aligned with edge-aligned and RTL thumbs', async () => {
			const vertical = canvas.getByRole('slider', { name: 'Minimum vertical price' });
			await waitFor(() => expectTickAtThumb(vertical, 30, true));
			const rtl = canvas.getByRole('slider', { name: 'Minimum RTL price' });
			await userEvent.click(rtl);
			await userEvent.keyboard('{ArrowLeft}');
			await expect(rtl).toHaveValue('30');
			expectTickAtThumb(rtl, 30);
			expectAnchoredRange(rtl, false, true);
			const thumb = rtl.closest('[data-index]');
			const control = thumb?.parentElement?.parentElement;
			if (!(thumb instanceof HTMLElement) || !control) throw new Error('Slider thumb or control is missing');
			const initialThumbStyle = thumb.style.cssText;
			const initialControlWidth = control.style.width;
			try {
				thumb.style.width = '32px';
				control.style.width = '280px';
				await waitFor(() => expectTickAtThumb(rtl, 30));
				expectAnchoredRange(rtl, false, true);
			} finally {
				thumb.style.cssText = initialThumbStyle;
				control.style.width = initialControlWidth;
			}
			await waitFor(() => expectTickAtThumb(rtl, 30));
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
