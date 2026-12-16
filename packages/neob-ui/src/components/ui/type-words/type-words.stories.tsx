import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { action } from 'storybook/actions';

import { TypeWords } from './type-words';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	tags: ['autodocs'],
	title: 'Experiments/Type Words',
	component: TypeWords,
	parameters: {
		docs: {
			description: {
				component:
					'TypeWords reveals text progressively and calls onstart, onglyph, and onfinish. Append incoming text to simulate a streamed response.',
			},
		},
		layout: 'centered',
	},
} satisfies Meta<typeof TypeWords>;

export default meta;
type Story = StoryObj;

export const Default: Story = {
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Reveal a response in chunks with a typing indicator between updates.' } },
	},
	render: () => {
		const initialText = 'Your workspace is ready.';
		const expandedText =
			'Your workspace is ready. You can invite your team, add your first project, and choose which notifications you want to receive.';

		const [text, setText] = useState(initialText);
		const [textDone, setTextDone] = useState(false);
		const [typeWordsDone, setTypeWordsDone] = useState(false);

		// Simulate a second response chunk arriving after the first has finished.
		useEffect(() => {
			const timer = setTimeout(() => {
				setText(expandedText);
				setTextDone(true);
			}, 3000);

			return () => clearTimeout(timer);
		}, []);

		return (
			<div className="flex max-w-lg flex-col gap-6 p-6">
				<div className="flex items-baseline gap-1">
					<TypeWords
						text={text}
						speed={12}
						onglyph={() => action('glyph')()}
						onstart={() => setTypeWordsDone(false)}
						onfinish={() => setTypeWordsDone(true)}
					/>

					{/* Simple dot-dot-dot typing indicator when waiting for more text */}
					<AnimatePresence>
						{!textDone && typeWordsDone && (
							<motion.div
								initial={{ opacity: 0 }}
								animate={{ opacity: 0.75 }}
								exit={{ opacity: 0 }}
								transition={{ duration: 0.2 }}
								className="inline-block text-black dark:text-white"
							>
								<span className="animate-typing-indicator" style={{ animationDelay: '100ms' }}>
									.
								</span>
								<span className="animate-typing-indicator" style={{ animationDelay: '200ms' }}>
									.
								</span>
								<span className="animate-typing-indicator" style={{ animationDelay: '300ms' }}>
									.
								</span>
							</motion.div>
						)}
					</AnimatePresence>
				</div>
			</div>
		);
	},
};
