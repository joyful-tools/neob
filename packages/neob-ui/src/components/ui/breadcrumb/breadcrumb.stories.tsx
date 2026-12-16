import { FolderIcon, HouseIcon, FileTextIcon } from '@phosphor-icons/react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { guardPlay } from '@/lib/storybook-interactions';

import { Breadcrumb } from './breadcrumb';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Navigation/Breadcrumb',
	component: Breadcrumb,
	parameters: {
		docs: {
			description: {
				component:
					'Breadcrumb shows the path to the current page. Compose Link, Separator, and Current; add Clipboard when users need to copy the path.',
			},
		},
		layout: 'padded',
	},
	tags: ['autodocs'],
} satisfies Meta<typeof Breadcrumb>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Show a document hierarchy with icons and a copyable current path.' } },
	},
	args: {
		children: null,
	},
	render: () => (
		<div className="w-full max-w-3xl rounded-xl border border-edge/10 bg-card p-4">
			<Breadcrumb>
				<Breadcrumb.Link href="/" icon={<HouseIcon className="size-4" weight="fill" />}>
					Home
				</Breadcrumb.Link>
				<Breadcrumb.Separator />
				<Breadcrumb.Link href="/docs" icon={<FolderIcon className="size-4" weight="fill" />}>
					Docs
				</Breadcrumb.Link>
				<Breadcrumb.Separator />
				<Breadcrumb.Link href="/docs/components">Components</Breadcrumb.Link>
				<Breadcrumb.Separator />
				<Breadcrumb.Current icon={<FileTextIcon className="size-4" weight="fill" />}>Breadcrumb</Breadcrumb.Current>
				<Breadcrumb.Clipboard text="/docs/components/breadcrumb" />
			</Breadcrumb>
		</div>
	),
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole('link', { name: 'Home' })).toBeInTheDocument();
		await expect(canvas.getAllByText('Breadcrumb').length).toBeGreaterThan(0);
		const copyButton = canvas.getByRole('button', { name: 'Copy breadcrumb text' });
		await userEvent.click(copyButton);
		await waitFor(() => expect(canvas.getByRole('button', { name: 'Copied breadcrumb text' })).toHaveAttribute('data-copied'));
	}),
};

export const LoadingCurrent: Story = {
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Keep parent navigation available while the current page name loads.' } },
	},
	args: {
		children: null,
	},
	render: () => (
		<div className="w-full max-w-xl rounded-xl border border-edge/10 bg-card p-4">
			<Breadcrumb size="sm">
				<Breadcrumb.Link href="/workspace">Workspace</Breadcrumb.Link>
				<Breadcrumb.Separator />
				<Breadcrumb.Link href="/workspace/projects">Projects</Breadcrumb.Link>
				<Breadcrumb.Separator />
				<Breadcrumb.Current loading>Loading current page</Breadcrumb.Current>
			</Breadcrumb>
		</div>
	),
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole('link', { name: 'Workspace' })).toBeInTheDocument();
		await expect(canvas.getByRole('navigation', { name: 'breadcrumb' })).toBeInTheDocument();
	}),
};

export const ComposedLink: Story = {
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Pass a custom link through render to integrate your router or link component.' } },
	},
	args: { children: null },
	render: () => (
		<Breadcrumb>
			<Breadcrumb.Link href="/projects/neob" render={<a data-composed-link="" />}>
				Neob
			</Breadcrumb.Link>
			<Breadcrumb.Separator />
			<Breadcrumb.Current>Components</Breadcrumb.Current>
		</Breadcrumb>
	),
	play: guardPlay(async ({ canvasElement }) => {
		const link = within(canvasElement).getByRole('link', { name: 'Neob' });
		await expect(link).toHaveAttribute('href', '/projects/neob');
		await expect(link).toHaveAttribute('data-composed-link');
	}),
};
