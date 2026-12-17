import { Toggle } from './toggle';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Inputs/Toggle',
	component: Toggle,
	parameters: {
		docs: {
			description: {
				component:
					'Toggle is a button with a persistent pressed state, useful for formatting and toolbar options. Use pressed and action when controlled. Prefer Switch for an immediately applied setting, and ButtonGroup for connected choices.',
			},
		},
	},
	tags: ['autodocs'],
} satisfies Meta<typeof Toggle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const BoldFormatting: Story = {
	parameters: { docs: { description: { story: 'Toggle bold formatting in a text toolbar.' } } },
	args: { children: 'Bold', 'aria-label': 'Bold formatting' },
};
