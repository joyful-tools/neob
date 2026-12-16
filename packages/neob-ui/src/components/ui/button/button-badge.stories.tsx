import { Pill } from '@/components/ui/pill';

import { Button } from './button';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Compositions/Button Badges',
	tags: ['autodocs'],
	parameters: {
		docs: {
			description: {
				component:
					'Combine Button and Pill to attach a status indicator or short label to an action. Position the badge relative to the button.',
			},
		},
		layout: 'centered',
	},
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const StatusDot: Story = {
	parameters: { controls: { disable: true }, docs: { description: { story: 'Mark an action with an animated status dot.' } } },
	render: () => (
		<Button className="relative">
			Notifications
			<span className="absolute top-0 right-0 flex size-3 translate-x-1/3 -translate-y-1/3">
				<span className="absolute inset-0 -z-10 animate-ping rounded-full bg-yellow-dark opacity-90 dark:bg-yellow" />
				<Pill color="yellow" className="size-3 min-w-0 rounded-full border-2 border-edge p-0 shadow-none" />
			</span>
		</Button>
	),
};

export const WithLabel: Story = {
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Attach a short badge to identify a newly available action.' } },
	},
	render: () => (
		<Button className="relative">
			Workspace insights
			<Pill color="yellow" size="xs" className="absolute top-0 right-0 translate-x-1/2 -translate-y-1/2 border-2 border-edge shadow-none">
				NEW
			</Pill>
		</Button>
	),
};
