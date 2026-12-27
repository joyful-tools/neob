import { MotionGlobalConfig } from 'motion/react';
import { useState } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { expect, within } from 'storybook/test';

import { Button } from '@/components/ui/button';
import { DialogStackProvider, GlobalDialogBackdrop } from '@/components/ui/dialog';
import { guardPlay } from '@/lib/storybook-interactions';

import { AlertDialog } from './alert-dialog';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Overlays/Alert Dialog',
	component: AlertDialog,
	parameters: {
		docs: {
			description: {
				component:
					'AlertDialog requires an explicit decision before continuing. Compose Trigger, Content, Title, Description, Action, and Cancel for custom modal content; use ConfirmDialog for a ready-made confirmation. Mount one GlobalDialogBackdrop at the app root.',
			},
		},
	},
	tags: ['autodocs'],
} satisfies Meta<typeof AlertDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ArchiveProject: Story = {
	parameters: { docs: { description: { story: 'Require a deliberate decision before archiving a project.' } } },
	render: () => {
		const [archived, setArchived] = useState(false);
		return (
			<>
				<GlobalDialogBackdrop />
				<AlertDialog>
					<AlertDialog.Trigger asChild>
						<Button disabled={archived}>{archived ? 'Project archived' : 'Archive project'}</Button>
					</AlertDialog.Trigger>
					<AlertDialog.Content>
						<AlertDialog.Header>
							<AlertDialog.Title>Archive project?</AlertDialog.Title>
							<AlertDialog.Description>The project will move out of your active projects.</AlertDialog.Description>
						</AlertDialog.Header>
						<AlertDialog.Footer>
							<AlertDialog.Cancel>Keep project</AlertDialog.Cancel>
							<AlertDialog.Action action={() => setArchived(true)}>Archive project</AlertDialog.Action>
						</AlertDialog.Footer>
					</AlertDialog.Content>
				</AlertDialog>
			</>
		);
	},
	play: guardPlay(async ({ canvasElement, step }) => {
		const body = within(document.body);
		await step('Show an initially open alert dialog immediately without an intro animation', () => {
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
							<AlertDialog defaultOpen>
								<AlertDialog.Content>
									<AlertDialog.Header>
										<AlertDialog.Title>Initially open alert</AlertDialog.Title>
									</AlertDialog.Header>
								</AlertDialog.Content>
							</AlertDialog>
						</DialogStackProvider>,
					);
				});
				const popup = body.getByRole('alertdialog', { name: 'Initially open alert' });
				expect(getComputedStyle(popup).opacity).toBe('1');
				expect(getComputedStyle(popup).transform).toBe('none');
			} finally {
				root.unmount();
				host.remove();
				MotionGlobalConfig.skipAnimations = previousSkipAnimations;
				globalThis.matchMedia = originalMatchMedia;
			}
		});
	}),
};
