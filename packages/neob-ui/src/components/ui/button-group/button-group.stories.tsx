import { expect, userEvent, waitFor, within } from 'storybook/test';

import { guardPlay } from '@/lib/storybook-interactions';

import { ButtonGroup } from './button-group';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Actions/Button Group',
	component: ButtonGroup,
	parameters: {
		docs: {
			description: {
				component:
					'ButtonGroup presents related choices in one connected control. Give each Button a value and use defaultValue or value/action to manage selection.',
			},
		},
		layout: 'centered',
	},
	tags: ['autodocs'],
} satisfies Meta<typeof ButtonGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	parameters: { controls: { disable: true }, docs: { description: { story: 'Filter a list by status using a single selected option.' } } },
	render: () => (
		<ButtonGroup defaultValue="all">
			<ButtonGroup.Button value="all">All Items</ButtonGroup.Button>
			<ButtonGroup.Button value="pending">Pending</ButtonGroup.Button>
			<ButtonGroup.Button value="completed">Completed</ButtonGroup.Button>
		</ButtonGroup>
	),
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		const group = canvas.getByRole('radiogroup');
		expect(group).toBeInTheDocument();

		const optAll = canvas.getByRole('radio', { name: /All Items/i });
		const optPending = canvas.getByRole('radio', { name: /Pending/i });
		const optCompleted = canvas.getByRole('radio', { name: /Completed/i });

		await expect(optAll).toHaveAttribute('aria-checked', 'true');
		await expect(optPending).toHaveAttribute('aria-checked', 'false');
		expect(optAll.getBoundingClientRect().top).toBeGreaterThan(optPending.getBoundingClientRect().top);

		await userEvent.click(optPending);
		await expect(optAll).toHaveAttribute('aria-checked', 'false');
		await expect(optPending).toHaveAttribute('aria-checked', 'true');
		await waitFor(() => expect(optPending.getBoundingClientRect().top).toBeGreaterThan(optAll.getBoundingClientRect().top));

		await userEvent.click(optCompleted);
		await expect(optPending).toHaveAttribute('aria-checked', 'false');
		await expect(optCompleted).toHaveAttribute('aria-checked', 'true');
		await waitFor(() => expect(optCompleted.getBoundingClientRect().top).toBeGreaterThan(optPending.getBoundingClientRect().top));
	}),
};

export const Sizes: Story = {
	parameters: { controls: { disable: true }, docs: { description: { story: 'Compare compact, standard, and large connected controls.' } } },
	render: () => (
		<div className="flex flex-col gap-6">
			<ButtonGroup defaultValue="first" size="sm">
				<ButtonGroup.Button value="first">First</ButtonGroup.Button>
				<ButtonGroup.Button value="second">Second</ButtonGroup.Button>
				<ButtonGroup.Button value="third">Third</ButtonGroup.Button>
				<ButtonGroup.Button value="fourth">Fourth</ButtonGroup.Button>
			</ButtonGroup>

			<ButtonGroup defaultValue="play" size="default">
				<ButtonGroup.Button value="play">Play</ButtonGroup.Button>
				<ButtonGroup.Button value="pause">Pause</ButtonGroup.Button>
				<ButtonGroup.Button value="stop">Stop</ButtonGroup.Button>
			</ButtonGroup>

			<ButtonGroup defaultValue="yes" size="lg">
				<ButtonGroup.Button value="yes">Yes</ButtonGroup.Button>
				<ButtonGroup.Button value="no">No</ButtonGroup.Button>
				<ButtonGroup.Button value="maybe">Maybe</ButtonGroup.Button>
			</ButtonGroup>
		</div>
	),
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		const optNo = canvas.getByRole('radio', { name: /^No$/i });
		const optYes = canvas.getByRole('radio', { name: /^Yes$/i });

		await expect(optYes).toHaveAttribute('aria-checked', 'true');
		await userEvent.click(optNo);
		await expect(optNo).toHaveAttribute('aria-checked', 'true');
		await expect(optYes).toHaveAttribute('aria-checked', 'false');
	}),
};
