import { expect, within } from 'storybook/test';

import { guardPlay } from '@/lib/storybook-interactions';

import { Marquee } from './marquee';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Data Display/Marquee',
	component: Marquee,
	parameters: {
		docs: {
			description: {
				component:
					'Marquee repeats content in a continuous scrolling track. Set duration and direction, use pauseOnHover for inspection, and turn edgeFade off when the surrounding layout should own clipping.',
			},
		},
		layout: 'centered',
	},
	tags: ['autodocs'],
} satisfies Meta<typeof Marquee>;

export default meta;
type Story = StoryObj<typeof meta>;

const Item = ({ text }: { text: string }) => (
	<div className="flex h-16 w-32 shrink-0 items-center justify-center rounded-xl border-2 border-edge bg-cyan font-sans font-bold text-black">
		{text}
	</div>
);
Item.displayName = 'Item';

export const Horizontal: Story = {
	parameters: { controls: { disable: true }, docs: { description: { story: 'Scroll a horizontal strip of labels continuously.' } } },
	render: () => (
		<div className="w-125 overflow-hidden rounded-2xl border border-edge/10 bg-muted/10 p-4">
			<Marquee duration="10s">
				<Item text="BOLD" />
				<Item text="STARK" />
				<Item text="REACT 19" />
				<Item text="BASE UI" />
				<Item text="MOTION" />
			</Marquee>
		</div>
	),
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		const items = canvas.getAllByText('BOLD');
		await expect(items.length).toBeGreaterThan(1);

		const animator = items[0].parentElement;
		await expect(animator).toHaveClass('animate-marquee');
		await expect(animator).not.toHaveClass('animate-marquee-vertical');
		const viewport = animator?.parentElement;
		await expect(viewport).toHaveAttribute('data-edge-fade-left');
		await expect(viewport).toHaveAttribute('data-edge-fade-right');
		if (!viewport) throw new Error('Marquee viewport not found');
		await expect(getComputedStyle(viewport).maskImage).toContain('to right');
	}),
};

export const Vertical: Story = {
	parameters: { controls: { disable: true }, docs: { description: { story: 'Use a vertical ticker in a bounded panel.' } } },
	render: () => (
		<div className="flex h-75 items-center justify-center overflow-hidden rounded-2xl border border-edge/10 bg-muted/10 p-4">
			<Marquee vertical duration="12s">
				<Item text="VERTICAL" />
				<Item text="SCROLL" />
				<Item text="EFFECT" />
			</Marquee>
		</div>
	),
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		const items = canvas.getAllByText('VERTICAL');
		await expect(items.length).toBeGreaterThan(1);

		const animator = items[0].parentElement;
		await expect(animator).toHaveClass('animate-marquee-vertical');
		await expect(animator?.parentElement).toHaveAttribute('data-edge-fade-top');
		await expect(animator?.parentElement).toHaveAttribute('data-edge-fade-bottom');
	}),
};

export const PauseOnHover: Story = {
	parameters: { controls: { disable: true }, docs: { description: { story: 'Let readers pause the track while inspecting an item.' } } },
	render: () => (
		<div className="w-125 overflow-hidden rounded-2xl border border-edge/10 bg-muted/10 p-4">
			<Marquee pauseOnHover duration="8s">
				<Item text="PAUSE" />
				<Item text="ON" />
				<Item text="HOVER" />
			</Marquee>
		</div>
	),
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		const items = canvas.getAllByText('PAUSE');
		const animator = items[0].parentElement;

		await expect(animator).toHaveClass('group-hover:[animation-play-state:paused]');
	}),
};

export const WithoutEdgeFade: Story = {
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Use a track with sharp edges when fading is not appropriate.' } },
	},
	render: () => (
		<div className="w-125">
			<Marquee edgeFade={false}>
				<Item text="SHARP EDGES" />
			</Marquee>
		</div>
	),
	play: guardPlay(async ({ canvasElement }) => {
		const viewport = canvasElement.querySelector('.group');
		if (!viewport) throw new Error('Marquee viewport not found');
		await expect(getComputedStyle(viewport).maskImage).toBe('none');
		await expect(viewport).not.toHaveAttribute('data-edge-fade-left');
	}),
};
