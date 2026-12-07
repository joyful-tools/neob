import { useState } from 'react';
import { action } from 'storybook/actions';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { Button } from '@/components/ui/button';
import { GlobalDialogBackdrop } from '@/components/ui/dialog';
import { guardPlay } from '@/lib/storybook-interactions';

import { ConfirmDialog } from './confirm-dialog';

import type { Meta } from '@storybook/react-vite';

type ConfirmDialogStoryProperties = {
	variant?: 'default' | 'danger' | 'warning';
	title: string;
	description: string;
	resourceName?: string;
	confirmLabel?: string;
};

/**
 * ConfirmDialog is a quick confirmation modal utility.
 *
 * ### Usage
 * ```tsx
 * import { ConfirmDialog, Button } from '@joyful-tools/neob';
 *
 * <ConfirmDialog open={isOpen} onOpenChange={setIsOpen} action={handleConfirm} title="Are you sure?" description="This deletes files permanently.">
 *   <Button>Delete Folder</Button>
 * </ConfirmDialog>
 * ```
 */
const meta = {
	title: 'Surfaces/ConfirmDialog',
	component: ConfirmDialog,
	tags: ['autodocs'],
	parameters: {
		layout: 'centered',
	},
} satisfies Meta<typeof ConfirmDialog>;

export default meta;

const ConfirmDialogWrapper = ({
	variant = 'default',
	title,
	description,
	resourceName,
	confirmLabel,
}: {
	variant?: 'default' | 'danger' | 'warning';
	title: string;
	description: string;
	resourceName?: string;
	confirmLabel?: string;
}) => {
	const [open, setOpen] = useState(false);

	return (
		<>
			<GlobalDialogBackdrop />
			<Button
				variant={variant === 'danger' ? 'danger' : 'default'}
				action={() => {
					action('confirm-dialog-open-change')(true);
					setOpen(true);
				}}
			>
				{variant === 'danger' ? 'Open Delete Confirmation' : 'Open Save Confirmation'}
			</Button>
			<ConfirmDialog
				open={open}
				onOpenChange={(nextOpen) => {
					action('confirm-dialog-open-change')(nextOpen);
					setOpen(nextOpen);
				}}
				title={title}
				description={description}
				variant={variant}
				resourceName={resourceName}
				confirmLabel={confirmLabel}
				action={() => {
					action('confirm-dialog-confirm')();
					action('confirm-dialog-open-change')(false);
					setOpen(false);
				}}
			/>
		</>
	);
};

export const NormalConfirm = {
	args: {
		variant: 'default',
		title: 'Save Changes?',
		description: 'Are you sure you want to save the current configuration settings? This will update your production builds.',
		confirmLabel: 'Save',
	},
	render: (args: ConfirmDialogStoryProperties) => <ConfirmDialogWrapper {...args} />,
	play: guardPlay(async ({ canvasElement }: { canvasElement: HTMLElement }) => {
		const canvas = within(canvasElement);
		const body = within(document.body);
		await userEvent.click(canvas.getByRole('button', { name: 'Open Save Confirmation' }));
		await expect(body.getByRole('alertdialog')).toBeInTheDocument();
		await expect(body.getByText('Save Changes?')).toBeInTheDocument();
		await waitFor(() => expect(body.getByRole('button', { name: 'Cancel' })).toHaveFocus());
		await userEvent.click(body.getByRole('button', { name: 'Save' }));
	}),
};

export const Destructive = {
	args: {
		variant: 'danger',
		title: 'Delete Production Database?',
		description:
			'Do you want to delete the production database? All tables, backups, and configurations will be permanently erased and cannot be restored.',
		resourceName: 'delete-production-db',
		confirmLabel: 'Delete Permanently',
	},
	render: (args: ConfirmDialogStoryProperties) => <ConfirmDialogWrapper {...args} />,
	play: guardPlay(async ({ canvasElement }: { canvasElement: HTMLElement }) => {
		const canvas = within(canvasElement);
		const body = within(document.body);
		await userEvent.click(canvas.getByRole('button', { name: 'Open Delete Confirmation' }));
		await expect(body.getByRole('alertdialog')).toBeInTheDocument();
		await expect(body.getByText('Delete Production Database?')).toBeInTheDocument();
		await expect(body.getByRole('button', { name: 'Copy delete-production-db to clipboard' })).toBeInTheDocument();
		await expect(body.getByRole('textbox', { name: 'Enter delete-production-db to confirm' })).not.toHaveAttribute('placeholder');
		await expect(body.getByRole('button', { name: 'Delete Permanently' })).toBeInTheDocument();
	}),
};
