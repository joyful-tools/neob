import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Effects/Shimmer Text',
	tags: ['autodocs'],
	parameters: {
		docs: {
			description: {
				component:
					'Apply the shimmer-text utility to text that needs a moving highlight, such as a short processing message. The highlight stays clipped to the letters.',
			},
		},
		layout: 'centered',
	},
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	parameters: { controls: { disable: true }, docs: { description: { story: 'Add a subtle highlight to a processing label.' } } },
	render: () => <div className="shimmer-text">Thinking</div>,
};

export const TextLengths: Story = {
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Compare short, large, long, and wrapping text before using the effect in a layout.' } },
	},
	render: () => (
		<div className="flex max-w-2xl flex-col items-start gap-6 p-6">
			<span className="shimmer-text text-xs">JS</span>
			<span className="shimmer-text">JS</span>
			<span className="shimmer-text text-4xl font-bold">JS</span>
			<p className="shimmer-text">A little shimmer should travel all the way across a longer sentence.</p>
			<p className="shimmer-text max-w-64">Longer sentences can wrap onto multiple lines with the shimmer clipped to the letters.</p>
		</div>
	),
};
