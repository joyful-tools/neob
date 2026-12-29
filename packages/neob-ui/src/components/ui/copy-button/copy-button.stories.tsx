import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { guardPlay } from '@/lib/storybook-interactions';

import { CopyButton } from './copy-button';

import type { Meta, StoryObj } from '@storybook/react-vite';
import type { MouseEvent } from 'react';

const meta = {
	title: 'Actions/Copy Button',
	component: CopyButton,
	parameters: {
		docs: {
			description: {
				component:
					'CopyButton writes its text prop to the clipboard and briefly confirms success. Place it beside the value being copied; disable it when copying is unavailable.',
			},
		},
		layout: 'centered',
	},
	tags: ['autodocs'],
} satisfies Meta<typeof CopyButton>;

export default meta;
type Story = StoryObj<typeof meta>;

const onCopyClick = fn<(event: MouseEvent<HTMLButtonElement>) => void>();

export const Default = {
	parameters: { docs: { description: { story: 'Copy an installation command and see temporary confirmation.' } } },
	args: {
		text: 'pnpm add @joyful.tools/neob',
		onClick: onCopyClick,
	},
	render: (args) => (
		<div className="flex items-center gap-2 rounded-lg border border-edge bg-card p-3">
			<code className="text-sm">pnpm add @joyful.tools/neob</code>
			<CopyButton {...args} />
		</div>
	),
	play: guardPlay(async ({ canvasElement, step }) => {
		const button = within(canvasElement).getByRole('button', { name: 'Copy to clipboard' });
		await step('Allow the consumer to cancel copying', async () => {
			onCopyClick.mockImplementationOnce((event) => event.preventDefault());
			await userEvent.click(button);
			await expect(button).not.toHaveAttribute('data-copied');
		});
		await step('Copy the command', async () => {
			await userEvent.click(button);
			await waitFor(() => expect(button).toHaveAttribute('data-copied'));
		});
	}),
} satisfies Story;

export const Disabled: Story = {
	parameters: { docs: { description: { story: 'Show that a value is unavailable to copy.' } } },
	args: {
		text: 'Unavailable value',
		disabled: true,
	},
	play: guardPlay(async ({ canvasElement }) => {
		const button = within(canvasElement).getByRole('button', { name: 'Copy to clipboard' });
		await expect(button).toBeDisabled();
		await expect(button).not.toHaveAttribute('data-copied');
	}),
};
