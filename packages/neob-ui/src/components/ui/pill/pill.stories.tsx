import { createRef } from 'react';
import { expect, within } from 'storybook/test';

import { guardPlay } from '@/lib/storybook-interactions';

import { Pill, type PillProperties } from './pill';

import type { Meta, StoryObj } from '@storybook/react-vite';

type PillCollectionStoryProperties = {
	items: Array<{
		label: string;
		color?: PillProperties['color'];
		size?: 'xs' | 'sm' | 'md' | 'lg';
	}>;
};

const meta = {
	title: 'Data Display/Pill',
	component: Pill,
	tags: ['autodocs'],
	parameters: {
		docs: {
			description: {
				component:
					'Pill labels a status, category, or short piece of metadata. Choose color, size, and rounded to suit its context; use className for additional presentation.',
			},
		},
		layout: 'centered',
	},
	argTypes: {
		color: {
			control: 'select',
			options: ['default', 'cyan', 'gold', 'red', 'green', 'blue', 'purple', 'pink', 'yellow', 'zinc', 'white'],
		},
		size: {
			control: 'select',
			options: ['xs', 'sm', 'md', 'lg'],
		},
		rounded: {
			control: 'select',
			options: ['full', 'md', 'sm'],
		},
	},
} satisfies Meta<typeof Pill>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	parameters: { docs: { description: { story: 'Show a compact metadata label.' } } },
	args: {
		children: 'Default',
		size: 'sm',
		rounded: 'full',
	},
};

export const AllColors: StoryObj<PillCollectionStoryProperties> = {
	parameters: { docs: { description: { story: 'Compare palette choices for status and category labels.' } } },
	args: {
		items: [
			{ label: 'Default', color: 'default' },
			{ label: 'Cyan', color: 'cyan' },
			{ label: 'Gold', color: 'gold' },
			{ label: 'Red', color: 'red' },
			{ label: 'Green', color: 'green' },
			{ label: 'Blue', color: 'blue' },
			{ label: 'Purple', color: 'purple' },
			{ label: 'Pink', color: 'pink' },
			{ label: 'Yellow', color: 'yellow' },
			{ label: 'Zinc', color: 'zinc' },
			{ label: 'White', color: 'white' },
		],
	},
	render: (args) => (
		<div className="flex flex-wrap gap-2">
			{args.items.map((item) => (
				<Pill key={item.label} color={item.color}>
					{item.label}
				</Pill>
			))}
		</div>
	),
};

const customPillRef = createRef<HTMLSpanElement>();

export const CustomAppearance: Story = {
	parameters: { docs: { description: { story: 'Add uppercase text and a solid shadow to an early-access label.' } } },
	args: {
		children: 'Early access',
		size: 'lg',
		rounded: 'full',
	},
	render: (args) => {
		return (
			<Pill {...args} ref={customPillRef} className="uppercase shadow-cel-sm" data-testid="pill-ref-target" title="Early access program" />
		);
	},
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const pill = canvas.getByTestId('pill-ref-target');

		await expect(customPillRef.current).toBe(pill);
		await expect(pill.tagName).toBe('SPAN');
		await expect(pill).toHaveAttribute('title', 'Early access program');
		await expect(pill).toHaveClass('uppercase');
		await expect(pill).toHaveClass('shadow-cel-sm');
		await expect(pill).toHaveTextContent('Early access');
	}),
};

export const Sizes: StoryObj<PillCollectionStoryProperties> = {
	parameters: { docs: { description: { story: 'Compare label sizes side by side.' } } },
	args: {
		items: [
			{ label: 'Extra Small', size: 'xs' },
			{ label: 'Small', size: 'sm' },
			{ label: 'Medium', size: 'md' },
			{ label: 'Large', size: 'lg' },
		],
	},
	render: (args) => (
		<div className="flex items-center gap-2">
			{args.items.map((item) => (
				<Pill key={item.label} size={item.size}>
					{item.label}
				</Pill>
			))}
		</div>
	),
};
