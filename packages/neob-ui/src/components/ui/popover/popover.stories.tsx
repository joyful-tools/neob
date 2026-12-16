import { expect, userEvent, waitFor, within } from 'storybook/test';

import { Button } from '@/components/ui/button';
import { guardPlay } from '@/lib/storybook-interactions';

import { Popover } from './popover';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Overlays/Popover',
	component: Popover,
	parameters: {
		docs: {
			story: { inline: false, height: '480px' },
			description: {
				component:
					'Popover attaches supporting content or a small task to a trigger. Compose Trigger, Content, Title, Description, and Close; use render to keep your button behavior.',
			},
		},
		layout: 'centered',
	},
	tags: ['autodocs'],
} satisfies Meta<typeof Popover>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Open and dismiss a small panel without leaving the current page.' } },
	},
	render: () => (
		<Popover>
			<Popover.Trigger render={<Button>Open Popover</Button>} />
			<Popover.Content>
				<Popover.Title className="font-bold">A little more room</Popover.Title>
				<Popover.Description className="mt-2 text-sm text-muted-foreground">
					The panel grows from its trigger and settles gently into place.
				</Popover.Description>
				<Popover.Close render={<Button className="mt-4">Close</Button>} />
			</Popover.Content>
		</Popover>
	),
	play: guardPlay(async ({ canvasElement }) => {
		const trigger = within(canvasElement).getByRole('button', { name: 'Open Popover' });
		const body = within(document.body);
		await userEvent.click(trigger);
		const panel = await body.findByRole('dialog');
		await expect(panel).toHaveTextContent('A little more room');
		await userEvent.click(within(panel).getByRole('button', { name: 'Close' }));
		await waitFor(() => expect(panel).not.toBeInTheDocument());
		await expect(trigger).toHaveFocus();
	}),
};

const sides = ['top', 'right', 'bottom', 'left'] satisfies NonNullable<Parameters<typeof Popover.Content>[0]['side']>[];

export const Directions: Story = {
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Compare preferred placements; the panel adjusts to available space.' } },
	},
	render: () => (
		<div className="fixed inset-0 flex flex-wrap items-center justify-center gap-6 p-24">
			{sides.map((side) => (
				<Popover key={side}>
					<Popover.Trigger render={<Button className="capitalize">{side}</Button>} />
					<Popover.Content side={side} className="w-48">
						<Popover.Title className="font-bold capitalize">{side} popover</Popover.Title>
						<Popover.Description className="mt-2 text-sm text-muted-foreground">Motion follows the panel’s placement.</Popover.Description>
					</Popover.Content>
				</Popover>
			))}
		</div>
	),
	play: guardPlay(async ({ canvasElement }) => {
		for (const side of sides) {
			await userEvent.click(within(canvasElement).getByRole('button', { name: side }));
			const panel = await within(document.body).findByRole('dialog');
			await waitFor(() => expect(panel).toHaveAttribute('data-side', side));
			await userEvent.keyboard('{Escape}');
			await waitFor(() => expect(panel).not.toBeInTheDocument());
		}
	}),
};
