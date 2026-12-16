import { Button } from '@/components/ui/button';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Effects/Shiny Fade',
	tags: ['autodocs'],
	parameters: {
		docs: {
			description: {
				component: 'Apply shiny-fade to add a moving shine over an existing surface. Compose it with the component’s own color and shape.',
			},
		},
		layout: 'centered',
	},
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	parameters: { controls: { disable: true }, docs: { description: { story: 'Add a shine to a generate action.' } } },
	render: () => (
		<Button color="gold" className="shiny-fade">
			Generate idea
		</Button>
	),
};
