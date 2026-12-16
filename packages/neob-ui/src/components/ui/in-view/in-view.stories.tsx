import { useState } from 'react';
import { action } from 'storybook/actions';
import { expect, waitFor, within } from 'storybook/test';

import { guardPlay } from '@/lib/storybook-interactions';
import { cn } from '@/lib/utilities';

import { InView } from './in-view';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	tags: ['autodocs'],
	title: 'Experiments/In View',
	component: InView,
	parameters: {
		docs: {
			description: {
				component:
					'InView observes when content enters a viewport. Use the children callback to react to visibility, and tune once, rootMargin, and threshold.',
			},
		},
		layout: 'centered',
	},
	args: {
		once: true,
		rootMargin: '-15%',
		threshold: 0,
	},
} satisfies Meta<typeof InView>;

export default meta;
type Story = StoryObj<Omit<React.ComponentProps<typeof InView>, 'root' | 'children'>>;

function InViewDemo(args: Omit<React.ComponentProps<typeof InView>, 'root' | 'children'>) {
	// useState + callback ref so InView receives the real DOM element after mount,
	// triggering IO reconstruction with the correct root (instead of null).
	const [container, setContainer] = useState<HTMLDivElement | null>(null);

	return (
		<div className="h-96 w-64 overflow-hidden rounded-xl border-4 border-edge bg-card text-card-foreground shadow-cel-md dark:bg-zinc dark:text-white">
			<div
				ref={setContainer}
				// tabIndex makes the scrollable region keyboard-accessible, satisfying the axe scrollable-region-focusable rule
				tabIndex={0}
				className="size-full overflow-y-auto outline-none focus:outline-none"
				data-testid="container"
			>
				<div className="flex h-[150%] flex-col items-center justify-between p-10 select-none">
					<div className="text-center font-mono text-lg font-black text-black dark:text-white">Scroll down ↓</div>
					{/* root=container scopes the IntersectionObserver to the scrollable div,
				    so container.scroll() reliably fires the callback in both browser and headless environments. */}
					<InView {...args} root={container} onviewchange={action('view-change')}>
						{({ inView, visibility }) => (
							<div
								style={{ visibility }}
								data-testid="target"
								className={cn(
									'rounded-lg border-2 border-edge bg-pink px-4 py-2 font-mono text-sm font-black text-black transition-all duration-700',
									inView ? 'scale-100 opacity-100' : 'scale-50 opacity-0',
								)}
							>
								Release highlights
							</div>
						)}
					</InView>
				</div>
			</div>
		</div>
	);
}
InViewDemo.displayName = 'InViewDemo';

export const Default: Story = {
	parameters: { docs: { description: { story: 'Scroll the example to trigger a visibility-driven reveal.' } } },
	render: (args) => <InViewDemo {...args} />,
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		const container = canvas.getByTestId('container');
		container.scroll(0, container.scrollHeight);

		await waitFor(async () => {
			await expect(canvas.getByTestId('target')).toBeVisible();
		});
	}),
};
