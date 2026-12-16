import { EnvelopeIcon, MagnifyingGlassIcon, XIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import { action } from 'storybook/actions';
import { expect, userEvent, within } from 'storybook/test';

import { NumericSlider } from '@/components/ui/numeric-slider';
import { guardPlay } from '@/lib/storybook-interactions';

import { InputGroup } from './input-group';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Inputs/Input Group',
	component: InputGroup,
	parameters: {
		docs: {
			description: {
				component:
					'InputGroup combines an editable field with icons, text, or actions on one surface. Compose Input, Addon, Suffix, and Button and manage the input value as usual.',
			},
		},
		layout: 'centered',
	},
	tags: ['autodocs'],
	argTypes: {
		size: {
			control: 'select',
			options: ['sm', 'default', 'lg'],
		},
		disabled: {
			control: 'boolean',
		},
		error: {
			control: 'boolean',
		},
	},
} satisfies Meta<typeof InputGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	parameters: { docs: { description: { story: 'Start with an editable username inside a grouped surface.' } } },
	render: (args) => (
		<div className="w-80">
			<InputGroup {...args}>
				<InputGroup.Input placeholder="Enter username..." />
			</InputGroup>
		</div>
	),
};

export const WithLeftIcon: Story = {
	parameters: { docs: { description: { story: 'Add a search icon to identify a log search field.' } } },
	render: (args) => (
		<div className="w-80">
			<InputGroup {...args}>
				<InputGroup.Addon align="start">
					<MagnifyingGlassIcon className="size-4" />
				</InputGroup.Addon>
				<InputGroup.Input placeholder="Search logs..." />
			</InputGroup>
		</div>
	),
};

export const WithSuffix: Story = {
	parameters: { docs: { description: { story: 'Show the fixed domain suffix beside an editable service name.' } } },
	render: (args) => (
		<div className="w-80">
			<InputGroup {...args}>
				<InputGroup.Input placeholder="my-service" />
				<InputGroup.Suffix>.workers.dev</InputGroup.Suffix>
			</InputGroup>
		</div>
	),
};

export const Clearable: Story = {
	parameters: { docs: { description: { story: 'Reveal an inline clear action after typing a value.' } } },
	render: (args) => {
		const [value, setValue] = useState('');
		return (
			<div className="w-80">
				<InputGroup {...args}>
					<InputGroup.Input
						placeholder="Type to show clear button..."
						value={value}
						onChange={(event) => {
							setValue(event.target.value);
							action('input-group-clearable-change')(event.target.value);
						}}
					/>
					{value && (
						<InputGroup.Button
							action={() => {
								setValue('');
								action('input-group-clearable-clear')();
							}}
							aria-label="Clear field"
						>
							<XIcon className="size-3.5" />
						</InputGroup.Button>
					)}
				</InputGroup>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.type(canvas.getByRole('textbox'), 'hello');
		await expect(canvas.getByRole('button', { name: 'Clear field' })).toBeInTheDocument();
		await userEvent.click(canvas.getByRole('button', { name: 'Clear field' }));
	}),
};

export const Numeric: Story = {
	parameters: { docs: { description: { story: 'Keep a numeric input and drag control in sync.' } } },
	render: (args) => {
		const [value, setValue] = useState(50);
		return (
			<div className="w-80">
				<InputGroup {...args}>
					<InputGroup.Input
						type="number"
						placeholder="Volume"
						value={value}
						onChange={(event) => {
							const nextValue = Number(event.target.value);
							setValue(nextValue);
							action('input-group-numeric-input-change')(nextValue);
						}}
					/>
					<InputGroup.Addon align="end">
						<NumericSlider
							value={value}
							onInput={(nextValue) => {
								action('input-group-numeric-slider-change')(nextValue);
								setValue(Math.round(nextValue * 100) / 100);
							}}
						/>
					</InputGroup.Addon>
				</InputGroup>
			</div>
		);
	},
};

export const ComplexComposition: Story = {
	parameters: { docs: { description: { story: 'Combine a leading icon, editable username, and fixed email suffix.' } } },
	render: (args) => {
		return (
			<div className="flex w-96 flex-col gap-4">
				<InputGroup {...args}>
					<InputGroup.Addon align="start">
						<EnvelopeIcon className="size-4" />
					</InputGroup.Addon>
					<InputGroup.Input type="email" placeholder="username" />
					<InputGroup.Suffix>@gmail.com</InputGroup.Suffix>
				</InputGroup>
			</div>
		);
	},
};

export const Disabled: Story = {
	parameters: { docs: { description: { story: 'Disable a field and its grouped contents.' } } },
	args: {
		disabled: true,
	},
	render: (args) => (
		<div className="w-80">
			<InputGroup {...args}>
				<InputGroup.Addon align="start">
					<EnvelopeIcon className="size-4" />
				</InputGroup.Addon>
				<InputGroup.Input placeholder="disabled@neob.dev" />
			</InputGroup>
		</div>
	),
};

export const Error: Story = {
	parameters: { docs: { description: { story: 'Connect an invalid email field to its visible error message.' } } },
	args: {
		error: true,
		'aria-describedby': 'input-group-error-message',
	},
	render: (args) => (
		<div className="w-80">
			<div className="flex flex-col gap-2">
				<label htmlFor="input-group-error" className="text-sm font-bold text-black dark:text-white">
					Email Address
				</label>
				<InputGroup {...args}>
					<InputGroup.Addon align="start">
						<EnvelopeIcon className="size-4" />
					</InputGroup.Addon>
					<InputGroup.Input id="input-group-error" placeholder="invalid-email" defaultValue="invalid-email" aria-label="Email address" />
				</InputGroup>
				<p id="input-group-error-message" className="text-xs font-bold text-red-dark dark:text-red-light">
					Enter a valid email address.
				</p>
			</div>
		</div>
	),
};
