import { Skeleton } from './skeleton';

import type { Meta, StoryObj } from '@storybook/react-vite';

type SkeletonListStoryProperties = {
	itemCount: number;
};

const meta = {
	title: 'Feedback/Skeleton',
	component: Skeleton,
	parameters: {
		docs: {
			description: {
				component:
					'Skeleton reserves space while content loads. Match its dimensions to the expected content and use Skeleton.List for repeated rows.',
			},
		},
		layout: 'centered',
	},
	tags: ['autodocs'],
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	parameters: { docs: { description: { story: 'Reserve space for a short text line.' } } },
	args: {
		className: 'h-6 w-32',
	},
};

export const ListPlaceholder: StoryObj<SkeletonListStoryProperties> = {
	parameters: { docs: { description: { story: 'Show a list-shaped placeholder while rows load.' } } },
	args: {
		itemCount: 3,
	},
	render: (args) => (
		<div className="w-96">
			<Skeleton.List {...args} />
		</div>
	),
};
