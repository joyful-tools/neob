import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { GlobalDialogBackdrop } from '@/components/ui/dialog';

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
};
