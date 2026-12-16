import { ComponentProps, ReactNode, useState } from 'react';
import { action } from 'storybook/actions';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { guardPlay } from '@/lib/storybook-interactions';

import { Select } from './select';

import type { Meta, StoryObj } from '@storybook/react-vite';

type SelectStoryProperties = {
	initialValue?: string;
	placeholder?: string;
	'aria-label'?: string;
	label?: ReactNode;
	description?: ReactNode;
	disabled?: boolean;
	items?: ComponentProps<typeof Select>['items'];
};

const meta = {
	title: 'Inputs/Select',
	component: Select,
	parameters: {
		docs: {
			description: {
				component:
					'Select offers a choice from a fixed list without text search. Supply items for data-driven options or compose Option, Group, and GroupLabel for custom structure.',
			},
		},
		layout: 'centered',
	},
	tags: ['autodocs'],
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<SelectStoryProperties>;

export const Default: Story = {
	parameters: { docs: { description: { story: 'Choose a fruit from a controlled select.' } } },
	args: {
		initialValue: 'apple',
		placeholder: 'Select a fruit',
		'aria-label': 'Fruit selection',
	},
	render: (args) => {
		const [val, setVal] = useState(args.initialValue ?? '');
		return (
			<div className="w-64">
				<Select
					placeholder={args.placeholder}
					aria-label={args['aria-label']}
					value={val}
					action={(value) => {
						setVal(typeof value === 'string' ? value : '');
						action('select-default-change')(value);
					}}
				>
					<Select.Option value="apple">Apple</Select.Option>
					<Select.Option value="banana">Banana</Select.Option>
					<Select.Option value="blueberry">Blueberry</Select.Option>
					<Select.Option value="strawberry">Strawberry</Select.Option>
				</Select>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const select = canvas.getByRole('combobox', { name: /fruit selection/i });
		await userEvent.click(select);
		const body = within(document.body);
		const list = await body.findByRole('listbox');
		await expect(list).not.toHaveAttribute('data-edge-fade-top');
		await expect(list).not.toHaveAttribute('data-edge-fade-bottom');
		await userEvent.click(await body.findByRole('option', { name: 'Banana' }));
		await expect(select).toHaveTextContent(/banana/i);
	}),
};

export const Disabled: Story = {
	parameters: { docs: { description: { story: 'Display a selected value in an unavailable field.' } } },
	args: {
		initialValue: 'banana',
		disabled: true,
		placeholder: 'Select a fruit',
		'aria-label': 'Disabled fruit selection',
	},
	render: (args) => {
		return (
			<div className="w-64">
				<Select defaultValue={args.initialValue} disabled={args.disabled} placeholder={args.placeholder} aria-label={args['aria-label']}>
					<Select.Option value="apple">Apple</Select.Option>
					<Select.Option value="banana">Banana</Select.Option>
				</Select>
			</div>
		);
	},
};

export const ScrollingOptions: StoryObj<typeof Select> = {
	parameters: { controls: { disable: true }, docs: { description: { story: 'Browse a long option list within a bounded popup.' } } },
	render: () => (
		<div className="w-64">
			<Select
				aria-label="Scrolling options"
				placeholder="Choose an option"
				items={Array.from({ length: 40 }, (_, index) => ({ value: `option-${index}`, label: `Option ${index + 1}` }))}
			/>
		</div>
	),
	play: guardPlay(async ({ canvasElement }) => {
		const trigger = within(canvasElement).getByRole('combobox', { name: 'Scrolling options' });
		await userEvent.click(trigger);
		const list = await within(document.body).findByRole('listbox');
		await waitFor(() => expect(list).toHaveAttribute('data-edge-fade-bottom'));
		await expect(list).not.toHaveAttribute('data-edge-fade-top');
		list.scrollTop = list.scrollHeight / 2;
		await waitFor(() => expect(list).toHaveAttribute('data-edge-fade-top'));
		list.scrollTop = list.scrollHeight;
		await waitFor(() => expect(list).not.toHaveAttribute('data-edge-fade-bottom'));
		await userEvent.click(within(list).getByRole('option', { name: 'Option 40' }));
		await expect(trigger).toHaveTextContent('Option 40');
	}),
};

export const ItemsProp: Story = {
	parameters: { docs: { description: { story: 'Build options from data, including an unavailable option.' } } },
	args: {
		initialValue: 'apple',
		placeholder: 'Select a fruit',
		'aria-label': 'Fruit selection items',
		items: {
			apple: 'Apple',
			banana: 'Banana',
			blueberry: { label: 'Blueberry', disabled: true },
			strawberry: 'Strawberry',
		},
	},
	render: (args) => {
		const [val, setVal] = useState(args.initialValue ?? '');
		return (
			<div className="w-64">
				<Select
					placeholder={args.placeholder}
					aria-label={args['aria-label']}
					items={args.items}
					value={val}
					action={(value) => {
						setVal(typeof value === 'string' ? value : '');
						action('select-items-prop-change')(value);
					}}
				/>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const select = canvas.getByRole('combobox', { name: /fruit selection items/i });
		await userEvent.click(select);
		const body = within(document.body);
		await userEvent.click(await body.findByRole('option', { name: 'Strawberry' }));
		await expect(select).toHaveTextContent(/strawberry/i);
	}),
};

export const Labeled: Story = {
	parameters: { docs: { description: { story: 'Add a visible label and explanation to a choice.' } } },
	args: {
		initialValue: 'apple',
		label: 'Fruit Selection',
		description: 'Choose your favorite fruit from the list.',
		placeholder: 'Select a fruit',
	},
	render: (args) => {
		const [val, setVal] = useState(args.initialValue ?? '');
		return (
			<div className="w-64">
				<Select
					label={args.label}
					description={args.description}
					placeholder={args.placeholder}
					value={val}
					action={(value) => {
						setVal(typeof value === 'string' ? value : '');
						action('select-labeled-change')(value);
					}}
				>
					<Select.Option value="apple">Apple</Select.Option>
					<Select.Option value="banana">Banana</Select.Option>
					<Select.Option value="blueberry">Blueberry</Select.Option>
					<Select.Option value="strawberry">Strawberry</Select.Option>
				</Select>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const select = canvas.getByRole('combobox', { name: /fruit selection/i });
		await userEvent.click(select);
		const body = within(document.body);
		await userEvent.click(await body.findByRole('option', { name: 'Strawberry' }));
		await expect(select).toHaveTextContent(/strawberry/i);
	}),
};

export const Groups: Story = {
	parameters: { docs: { description: { story: 'Separate system and custom theme choices with labeled groups.' } } },
	args: {
		initialValue: 'light',
		placeholder: 'Select a theme',
		'aria-label': 'Theme selection',
	},
	render: (args) => {
		return (
			<div className="w-64">
				<Select defaultValue={args.initialValue} placeholder={args.placeholder} aria-label={args['aria-label']}>
					<Select.Group>
						<Select.GroupLabel>System Theme</Select.GroupLabel>
						<Select.Option value="system">Follow System</Select.Option>
					</Select.Group>
					<Select.Separator />
					<Select.Group>
						<Select.GroupLabel>Custom Themes</Select.GroupLabel>
						<Select.Option value="light">Light Theme</Select.Option>
						<Select.Option value="dark">Dark Theme</Select.Option>
						<Select.Option value="gold">Gold Theme</Select.Option>
					</Select.Group>
				</Select>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const select = canvas.getByRole('combobox', { name: /theme selection/i });
		await userEvent.click(select);
		const body = within(document.body);
		await userEvent.click(await body.findByRole('option', { name: 'Dark Theme' }));
		await expect(select).toHaveTextContent(/dark/i);
	}),
};
