import { expect, fireEvent, waitFor, within } from 'storybook/test';

import { guardPlay } from '@/lib/storybook-interactions';
import { cn } from '@/lib/utilities';

import { SmartSticky } from './smart-sticky';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Layout/Smart Sticky',
	component: SmartSticky,
	parameters: {
		docs: {
			description: {
				component:
					'SmartSticky keeps a header visible within a scrolling section. Its sticky callback receives stuck so the header can change appearance when it reaches the edge.',
			},
		},
		layout: 'centered',
	},
	tags: ['autodocs'],
} satisfies Meta<typeof SmartSticky>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Keep the date visible while scrolling a workspace activity feed.' } },
	},
	render: () => (
		<div className="h-60 w-80 overflow-hidden rounded-xl border-2 border-edge bg-card text-card-foreground shadow-cel-md select-none dark:bg-zinc dark:text-white">
			<div role="region" aria-label="Workspace activity" tabIndex={0} className="neo-focus-ring size-full overflow-y-auto">
				<div className="h-20 bg-muted/40 p-4 font-sans text-xs text-foreground/80">Recent workspace activity</div>

				<SmartSticky
					sticky={({ stuck }) => (
						<h3
							className={cn(
								'border-b-2 border-edge p-3 font-display transition-all duration-200',
								stuck ? 'bg-cyan text-black shadow-cel-sm' : 'bg-card text-card-foreground',
							)}
						>
							{stuck ? 'Today · pinned' : 'Today'}
						</h3>
					)}
				>
					<ul className="flex h-100 flex-col gap-6 bg-muted/10 p-4 font-sans text-sm/relaxed text-foreground/90">
						<li>Maya published the release notes.</li>
						<li>Sam invited two reviewers to the project.</li>
						<li>The preview build completed successfully.</li>
						<li>Alex approved the production deployment.</li>
					</ul>
				</SmartSticky>
			</div>
		</div>
	),
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		const container = canvas.getByRole('region', { name: 'Workspace activity' });
		const header = canvas.getByRole('heading', { level: 3 });

		await waitFor(() => {
			expect(header).toHaveTextContent(/^Today$/);
			expect(header).not.toHaveClass('bg-cyan');
		});

		container.scrollTop = 100;
		fireEvent.scroll(container);
		await waitFor(() => {
			expect(header).toHaveTextContent('Today · pinned');
			expect(header).toHaveClass('bg-cyan');
		});

		container.scrollTop = 0;
		fireEvent.scroll(container);

		await waitFor(() => {
			expect(header).toHaveTextContent(/^Today$/);
			expect(header).not.toHaveClass('bg-cyan');
		});
	}),
};
