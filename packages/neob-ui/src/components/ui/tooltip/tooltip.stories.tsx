import { MotionGlobalConfig } from 'motion/react';
import { useState } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { Button } from '@/components/ui/button';
import { guardPlay } from '@/lib/storybook-interactions';
import { cn } from '@/lib/utilities';

import { Tooltip } from './tooltip';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Overlays/Tooltip',
	component: Tooltip,
	parameters: {
		docs: {
			story: { inline: false, height: '480px' },
			description: {
				component:
					'Tooltip provides short supporting text on hover or focus, with a subtly rounded arrow by default. Set showArrow={false} to hide it. Wrap related triggers in Tooltip.Provider and use a deliberate long press for touch-only details.',
			},
		},
		layout: 'centered',
	},
	decorators: [
		(Story) => (
			<Tooltip.Provider>
				<Story />
			</Tooltip.Provider>
		),
	],
	tags: ['autodocs'],
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	parameters: { docs: { description: { story: 'Explain a button on hover or keyboard focus with the default rounded arrow.' } } },
	args: {
		content: 'This is a high-contrast tooltip!',
		side: 'top',
		children: <Button variant="subtle">Hover Me</Button>,
	},
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.hover(canvas.getByRole('button', { name: 'Hover Me' }));
		const tooltip = await within(document.body).findByRole('tooltip');
		await expect(tooltip).toHaveTextContent('This is a high-contrast tooltip!');
		await expect(tooltip.querySelector('[data-slot="tooltip-arrow"]')).toBeInTheDocument();
		await expect(tooltip.querySelector('[data-slot="tooltip-fill"]')).toBeInTheDocument();
	}),
};

export const WithoutArrow: Story = {
	parameters: { docs: { description: { story: 'Hide the default arrow for a compact, pill-shaped tooltip.' } } },
	args: {
		content: 'A compact tooltip without an arrow',
		showArrow: false,
		children: <Button variant="subtle">Without arrow</Button>,
	},
	play: guardPlay(async ({ canvasElement }) => {
		await userEvent.hover(within(canvasElement).getByRole('button', { name: 'Without arrow' }));
		const tooltip = await within(document.body).findByRole('tooltip');
		await expect(tooltip).toHaveTextContent('A compact tooltip without an arrow');
		await expect(tooltip.querySelector('[data-slot="tooltip-arrow"]')).not.toBeInTheDocument();
		await expect(tooltip.querySelector('[data-slot="tooltip-fill"]')).not.toBeInTheDocument();
	}),
};

export const ButtonAction: Story = {
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Keep synchronous and asynchronous button actions available through tooltip triggers.' } },
	},
	render: () => {
		const [count, setCount] = useState(0);
		const [saved, setSaved] = useState(0);
		return (
			<div className="flex min-h-48 flex-wrap items-center justify-center gap-6 p-8">
				<Tooltip content="Action remains available">
					<Button action={() => setCount((current) => current + 1)}>Count {count}</Button>
				</Tooltip>
				<Tooltip content="Save your changes">
					<Button
						action={async () => {
							await new Promise<void>((resolve) => setTimeout(resolve, 600));
							setSaved((current) => current + 1);
						}}
					>
						Save changes ({saved})
					</Button>
				</Tooltip>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement, step }) => {
		const canvas = within(canvasElement);
		const browser = '__vitest_browser__' in globalThis ? await import('vite-plus/test/browser') : undefined;
		const pointer = browser?.userEvent ?? userEvent;
		await step('Keyboard focus closes tooltips after leaving an unhovered trigger', async () => {
			const button = canvas.getByRole('button', { name: 'Count 0' });
			await pointer.unhover(button);
			await userEvent.tab();
			await expect(button).toHaveFocus();
			const tooltip = await within(document.body).findByRole('tooltip');
			await expect(tooltip).toHaveTextContent('Action remains available');
			button.blur();
			await waitFor(() => expect(tooltip).not.toBeInTheDocument());
		});
		for (const name of ['Count 0', 'Save changes (0)']) {
			await step(name === 'Count 0' ? 'Repeated actions keep the tooltip open' : 'Pending actions keep the tooltip open', async () => {
				const button = canvas.getByRole('button', { name });
				await pointer.hover(button);
				const tooltip = await within(document.body).findByRole('tooltip');
				// Native clicks must wait until the floating popup has moved away from the trigger.
				await waitFor(() => {
					const triggerBounds = button.getBoundingClientRect();
					const popupBounds = tooltip.getBoundingClientRect();
					expect(tooltip).toBeVisible();
					expect(popupBounds.bottom <= triggerBounds.top || popupBounds.top >= triggerBounds.bottom).toBe(true);
				});
				const closedStates: MutationRecord[] = [];
				const observer = new MutationObserver((records) => {
					closedStates.push(...records.filter((record) => record.attributeName === 'data-closed'));
				});
				observer.observe(tooltip, { attributes: true });
				try {
					await pointer.click(button);
					if (name === 'Count 0') {
						await waitFor(() => expect(button).toHaveTextContent('Count 1'));
						await pointer.click(button);
						await waitFor(() => expect(button).toHaveTextContent('Count 2'));
					} else {
						await expect(button).toHaveAttribute('aria-busy', 'true');
						await expect(tooltip).toHaveAttribute('data-open');
						await waitFor(() => expect(button).toHaveTextContent('Save changes (1)'));
					}
					await waitFor(() => expect(button).not.toHaveAttribute('aria-busy'));
					// Reproduce a native blur delivered after the pending state has already cleared.
					button.focus();
					button.blur();
					await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
					await expect(tooltip).toBeVisible();
					await expect(tooltip).toHaveAttribute('data-open');
					await expect(closedStates).toHaveLength(0);
				} finally {
					observer.disconnect();
				}
				await userEvent.keyboard('{Escape}');
				await waitFor(() => expect(tooltip).not.toBeInTheDocument());
				await pointer.unhover(button);
			});
		}
	}),
};

const sides: ('top' | 'right' | 'bottom' | 'left')[] = ['top', 'right', 'bottom', 'left'];
const cornerOptions = [
	{ label: 'Pill', className: 'rounded-full' },
	{ label: 'Square', className: 'rounded-none' },
	{ label: 'Ellipse', className: 'rounded-[50%]' },
	{ label: 'Unequal', className: 'rounded-tl-none rounded-tr-3xl rounded-br-lg rounded-bl-2xl' },
	{ label: 'Thick border', className: 'rounded-3xl border-4' },
];

export const PlacementAndShape: Story = {
	parameters: {
		docs: {
			description: {
				story: 'Try the default rounded arrow with different placements, corner shapes, and border widths, including near a viewport edge.',
			},
		},
	},
	args: {
		content: 'One continuous tooltip surface',
		forceOpen: true,
		className: 'border-primary bg-primary-container text-primary-container-foreground',
	},
	render: (args) => {
		const [side, setSide] = useState<NonNullable<typeof args.side>>(args.side ?? 'top');
		const [corners, setCorners] = useState(cornerOptions[0]);
		const [atEdge, setAtEdge] = useState(false);
		return (
			<div className="flex min-h-96 flex-col items-center justify-end gap-4 p-8">
				<div className="fixed" style={{ top: atEdge ? 8 : '35%', left: atEdge ? 8 : '50%' }}>
					<Tooltip {...args} side={side} className={cn(args.className, corners.className)}>
						<Button variant="subtle">Details</Button>
					</Tooltip>
				</div>
				<div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Tooltip placement">
					{sides.map((option) => (
						<Button key={option} size="sm" variant="subtle" aria-pressed={side === option} action={() => setSide(option)}>
							{option}
						</Button>
					))}
				</div>
				<div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Tooltip corners">
					{cornerOptions.map((option) => (
						<Button key={option.label} size="sm" variant="subtle" aria-pressed={corners === option} action={() => setCorners(option)}>
							{option.label}
						</Button>
					))}
				</div>
				<Button size="sm" variant="subtle" action={() => setAtEdge((current) => !current)}>
					{atEdge ? 'Move to center' : 'Move near corner'}
				</Button>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement, step }) => {
		const canvas = within(canvasElement);
		const tooltip = await within(document.body).findByRole('tooltip');
		await step('Show an initially open tooltip immediately without an intro animation', () => {
			expect(getComputedStyle(tooltip).opacity).toBe('1');
			expect(getComputedStyle(tooltip).transform).toBe('none');
			const previousSkipAnimations = MotionGlobalConfig.skipAnimations;
			const originalMatchMedia = globalThis.matchMedia;
			const host = document.createElement('div');
			canvasElement.append(host);
			const root = createRoot(host);
			try {
				MotionGlobalConfig.skipAnimations = false;
				globalThis.matchMedia = (query: string) => {
					const result = originalMatchMedia.call(globalThis, query);
					if (query === '(prefers-reduced-motion: reduce)') Object.defineProperty(result, 'matches', { value: false, configurable: true });
					return result;
				};
				flushSync(() => {
					root.render(
						<Tooltip.Provider>
							<Tooltip forceOpen content="Initially open tooltip">
								<Button variant="subtle">Pinned</Button>
							</Tooltip>
						</Tooltip.Provider>,
					);
				});
				const pinnedTooltip = within(document.body).getByRole('tooltip', { name: 'Initially open tooltip' });
				expect(getComputedStyle(pinnedTooltip).opacity).toBe('1');
				expect(getComputedStyle(pinnedTooltip).transform).toBe('none');
			} finally {
				root.unmount();
				host.remove();
				MotionGlobalConfig.skipAnimations = previousSkipAnimations;
				globalThis.matchMedia = originalMatchMedia;
			}
		});
		for (const option of cornerOptions) {
			await step(option.label + ' corners preserve the fill and outline in every placement', async () => {
				await userEvent.click(canvas.getByRole('button', { name: option.label }));
				for (const side of sides) {
					await userEvent.click(canvas.getByRole('button', { name: side }));
					await waitFor(() => {
						const fill = tooltip.querySelector('[data-slot="tooltip-fill"]');
						const outline = tooltip.querySelector<SVGPathElement>('[data-slot="tooltip-outline"] path[stroke]');
						const source = tooltip.querySelector('[data-slot="tooltip-style-source"]');
						const arrow = tooltip.querySelector('[data-slot="tooltip-arrow"]');
						if (!fill || !source || !outline) throw new Error('Tooltip surface is missing');
						expect(getComputedStyle(fill).backgroundImage).toBe(getComputedStyle(source).backgroundImage);
						expect(getComputedStyle(fill).backgroundColor).toBe(getComputedStyle(source).backgroundColor);
						expect(outline).toHaveAttribute('stroke', getComputedStyle(source).borderTopColor);
						expect(outline).toHaveAttribute('stroke-width', String(Number.parseFloat(getComputedStyle(tooltip).borderTopWidth) * 2));
						expect(outline.getAttribute('d')?.match(/M/g)).toHaveLength(1);
						expect(getComputedStyle(tooltip).backgroundImage).toBe('none');
						expect(getComputedStyle(fill).clipPath).toContain('path(');
						expect(arrow).toHaveAttribute('data-side', tooltip.dataset.side);
						const bounds = outline.getBBox();
						const width = Number.parseFloat(getComputedStyle(tooltip).width);
						const height = Number.parseFloat(getComputedStyle(tooltip).height);
						const extension =
							tooltip.dataset.side === 'top'
								? bounds.y + bounds.height - height - 8
								: tooltip.dataset.side === 'bottom'
									? 8 - bounds.y
									: tooltip.dataset.side === 'left'
										? bounds.x + bounds.width - width - 8
										: 8 - bounds.x;
						expect(extension, 'The tip stays close to its full length with a subtle rounding').toBeGreaterThan(6);
						expect(extension, 'The outline rounds off the sharp tip').toBeLessThan(8);
					});
				}
			});
		}
		await step('The arrow follows a flip and shift near a corner', async () => {
			await userEvent.click(canvas.getByRole('button', { name: 'Pill' }));
			await userEvent.click(canvas.getByRole('button', { name: 'top' }));
			await userEvent.click(canvas.getByRole('button', { name: 'Move near corner' }));
			await waitFor(() => expect(tooltip).toHaveAttribute('data-side', 'bottom'));
			await waitFor(() => {
				const trigger = canvas.getByRole('button', { name: 'Details' }).getBoundingClientRect();
				const arrow = tooltip.querySelector('[data-slot="tooltip-arrow"]')?.getBoundingClientRect();
				if (!arrow) throw new Error('Tooltip arrow is missing');
				expect(Math.abs(arrow.left + arrow.width / 2 - trigger.left - trigger.width / 2)).toBeLessThan(1);
			});
			await userEvent.click(canvas.getByRole('button', { name: 'Move to center' }));
			await waitFor(() => expect(tooltip).toHaveAttribute('data-side', 'top'));
		});
	}),
};

export const GatedTouch: Story = {
	parameters: {
		docs: { description: { story: 'Long-press on touch devices to open supporting text without interfering with scrolling.' } },
	},
	args: {
		content: 'Success! Long press worked.',
	},
	render: (args) => (
		<div className="flex flex-col items-center gap-4 p-8">
			<p className="max-w-sm text-center text-sm">
				This tooltip is touch-gated for mobile devices. It opens immediately on mouse hover, but on touch devices it requires a deliberate
				long-press (700ms) to avoid misfires during scrolling.
			</p>
			<Tooltip {...args}>
				<Button color="gold">Touch / Hover Test</Button>
			</Tooltip>
		</div>
	),
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const trigger = canvas.getByRole('button', { name: 'Touch / Hover Test' });

		await userEvent.hover(trigger);
		await expect(await within(document.body).findByRole('tooltip')).toHaveTextContent('Success! Long press worked.');

		await userEvent.unhover(trigger);
		await waitFor(() => {
			expect(within(document.body).queryByRole('tooltip')).not.toBeInTheDocument();
		});

		trigger.dispatchEvent(new Event('touchstart', { bubbles: true, cancelable: true }));
		await new Promise((resolve) => globalThis.setTimeout(resolve, 150));
		trigger.dispatchEvent(new Event('touchend', { bubbles: true, cancelable: true }));

		await waitFor(() => {
			expect(within(document.body).queryByRole('tooltip')).not.toBeInTheDocument();
		});

		trigger.dispatchEvent(new Event('touchstart', { bubbles: true, cancelable: true }));

		await waitFor(
			async () => {
				expect(await within(document.body).findByRole('tooltip')).toHaveTextContent('Success! Long press worked.');
			},
			{ timeout: 1200 },
		);

		trigger.dispatchEvent(new Event('touchend', { bubbles: true, cancelable: true }));
	}),
};
