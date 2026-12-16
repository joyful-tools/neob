import { Card } from './card';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Data Display/Card',
	component: Card,
	parameters: {
		docs: {
			description: {
				component:
					'Card groups related information on a themed surface. Use Header, Title, and Content to give the content a clear hierarchy.',
			},
		},
		layout: 'centered',
	},
	tags: ['autodocs'],
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	parameters: { docs: { description: { story: 'Present a short titled summary on a card surface.' } } },
	args: {
		className: 'w-96',
		children: (
			<>
				<Card.Header>
					<Card.Title>High-Contrast Card</Card.Title>
				</Card.Header>
				<Card.Content>
					<p className="text-sm">A subtle gradient and fine grain sit behind the text. The outline follows the theme.</p>
				</Card.Content>
			</>
		),
	},
};
