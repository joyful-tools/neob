import { MotionGlobalConfig } from 'motion/react';
import { useState } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { action } from 'storybook/actions';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { Button } from '@/components/ui/button';
import { guardPlay } from '@/lib/storybook-interactions';

import { Dialog } from './dialog';
import { DialogStackProvider } from './dialog-stack';
import { GlobalDialogBackdrop } from './global-dialog-backdrop';

import type { Meta, StoryObj } from '@storybook/react-vite';

type DialogStoryProperties = {
	triggerLabel: string;
	title: string;
	description: string;
	body: string;
};

const meta = {
	title: 'Overlays/Dialog',
	component: Dialog,
	parameters: {
		docs: {
			description: {
				component:
					'Dialog presents a focused task above the page. Control open and onOpenChange, compose Content with a Title and Description, and mount one GlobalDialogBackdrop for shared backdrop behavior.',
			},
		},
		layout: 'centered',
	},
	tags: ['autodocs'],
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<DialogStoryProperties>;

export const Default: Story = {
	parameters: { docs: { description: { story: 'Review a workspace change, then confirm or cancel it.' } } },
	args: {
		triggerLabel: 'Open Dialog',
		title: 'Share workspace',
		description: 'Review who can access the workspace before sharing.',
		body: 'Anyone in your team will be able to view the shared documents.',
	},
	render: (args) => {
		const [open, setOpen] = useState(false);
		return (
			<>
				<GlobalDialogBackdrop />
				<Button
					action={() => {
						action('dialog-open-change')(true);
						setOpen(true);
					}}
				>
					{args.triggerLabel}
				</Button>
				<Dialog
					open={open}
					onOpenChange={(nextOpen) => {
						action('dialog-open-change')(nextOpen);
						setOpen(nextOpen);
					}}
				>
					<Dialog.Content>
						<Dialog.Header>
							<Dialog.Title>{args.title}</Dialog.Title>
							<Dialog.Description>{args.description}</Dialog.Description>
						</Dialog.Header>
						<Dialog.Body>
							<p className="text-sm">{args.body}</p>
						</Dialog.Body>
						<Dialog.Footer>
							<Button
								variant="subtle"
								action={() => {
									action('dialog-cancel')();
									action('dialog-open-change')(false);
									setOpen(false);
								}}
							>
								Cancel
							</Button>
							<Button
								color="gold"
								action={() => {
									action('dialog-confirm')();
									action('dialog-open-change')(false);
									setOpen(false);
								}}
							>
								Confirm
							</Button>
						</Dialog.Footer>
					</Dialog.Content>
				</Dialog>
			</>
		);
	},
	play: guardPlay(async ({ canvasElement, step }) => {
		const canvas = within(canvasElement);
		const body = within(document.body);
		await userEvent.click(canvas.getByRole('button', { name: 'Open Dialog' }));
		const title = body.getByText('Share workspace');
		const backdrop = body.getByTestId('modal-backdrop');
		await expect(title).toBeInTheDocument();
		await waitFor(() => expect(backdrop).toHaveStyle({ opacity: '1' }));
		await userEvent.click(body.getByRole('button', { name: 'Confirm' }));
		await waitFor(() => expect(backdrop).toHaveStyle({ pointerEvents: 'none' }));

		await step('Show an initially open dialog and backdrop immediately without an intro animation', () => {
			const previousSkipAnimations = MotionGlobalConfig.skipAnimations;
			const originalMatchMedia = globalThis.matchMedia;
			const host = document.createElement('div');
			canvasElement.append(host);
			const root = createRoot(host);
			try {
				MotionGlobalConfig.skipAnimations = false;
				globalThis.matchMedia = (query: string) => {
					const result = originalMatchMedia.call(globalThis, query);
					if (query === '(prefers-reduced-motion: reduce)') Object.defineProperty(result, 'matches', { value: false, configurable: true });
					return result;
				};
				flushSync(() => {
					root.render(
						<DialogStackProvider>
							<GlobalDialogBackdrop />
							<Dialog defaultOpen>
								<Dialog.Content>
									<Dialog.Header>
										<Dialog.Title>Initially open dialog</Dialog.Title>
									</Dialog.Header>
								</Dialog.Content>
							</Dialog>
						</DialogStackProvider>,
					);
				});
				const popup = body.getByRole('dialog', { name: 'Initially open dialog' });
				const backdrops = body.getAllByTestId('modal-backdrop');
				const scopedBackdrop = backdrops.at(-1);
				if (!scopedBackdrop) throw new Error('Expected scoped modal backdrop.');
				expect(getComputedStyle(popup).opacity).toBe('1');
				expect(getComputedStyle(popup).transform).toBe('none');
				expect(getComputedStyle(scopedBackdrop).opacity).toBe('1');
			} finally {
				root.unmount();
				host.remove();
				MotionGlobalConfig.skipAnimations = previousSkipAnimations;
				globalThis.matchMedia = originalMatchMedia;
			}
		});
	}),
};

export const Layered: Story = {
	parameters: { docs: { description: { story: 'Open a second decision above the first and return to the first when it closes.' } } },
	args: {
		triggerLabel: 'Open Dialog',
		title: 'First Dialog',
		description: 'The first layer remains available after dismissing the second.',
		body: 'Open a second dialog above this one.',
	},
	render: (args) => {
		const [firstOpen, setFirstOpen] = useState(false);
		const [secondOpen, setSecondOpen] = useState(false);

		return (
			<>
				<GlobalDialogBackdrop />
				<Button action={() => setFirstOpen(true)}>{args.triggerLabel}</Button>
				<Dialog open={firstOpen} onOpenChange={setFirstOpen}>
					<Dialog.Content>
						<Dialog.Header>
							<Dialog.Title>{args.title}</Dialog.Title>
							<Dialog.Description>{args.description}</Dialog.Description>
						</Dialog.Header>
						<Dialog.Body>
							<p className="text-sm">{args.body}</p>
						</Dialog.Body>
						<Dialog.Footer>
							<Button action={() => setSecondOpen(true)}>Open Second Dialog</Button>
						</Dialog.Footer>
					</Dialog.Content>
				</Dialog>
				<Dialog open={secondOpen} onOpenChange={setSecondOpen}>
					<Dialog.Content>
						<Dialog.Header>
							<Dialog.Title>Second Dialog</Dialog.Title>
							<Dialog.Description>Dismiss this dialog to return to the first.</Dialog.Description>
						</Dialog.Header>
					</Dialog.Content>
				</Dialog>
			</>
		);
	},
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const body = within(document.body);

		await userEvent.click(canvas.getByRole('button', { name: 'Open Dialog' }));
		await userEvent.click(body.getByRole('button', { name: 'Open Second Dialog' }));
		await expect(body.getByText('Second Dialog')).toBeVisible();
		expect(body.queryByText('First Dialog')).not.toBeInTheDocument();
		expect(body.getAllByTestId('modal-backdrop')).toHaveLength(1);

		await userEvent.click(body.getByTestId('modal-backdrop'));
		await waitFor(() => expect(body.queryByText('Second Dialog')).not.toBeInTheDocument());
		await waitFor(() => expect(body.getByText('First Dialog')).toBeVisible());
	}),
};
