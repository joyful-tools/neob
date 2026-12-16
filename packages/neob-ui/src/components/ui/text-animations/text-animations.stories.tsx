import { TextScramble, TextShake, TextSkew, TextWave } from './text-animations';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	tags: ['autodocs'],
	title: 'Experiments/Text Animations',
	parameters: {
		docs: {
			description: {
				component:
					'Experimental text effects for brief decorative emphasis. Choose an effect that suits the content and keep essential information readable.',
			},
		},
		layout: 'centered',
	},
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Scramble: Story = {
	parameters: { controls: { disable: true }, docs: { description: { story: 'Reveal a heading with a scramble effect.' } } },
	render: () => (
		<div>
			<TextScramble text="HELLO World" className="font-display text-4xl font-black text-black dark:text-white" />
		</div>
	),
};

export const Shake: Story = {
	parameters: { controls: { disable: true }, docs: { description: { story: 'Apply a shaking treatment to a short phrase.' } } },
	render: () => (
		<div>
			<TextShake text="SHAKING VIBRATIONS" className="font-display text-4xl font-black text-black dark:text-white" />
		</div>
	),
};

export const Skew: Story = {
	parameters: { controls: { disable: true }, docs: { description: { story: 'Animate a short phrase with a skew effect.' } } },
	render: () => (
		<div>
			<TextSkew text="SKEWING PROPULSION" className="font-display text-4xl font-black text-black dark:text-white" />
		</div>
	),
};

export const Wave: Story = {
	parameters: { controls: { disable: true }, docs: { description: { story: 'Animate a short phrase as a wave.' } } },
	render: () => (
		<div>
			<TextWave text="WAVING RIPPLES" className="font-display text-4xl font-black text-black dark:text-white" />
		</div>
	),
};
