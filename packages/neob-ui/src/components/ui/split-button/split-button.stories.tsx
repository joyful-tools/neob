import { ComponentProps } from 'react';
import { action } from 'storybook/actions';
import { expect, userEvent, within } from 'storybook/test';

import { DropdownMenu } from '@/components/ui/dropdown-menu';
import { guardPlay } from '@/lib/storybook-interactions';

import { SplitButton } from './split-button';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Actions/Split Button',
	component: SplitButton,
	parameters: {
		docs: {
			description: {
				component:
					'SplitButton pairs a primary action with related alternatives. Pass the main action and provide DropdownMenu.Item elements through menuContent.',
			},
		},
		layout: 'centered',
	},
	tags: ['autodocs'],
	args: {
		children: 'Publish Post',
		disabled: false,
	},
} satisfies Meta<typeof SplitButton>;

export default meta;
type PublishButtonProperties = Omit<ComponentProps<typeof SplitButton>, 'menuContent'>;
type Story = StoryObj<PublishButtonProperties>;

const colors = ['cyan', 'gold', 'zinc', 'coral', 'blue', 'purple', 'pink', 'yellow', 'red', 'green'] satisfies NonNullable<
	ComponentProps<typeof SplitButton>['color']
>[];

const PublishButton = ({ children, ...props }: PublishButtonProperties) => {
	const menuContent = (
		<>
			<DropdownMenu.Item
				action={() => {
					action('split-button-save-draft')();
				}}
			>
				Save as Draft
			</DropdownMenu.Item>
			<DropdownMenu.Item
				action={() => {
					action('split-button-schedule-publish')();
				}}
			>
				Schedule Publish
			</DropdownMenu.Item>
			<DropdownMenu.Item
				action={() => {
					action('split-button-archive-post')();
				}}
			>
				Archive Post
			</DropdownMenu.Item>
		</>
	);

	return (
		<div className="p-8">
			<SplitButton
				action={() => {
					action('split-button-primary-click')();
				}}
				menuContent={menuContent}
				{...props}
			>
				{children}
			</SplitButton>
		</div>
	);
};

PublishButton.displayName = 'PublishButton';

export const Default: Story = {
	parameters: { docs: { description: { story: 'Publish a post directly or choose an alternative from the menu.' } } },
	render: (args) => <PublishButton {...args} />,
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const body = within(document.body);
		await userEvent.click(canvas.getByRole('button', { name: 'more options' }));
		const menuItem = await body.findByText('Save as Draft');
		await expect(menuItem).toBeInTheDocument();
	}),
};

export const Colors: Story = {
	parameters: { docs: { description: { story: 'Compare palette colors on a primary action and its menu trigger.' } } },
	render: (args) => (
		<div className="grid grid-cols-2 gap-3">
			{colors.map((color) => (
				<PublishButton key={color} {...args} color={color}>
					{color}
				</PublishButton>
			))}
		</div>
	),
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const body = within(document.body);
		await userEvent.click(canvas.getAllByRole('button', { name: 'more options' })[0]);
		const menuItem = await body.findByText('Schedule Publish');
		await expect(menuItem).toBeInTheDocument();
	}),
};

export const Danger: Story = {
	parameters: { docs: { description: { story: 'Group related destructive actions behind a destructive primary action.' } } },
	args: {
		variant: 'danger',
	},
	render: (args) => (
		<SplitButton
			{...args}
			action={() => action('delete-post')()}
			menuContent={<DropdownMenu.Item action={() => action('archive-post')()}>Archive Post</DropdownMenu.Item>}
		>
			Delete post
		</SplitButton>
	),
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const body = within(document.body);
		await userEvent.click(canvas.getByRole('button', { name: 'more options' }));
		const menuItem = await body.findByText('Archive Post');
		await expect(menuItem).toBeInTheDocument();
	}),
};

export const Sizes: Story = {
	parameters: { docs: { description: { story: 'Compare compact and large split actions in the same view.' } } },
	render: (args) => (
		<div className="flex flex-wrap items-center gap-6">
			<section aria-label="Compact">
				<PublishButton {...args} size="sm" color="gold" />
			</section>
			<section aria-label="Large">
				<PublishButton {...args} size="lg" />
			</section>
		</div>
	),
	play: guardPlay(async ({ canvasElement, step }) => {
		for (const name of ['Compact', 'Large'])
			await step(name, async () => {
				const canvas = within(within(canvasElement).getByRole('region', { name }));
				await userEvent.click(canvas.getByRole('button', { name: 'more options' }));
				const body = within(document.body);
				await expect(await body.findByText(name === 'Compact' ? 'Save as Draft' : 'Schedule Publish')).toBeInTheDocument();
				await userEvent.keyboard('{Escape}');
			});
	}),
};
