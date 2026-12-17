import { Spinner } from './spinner';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Feedback/Spinner',
	component: Spinner,
	parameters: {
		docs: {
			description: {
				component:
					'Spinner shows indeterminate progress. Supply label for an accessible status; omit it for decoration beside existing status text. Button already handles its own Action pending feedback; use Skeleton when the loading content shape is known.',
			},
		},
	},
	tags: ['autodocs'],
} satisfies Meta<typeof Spinner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const LoadingProjects: Story = {
	parameters: { docs: { description: { story: 'Announce that the project list is loading.' } } },
	args: { label: 'Loading projects', size: 'sm' },
};
