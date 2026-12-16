import { Freehand } from './freehand';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	tags: ['autodocs'],
	title: 'Experiments/Freehand',
	component: Freehand,
	parameters: {
		docs: {
			description: {
				component:
					'Freehand applies an animated hand-drawn or fuzzy treatment. Apply it to a separate background layer when text should remain still.',
			},
		},
		layout: 'centered',
	},
} satisfies Meta<typeof Freehand>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Compare a hand-drawn card background with a fuzzy accent strip.' } },
	},
	render: () => (
		<div className="flex flex-col gap-12 p-8">
			<div className="relative flex size-56 items-center justify-center rounded-xl">
				{/* Apply Freehand filter only to background to prevent text from wiggling */}
				<Freehand variant="freehand" className="absolute inset-0 -z-10 rounded-xl border-4 border-edge bg-cyan" />
				<div>
					<div className="m-4 text-center font-display text-4xl font-black text-black">Team notes</div>
				</div>
			</div>

			<Freehand variant="fuzzy" className="h-12 w-56 rounded-sm border-2 border-edge bg-gold shadow-cel-sm" />
		</div>
	),
};
