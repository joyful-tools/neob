import { Card } from './card';

import type { Meta, StoryObj } from '@storybook/react-vite';

/**
 * Card is a content container with optional headers, titles, and body content.
 *
 * ### Usage
 * ```tsx
 * import { Card } from '@joyful-tools/neob';
 *
 * <Card>
 *   <Card.Header>
 *     <Card.Title>Card Title</Card.Title>
 *   </Card.Header>
 *   <Card.Content>Card Body Content</Card.Content>
 * </Card>
 * ```
 */
const meta = {
	title: 'Surfaces/Card',
	component: Card,
	parameters: {
		layout: 'centered',
	},
	tags: ['autodocs'],
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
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
