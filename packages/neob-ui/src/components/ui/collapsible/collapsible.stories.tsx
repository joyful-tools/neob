import { useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { Button } from '@/components/ui/button';
import { guardPlay } from '@/lib/storybook-interactions';

import { Collapsible } from './collapsible';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Data Display/Collapsible',
	component: Collapsible,
	parameters: { layout: 'centered' },
	args: {
		open: true,
		children: (
			<p className="rounded-lg border-2 border-edge bg-card p-4 text-card-foreground">These details stay visible while the panel closes.</p>
		),
	},
	render: (args) => {
		const [open, setOpen] = useState(args.open);

		return (
			<div className="w-80 space-y-3">
				<Button aria-expanded={open} action={() => setOpen(!open)}>
					Toggle details
				</Button>
				<Collapsible open={open}>{args.children}</Collapsible>
			</div>
		);
	},
} satisfies Meta<typeof Collapsible>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const trigger = canvas.getByRole('button', { name: 'Toggle details' });
		const content = canvas.getByText('These details stay visible while the panel closes.');
		const root = content.parentElement?.parentElement;
		if (!root) throw new Error('Expected the collapsible root.');

		await userEvent.click(trigger);
		await expect(trigger).toHaveAttribute('aria-expanded', 'false');
		expect(root).toHaveAttribute('inert');
		await waitFor(() => expect(content).not.toBeInTheDocument());

		await userEvent.click(trigger);
		await expect(await canvas.findByText('These details stay visible while the panel closes.')).toBeVisible();
		expect(root).not.toHaveAttribute('inert');
	}),
};

export const InterruptedClose: Story = {
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const trigger = canvas.getByRole('button', { name: 'Toggle details' });
		await userEvent.click(trigger);
		await userEvent.click(trigger);
		const content = await canvas.findByText('These details stay visible while the panel closes.');
		const panel = content.parentElement;
		if (!panel) throw new Error('Expected the collapsible panel.');

		await waitFor(() => {
			expect(trigger).toHaveAttribute('aria-expanded', 'true');
			expect(content).toBeVisible();
			expect(getComputedStyle(panel).opacity).toBe('1');
		});
	}),
};
