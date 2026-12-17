import { GridBackground } from './grid-background';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Effects/Grid Background',
	component: GridBackground,
	parameters: {
		docs: {
			description: {
				component:
					'GridBackground adds a decorative dot grid behind content. Place it inside a positioned container; it ignores pointer input and is hidden from assistive technology.',
			},
		},
	},
	tags: ['autodocs'],
} satisfies Meta<typeof GridBackground>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ProjectSurface: Story = {
	parameters: { docs: { description: { story: 'Add a decorative grid to a workspace welcome surface.' } } },
	render: () => (
		<div className="relative isolate overflow-hidden rounded-xl border border-edge bg-card p-12 text-card-foreground">
			<GridBackground />
			<p className="relative font-display text-2xl">Your next project starts here.</p>
		</div>
	),
};
