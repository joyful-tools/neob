import { useState, useEffect } from 'react';
import { expect, within } from 'storybook/test';

import { guardPlay } from '@/lib/storybook-interactions';

import { Meter } from './meter';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Feedback/Meter',
	component: Meter,
	parameters: {
		docs: {
			description: {
				component:
					'Meter shows a value within a known range. Provide an accessible name and set max when the value uses units other than a percentage.',
			},
		},
		layout: 'centered',
	},
	tags: ['autodocs'],
} satisfies Meta<typeof Meter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	parameters: { docs: { description: { story: 'Display a named percentage value.' } } },
	args: {
		value: 65,
		className: 'w-80',
		'aria-label': 'Default Meter',
	},
	play: guardPlay(async ({ canvasElement, step }) => {
		const meter = within(canvasElement).getByRole('meter');
		const track = meter.firstElementChild;
		const fill = track?.firstElementChild;
		if (!(track instanceof HTMLElement) || !(fill instanceof HTMLElement)) throw new TypeError('Meter track or fill is missing');
		await step('Fit the fill inside the track in both directions', () => {
			const initialDirection = meter.dir;
			try {
				for (const direction of ['ltr', 'rtl']) {
					meter.dir = direction;
					const marker = getComputedStyle(fill, '::after');
					expect(fill.clientHeight).toBe(track.clientHeight);
					expect(marker.insetInlineEnd).toBe('0px');
					expect(marker.height).toBe(`${track.clientHeight}px`);
				}
			} finally {
				meter.dir = initialDirection;
			}
		});
		await step('Keep the finish sized to the track at different fill widths', () => {
			const initialStyles = fill.style.cssText;
			const finishSize = `${track.clientWidth}px ${track.clientHeight}px, auto`;
			try {
				fill.style.transition = 'none';
				for (const width of ['20%', '80%']) {
					fill.style.width = width;
					expect(fill.getBoundingClientRect().width).toBeCloseTo((Number.parseFloat(width) / 100) * track.clientWidth, 1);
					expect(getComputedStyle(fill).backgroundSize).toBe(finishSize);
				}
			} finally {
				fill.style.cssText = initialStyles;
			}
		});
	}),
};

export const StorageUsage: Story = {
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Compare empty, low, and full storage use on a shared scale.' } },
	},
	render: () => (
		<div className="grid w-80 gap-4">
			{[0, 4, 1024].map((used) => (
				<div key={used} className="grid gap-1">
					<span id={`usage-${used}`} className="text-sm font-bold">
						{used} of 1024 MB used
					</span>
					<Meter value={used} max={1024} aria-labelledby={`usage-${used}`} />
				</div>
			))}
		</div>
	),
	play: guardPlay(async ({ canvasElement, step }) => {
		const canvas = within(canvasElement);
		await step('Keep fractional fills proportional and omit the marker at either limit', () => {
			for (const used of [0, 4, 1024]) {
				const meter = canvas.getByRole('meter', { name: `${used} of 1024 MB used` });
				const track = meter.firstElementChild;
				const fill = track?.firstElementChild;
				if (!track || !fill) throw new Error('Meter track or fill is missing');
				const width = fill.getBoundingClientRect().width;
				expect(width).toBeCloseTo((track.clientWidth * used) / 1024, 1);
				const marker = getComputedStyle(fill, '::after');
				if (used === 4) expect(Number.parseFloat(marker.width)).toBeCloseTo(width / 2, 1);
				else expect(marker.content).toBe('none');
			}
		});
	}),
};

export const Animated: Story = {
	parameters: { docs: { description: { story: 'Update an upload indicator as a simulated upload progresses.' } } },
	args: {
		'aria-label': 'Asset upload progress',
	},
	render: (args) => {
		const [value, setValue] = useState(20);

		useEffect(() => {
			const interval = setInterval(() => {
				setValue((prev) => (prev >= 100 ? 0 : Math.min(prev + 15, 100)));
			}, 1000);
			return () => clearInterval(interval);
		}, []);

		return (
			<div className="flex w-96 flex-col items-center gap-4 rounded-xl border border-edge bg-card p-4 text-card-foreground shadow-cel-sm">
				<div className="font-display text-sm font-bold">Uploading Assets...</div>
				<Meter {...args} value={value} />
				<div className="text-xs font-bold text-muted-foreground">{value}% Complete</div>
			</div>
		);
	},
};
