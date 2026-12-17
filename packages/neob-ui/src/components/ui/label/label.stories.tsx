import { Input } from '@/components/ui/input';

import { Label } from './label';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Inputs/Label',
	component: Label,
	parameters: {
		docs: {
			description: {
				component:
					'Label names a separately composed form control through htmlFor. Prefer the label prop on neob controls when you want built-in field structure; use Label when the surrounding layout owns that structure.',
			},
		},
	},
	tags: ['autodocs'],
} satisfies Meta<typeof Label>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SeparateLabel: Story = {
	parameters: { docs: { description: { story: 'Associate a separate visible label with a text field.' } } },
	render: () => (
		<div className="grid max-w-sm gap-2">
			<Label htmlFor="project-name">Project name</Label>
			<Input id="project-name" placeholder="My project" />
		</div>
	),
};
