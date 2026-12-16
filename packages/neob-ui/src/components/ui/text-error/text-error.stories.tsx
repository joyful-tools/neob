import { TextError } from './text-error';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	tags: ['autodocs'],
	title: 'Experiments/Text Error',
	component: TextError,
	parameters: {
		docs: {
			description: {
				component:
					'TextError adds a decorative error treatment to inline text. Keep the surrounding sentence readable and use a separate message for actionable validation.',
			},
		},
		layout: 'centered',
	},
} satisfies Meta<typeof TextError>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	parameters: { docs: { description: { story: 'Highlight a short phrase within a sentence.' } } },
	render: (args) => (
		<div className="font-sans text-xl text-black dark:text-white">
			The quick brown <TextError {...args} /> the lazy dog
		</div>
	),
	args: {
		children: 'fox jumps over',
	},
};
