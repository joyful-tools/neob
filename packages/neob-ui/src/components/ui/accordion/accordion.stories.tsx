import { expect, userEvent, waitFor, within } from 'storybook/test';

import { guardPlay } from '@/lib/storybook-interactions';

import { Accordion } from './accordion';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Data Display/Accordion',
	component: Accordion,
	parameters: {
		docs: {
			description: {
				component:
					'Accordion groups related sections behind expandable headings. Compose Item, Trigger, and Content; use multiple when readers need several sections open at once.',
			},
		},
		layout: 'centered',
	},
	tags: ['autodocs'],
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SingleMode: Story = {
	parameters: { controls: { disable: true }, docs: { description: { story: 'Keep one answer open at a time in a compact FAQ.' } } },
	render: () => (
		<div className="w-100 rounded-2xl border-2 border-edge bg-muted/20 p-4">
			<Accordion defaultValue={['item-1']}>
				<Accordion.Item value="item-1">
					<Accordion.Trigger>Can I customize the theme?</Accordion.Trigger>
					<Accordion.Content>Set the accent token for your brand, or scope a theme to part of your interface.</Accordion.Content>
				</Accordion.Item>
				<Accordion.Item value="item-2">
					<Accordion.Trigger>Which React version is required?</Accordion.Trigger>
					<Accordion.Content>
						Use React 19. Components accept refs as props, including the trigger and content elements in this example.
					</Accordion.Content>
				</Accordion.Item>
				<Accordion.Item value="item-3">
					<Accordion.Trigger>Can I use keyboard navigation?</Accordion.Trigger>
					<Accordion.Content>
						Focus a heading and use the arrow keys to move between sections. Press Enter or Space to expand the focused section.
					</Accordion.Content>
				</Accordion.Item>
			</Accordion>
		</div>
	),
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		const trigger1 = canvas.getByRole('button', { name: 'Can I customize the theme?' });
		const trigger2 = canvas.getByRole('button', { name: 'Which React version is required?' });
		const trigger3 = canvas.getByRole('button', { name: 'Can I use keyboard navigation?' });

		await expect(trigger1).toHaveAttribute('aria-expanded', 'true');
		await expect(trigger2).toHaveAttribute('aria-expanded', 'false');
		await expect(trigger3).toHaveAttribute('aria-expanded', 'false');

		await userEvent.click(trigger2);
		await waitFor(() => {
			expect(trigger1).toHaveAttribute('aria-expanded', 'false');
			expect(trigger2).toHaveAttribute('aria-expanded', 'true');
		});

		await userEvent.click(trigger2);
		await waitFor(() => expect(trigger2).toHaveAttribute('aria-expanded', 'false'));
	}),
};

export const MultipleMode: Story = {
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Let reviewers compare deployment settings across several open sections.' } },
	},
	render: () => (
		<div className="w-100 rounded-2xl border-2 border-edge bg-muted/20 p-4">
			<Accordion multiple defaultValue={['item-1', 'item-3']}>
				<Accordion.Item value="item-1">
					<Accordion.Trigger>Deployment</Accordion.Trigger>
					<Accordion.Content>The production build deploys from the main branch after checks pass.</Accordion.Content>
				</Accordion.Item>
				<Accordion.Item value="item-2">
					<Accordion.Trigger>Environment variables</Accordion.Trigger>
					<Accordion.Content>Preview builds use a separate set of variables from production.</Accordion.Content>
				</Accordion.Item>
				<Accordion.Item value="item-3">
					<Accordion.Trigger>Access</Accordion.Trigger>
					<Accordion.Content>Maintainers can deploy; reviewers can inspect previews and leave feedback.</Accordion.Content>
				</Accordion.Item>
			</Accordion>
		</div>
	),
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		const trigger1 = canvas.getByRole('button', { name: 'Deployment' });
		const trigger2 = canvas.getByRole('button', { name: 'Environment variables' });
		const trigger3 = canvas.getByRole('button', { name: 'Access' });

		await expect(trigger1).toHaveAttribute('aria-expanded', 'true');
		await expect(trigger2).toHaveAttribute('aria-expanded', 'false');
		await expect(trigger3).toHaveAttribute('aria-expanded', 'true');

		await userEvent.click(trigger2);
		await waitFor(() => {
			expect(trigger1).toHaveAttribute('aria-expanded', 'true');
			expect(trigger2).toHaveAttribute('aria-expanded', 'true');
			expect(trigger3).toHaveAttribute('aria-expanded', 'true');
		});

		await userEvent.click(trigger1);
		await waitFor(() => {
			expect(trigger1).toHaveAttribute('aria-expanded', 'false');
			expect(trigger2).toHaveAttribute('aria-expanded', 'true');
			expect(trigger3).toHaveAttribute('aria-expanded', 'true');
		});
	}),
};
