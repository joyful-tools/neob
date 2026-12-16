import { useState } from 'react';
import { action } from 'storybook/actions';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { Temporal } from 'temporal-polyfill';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { guardPlay } from '@/lib/storybook-interactions';
import { cn } from '@/lib/utilities';

import { VirtualizedViewport, type VirtualizedViewportProps } from './virtualized-viewport';

import type { Meta, StoryObj } from '@storybook/react-vite';

interface Slab {
	id: string;
	label: number;
	bg: string;
	height: number;
}

const BG: readonly string[] = ['bg-cyan', 'bg-gold', 'bg-blue', 'bg-purple', 'bg-pink', 'bg-yellow', 'bg-red', 'bg-green'];

const hexId = (n: number) => {
	const sign = n < 0 ? '-' : '';
	return sign + Math.abs(n).toString(16).toUpperCase().padStart(3, '0');
};

const makeSlabs = (count: number, dynamic = false, offset = 0): Slab[] =>
	Array.from({ length: count }, (_, i) => {
		const idx = offset + i;
		return {
			id: `s-${idx}`,
			label: idx,
			bg: BG[idx % BG.length] ?? 'bg-cyan',
			height: dynamic ? ([48, 72, 96][idx % 3] ?? 48) : 48,
		};
	});

const SlabItem = ({ slab }: { slab: Slab }) => (
	<div
		style={{ height: slab.height }}
		className={cn('flex items-center border-b-2 border-edge px-4 transition-colors duration-100 hover:brightness-110', slab.bg)}
	>
		<span className="inline-flex items-center rounded-md bg-black/80 px-2 py-0.5 font-mono text-xs font-bold text-white">
			{hexId(slab.label)}
		</span>
	</div>
);
SlabItem.displayName = 'SlabItem';

const meta = {
	title: 'Layout/Virtualized Viewport',
	component: VirtualizedViewport,
	parameters: {
		docs: {
			description: {
				component:
					'VirtualizedViewport renders only the visible portion of a large collection. Supply stable item ids, estimatedItemHeight, and renderItem; use overscan to render a buffer beyond the viewport.',
			},
		},
		layout: 'centered',
	},
	tags: ['autodocs'],
} satisfies Meta<VirtualizedViewportProps<Slab>>;

export default meta;
type Story = StoryObj<VirtualizedViewportProps<Slab>>;

export const Basic: Story = {
	parameters: { docs: { description: { story: 'Scroll a fixed-height collection, append more items, or clear it.' } } },
	args: {
		items: makeSlabs(100),
		estimatedItemHeight: 48,
		overscan: 5,
	},
	render: (args: VirtualizedViewportProps<Slab>) => {
		const [items, setItems] = useState<Slab[]>(args.items);

		return (
			<div className="flex w-120 flex-col gap-4">
				<div className="flex items-center justify-between rounded-xl border-2 border-edge bg-muted/40 p-3">
					<h3 className="font-display text-base">Basic</h3>
					<div className="flex gap-2">
						<Button variant="subtle" size="sm" action={() => setItems((p) => [...p, ...makeSlabs(50, false, p.length)])}>
							+50
						</Button>
						<Button variant="danger" size="sm" action={() => setItems([])}>
							Clear
						</Button>
					</div>
				</div>

				<Card className="h-100 overflow-hidden border-2 border-edge p-0">
					<VirtualizedViewport
						items={items}
						estimatedItemHeight={args.estimatedItemHeight}
						overscan={args.overscan}
						className="size-full"
						onScroll={(e) => action('onScroll')(e.currentTarget.scrollTop)}
						renderItem={(item) => <SlabItem slab={item} />}
					/>
				</Card>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement, step }) => {
		const canvas = within(canvasElement);
		const scrollContainer = canvas.getByRole('region', { name: 'Scrollable content' });
		await waitFor(() => {
			expect(scrollContainer).not.toHaveAttribute('data-edge-fade-top');
			expect(scrollContainer).toHaveAttribute('data-edge-fade-bottom');
		});

		await expect(canvas.getByText('000')).toBeInTheDocument();
		await expect(canvas.getByText('004')).toBeInTheDocument();

		await expect(canvas.queryByText('031')).not.toBeInTheDocument();

		await step('Keep the jump to the last row while middle rows are being measured', async () => {
			scrollContainer.scrollTop = 960;
			const middleRow = await canvas.findByText('015');
			expect(canvas.queryByText('000')).not.toBeInTheDocument();
			expect(scrollContainer).toHaveAttribute('data-edge-fade-top');
			expect(scrollContainer).toHaveAttribute('data-edge-fade-bottom');

			await new Promise<void>((resolve) => {
				const observer = new ResizeObserver(() => {
					observer.disconnect();
					requestAnimationFrame(() => {
						scrollContainer.scrollTop = scrollContainer.scrollHeight;
						resolve();
					});
				});
				observer.observe(middleRow);
			});
			await waitFor(() => {
				expect(scrollContainer.scrollTop).toBe(scrollContainer.scrollHeight - scrollContainer.clientHeight);
				expect(canvas.getByText('063')).toBeInTheDocument();
				expect(scrollContainer).toHaveAttribute('data-edge-fade-top');
				expect(scrollContainer).not.toHaveAttribute('data-edge-fade-bottom');
			});
		});

		const clearButton = canvas.getByRole('button', { name: 'Clear' });
		await userEvent.click(clearButton);
		await waitFor(() => {
			expect(canvas.queryByText('063')).not.toBeInTheDocument();
			expect(scrollContainer).not.toHaveAttribute('data-edge-fade-top');
			expect(scrollContainer).not.toHaveAttribute('data-edge-fade-bottom');
		});
	}),
};

export const DynamicHeights: Story = {
	parameters: { docs: { description: { story: 'Prepend and append rows with varying heights while preserving scroll position.' } } },
	args: {
		items: makeSlabs(200, true),
		estimatedItemHeight: 72,
		overscan: 5,
	},
	render: (args: VirtualizedViewportProps<Slab>) => {
		const [items, setItems] = useState<Slab[]>(args.items);

		return (
			<div className="flex w-120 flex-col gap-4">
				<div className="flex items-center justify-between rounded-xl border-2 border-edge bg-muted/40 p-3">
					<h3 className="font-display text-base">Dynamic Heights</h3>
					<div className="flex gap-2">
						<Button
							color="gold"
							size="sm"
							action={() =>
								setItems((prev) => {
									const lowestLabel = prev.length > 0 ? Math.min(...prev.map((s) => s.label)) : 0;
									const prepended = Array.from({ length: 10 }, (_, i) => {
										const label = lowestLabel - 10 + i;
										return {
											id: `pre-${Temporal.Now.instant().epochNanoseconds}-${i}`,
											label,
											bg: BG[((label % BG.length) + BG.length) % BG.length] ?? 'bg-cyan',
											height: [48, 72, 96][((label % 3) + 3) % 3] ?? 48,
										};
									});
									return [...prepended, ...prev];
								})
							}
						>
							Prepend 10
						</Button>
						<Button variant="subtle" size="sm" action={() => setItems((p) => [...p, ...makeSlabs(10, true, p.length)])}>
							Append 10
						</Button>
					</div>
				</div>

				<Card className="h-112.5 overflow-hidden border-2 border-edge p-0 shadow-cel-md">
					<VirtualizedViewport
						items={items}
						estimatedItemHeight={args.estimatedItemHeight}
						overscan={args.overscan}
						className="size-full"
						renderItem={(item) => <SlabItem slab={item} />}
					/>
				</Card>
			</div>
		);
	},
	play: guardPlay(async ({ args, canvasElement, step }) => {
		const canvas = within(canvasElement);
		const scrollContainer = canvas.getByRole('region', { name: 'Scrollable content' });
		const anchorIndex = 7;
		const measuredAnchorTop = args.items.slice(0, anchorIndex).reduce((offset, slab) => offset + slab.height, 0);
		const rowOffset = () => {
			const row = canvas.getByText(hexId(anchorIndex)).parentElement;
			if (!row) throw new Error('Anchor row not found');
			return row.getBoundingClientRect().top - scrollContainer.getBoundingClientRect().top;
		};

		await expect(canvas.getByText('000')).toBeInTheDocument();
		scrollContainer.scrollTop = 500;

		await step('Preserve the visible row when prepending items', async () => {
			await waitFor(() => {
				expect(canvas.queryByText('000')).not.toBeInTheDocument();
				expect(scrollContainer.scrollTop).toBeGreaterThanOrEqual(450);
				expect(rowOffset() + scrollContainer.scrollTop).toBeCloseTo(measuredAnchorTop, 0);
			});
			const firstScrollTop = scrollContainer.scrollTop;
			const before = rowOffset();
			await userEvent.click(canvas.getByRole('button', { name: 'Prepend 10' }));
			await waitFor(() => {
				expect(scrollContainer.scrollTop).toBeGreaterThan(firstScrollTop);
				expect(rowOffset()).toBeCloseTo(before, 0);
			});
		});
	}),
};

export const VisualBufferDebugger: Story = {
	parameters: { docs: { description: { story: 'Inspect visible, buffered, and virtual items while choosing an overscan value.' } } },
	args: {
		items: makeSlabs(100, true),
		estimatedItemHeight: 72,
		overscan: 4,
	},
	render: (args: VirtualizedViewportProps<Slab>) => {
		const [items] = useState<Slab[]>(args.items);
		const [range, setRange] = useState({
			startIndex: 0,
			endIndex: -1,
			firstVisibleIndex: 0,
			lastVisibleIndex: -1,
		});

		return (
			<div className="flex w-170 flex-col gap-4">
				<div className="rounded-xl border-2 border-edge bg-muted/40 p-3">
					<h3 className="font-display text-base">Buffer Debugger</h3>
				</div>

				<div className="flex gap-4">
					<Card className="h-112.5 w-95 overflow-hidden border-2 border-edge p-0 shadow-cel-md">
						<VirtualizedViewport
							items={items}
							estimatedItemHeight={args.estimatedItemHeight}
							overscan={args.overscan}
							className="size-full"
							onRangeChange={setRange}
							renderItem={(item) => <SlabItem slab={item} />}
						/>
					</Card>

					<Card className="flex flex-1 flex-col border-2 border-edge p-4 shadow-cel-md">
						<div className="mb-3 flex flex-wrap gap-2 font-mono text-[10px]">
							<div className="flex items-center gap-1">
								<div className="size-3 rounded-sm border border-edge bg-green-light shadow-cel-inset-sm" />
								<span>Visible</span>
							</div>
							<div className="flex items-center gap-1">
								<div className="size-3 rounded-sm border border-edge bg-gold-light shadow-cel-inset-sm" />
								<span>Buffer</span>
							</div>
							<div className="flex items-center gap-1">
								<div className="size-3 rounded-sm border border-edge bg-muted shadow-cel-inset-sm" />
								<span>Virtual</span>
							</div>
						</div>

						<div className="grid max-h-75 flex-1 grid-cols-10 gap-1 overflow-y-auto pr-1">
							{items.map((_, i) => {
								const isVisible = i >= range.firstVisibleIndex && i <= range.lastVisibleIndex;
								const isRendered = i >= range.startIndex && i <= range.endIndex;

								let statusClass = 'bg-muted text-muted-foreground';
								if (isVisible) {
									statusClass = 'bg-green-light border-green-dark text-green-darker font-bold';
								} else if (isRendered) {
									statusClass = 'bg-gold-light border-gold-dark text-gold-darker font-bold';
								}

								return (
									<div
										key={i}
										title={`#${hexId(i)}`}
										className={cn(
											'flex size-6 items-center justify-center rounded-sm border border-edge font-mono text-[9px] shadow-cel-sm transition-all duration-150',
											statusClass,
										)}
									>
										{i}
									</div>
								);
							})}
						</div>
					</Card>
				</div>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByText('Buffer Debugger')).toBeInTheDocument();
		await expect(canvas.getByText('000')).toBeInTheDocument();
	}),
};
