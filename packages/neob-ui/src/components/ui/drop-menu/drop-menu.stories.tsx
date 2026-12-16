import { MotionGlobalConfig } from 'motion/react';
import { useState } from 'react';
import { action } from 'storybook/actions';
import { expect, fireEvent, userEvent, waitFor, within } from 'storybook/test';

import { Button } from '@/components/ui/button';
import { guardPlay } from '@/lib/storybook-interactions';

import { DropMenu, DropMenuItem } from './drop-menu';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	tags: ['autodocs'],
	title: 'Experiments/Drop Menu',
	component: DropMenu,
	parameters: {
		docs: {
			story: { inline: false, height: '480px' },
			description: {
				component:
					'DropMenu is an experimental action menu with staggered item entrances. Its trigger callback supplies the anchor ref and open state. Prefer DropdownMenu for standard application menus.',
			},
		},
		layout: 'centered',
	},
} satisfies Meta<typeof DropMenu>;

export default meta;
type Story = StoryObj;

export const Default: Story = {
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Open a set of document actions and inspect their staggered entrance.' } },
	},
	render: () => {
		const items = ['Rename', 'Duplicate', 'Download', 'Move to folder', 'Archive', 'Delete'];

		return (
			<div className="min-h-96 p-12">
				<DropMenu
					trigger={({ isOpen, anchor }) => (
						<Button ref={anchor} color="gold" aria-expanded={isOpen}>
							Open Menu
						</Button>
					)}
				>
					{items.map((label, i) => (
						<DropMenuItem key={i} action={() => action(`item-click-${i}`)()}>
							{label}
						</DropMenuItem>
					))}
				</DropMenu>
			</div>
		);
	},
	beforeEach: () => {
		if (!('__vitest_browser__' in globalThis)) return;
		const matchMedia = globalThis.matchMedia;
		const skipAnimations = MotionGlobalConfig.skipAnimations;
		MotionGlobalConfig.skipAnimations = false;
		globalThis.matchMedia = (query: string) =>
			matchMedia.call(globalThis, query === '(prefers-reduced-motion: reduce)' ? 'not all' : query);
		return () => {
			globalThis.matchMedia = matchMedia;
			MotionGlobalConfig.skipAnimations = skipAnimations;
		};
	},
	play: guardPlay(async ({ canvasElement, step }) => {
		await step('Browse menu items', async () => {
			const canvas = within(canvasElement);
			await userEvent.click(canvas.getByRole('button', { name: 'Open Menu' }));
			const body = within(document.body);
			await waitFor(() => expect(body.getByRole('menu')).toBeVisible());
			await waitFor(() => expect(body.getByRole('menuitem', { name: 'Rename' })).toBeVisible());
			await userEvent.hover(canvas.getByRole('button', { name: 'Open Menu' }));
			await expect(body.getByRole('menu')).toBeVisible();
			await userEvent.keyboard('{Escape}');
			await waitFor(() => expect(body.queryByRole('menu')).not.toBeInTheDocument());
		});
		await step('Animate items on open and close', async () => {
			const trigger = within(canvasElement).getByRole('button', { name: 'Open Menu' });
			const body = within(document.body);
			const openMenu = async () => {
				await userEvent.click(trigger);
				const menu = await body.findByRole('menu');
				if (!globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches) {
					const items = within(menu).getAllByRole('menuitem');
					const entrances = await waitFor(() =>
						items.map((item, index) => {
							const wrapper = item.parentElement;
							const scale = wrapper
								?.getAnimations()
								.find(({ effect }) => effect instanceof KeyframeEffect && effect.getKeyframes().some((frame) => 'transform' in frame));
							if (!wrapper || !scale) throw new Error(`Expected a scale entrance on item ${index}`);
							expect(scale.effect?.getTiming()).toMatchObject({ delay: index * 60, duration: 300 });
							return { wrapper, scale };
						}),
					);
					expect(menu.getAnimations()).toHaveLength(0);
					const { wrapper, scale } = entrances[0];
					scale.pause();
					scale.currentTime = 0;
					expect(new DOMMatrixReadOnly(getComputedStyle(wrapper).transform).a).toBeCloseTo(0);
					scale.currentTime = 180;
					expect(new DOMMatrixReadOnly(getComputedStyle(wrapper).transform).a).toBeCloseTo(1.1);
					scale.finish();
					await Promise.all(menu.getAnimations({ subtree: true }).map((animation) => animation.finished));
				}
				return menu;
			};
			const menu = await openMenu();

			fireEvent.keyDown(menu, { key: 'Escape' });
			await waitFor(() => expect(menu).toHaveAttribute('data-ending-style'));
			// The item fade must remain the only opacity animation during dismissal.
			expect(getComputedStyle(menu).opacity).toBe('1');
			await waitFor(() => expect(menu).not.toBeVisible());

			await openMenu();
		});
	}),
};

export const RowActions: Story = {
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story:
					'Offer a document action in a compact row. Move the row between the top and bottom of the viewport to compare menu placement.',
			},
			story: { inline: false, height: '480px' },
		},
	},
	render: () => {
		const [atBottom, setAtBottom] = useState(false);
		return (
			<>
				<div className="flex min-h-80 items-center justify-center">
					<Button variant="subtle" action={() => setAtBottom((value) => !value)}>
						{atBottom ? 'Move to top' : 'Move to bottom'}
					</Button>
				</div>
				<div
					className="fixed inset-x-4 flex items-center justify-between gap-4 rounded-xl border-2 border-edge bg-card p-3 text-card-foreground"
					style={{ top: atBottom ? undefined : 16, bottom: atBottom ? 16 : undefined }}
				>
					<span>release-notes.md</span>
					<DropMenu
						trigger={({ isOpen, anchor }) => (
							<Button ref={anchor} aria-expanded={isOpen}>
								Document actions
							</Button>
						)}
					>
						<DropMenuItem action={() => action('download-release-notes')()}>Download release notes</DropMenuItem>
					</DropMenu>
				</div>
			</>
		);
	},
	play: guardPlay(async ({ canvasElement, step }) => {
		await step('Open a compact row menu', async () => {
			const canvas = within(canvasElement);
			const body = within(document.body);
			const trigger = canvas.getByRole('button', { name: 'Document actions' });
			await userEvent.click(trigger);
			const menu = await body.findByRole('menu');
			const availableHeight = window.innerHeight - trigger.getBoundingClientRect().bottom - 8 - 5;
			const minimumHeight = Math.min(128, availableHeight);

			await waitFor(() => {
				expect(menu).toHaveAttribute('data-side', 'bottom');
				expect(menu.getBoundingClientRect().height).toBeCloseTo(minimumHeight, 0);
				expect(menu.getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight);
			});
		});
		await userEvent.keyboard('{Escape}');
		await waitFor(() => expect(within(document.body).queryByRole('menu')).not.toBeInTheDocument());
		await userEvent.click(within(canvasElement).getByRole('button', { name: 'Move to bottom' }));
		await step('Place the menu above a bottom row', async () => {
			const canvas = within(canvasElement);
			const body = within(document.body);
			await userEvent.click(canvas.getByRole('button', { name: 'Document actions' }));
			const menu = await body.findByRole('menu');

			await waitFor(() => {
				expect(menu).toHaveAttribute('data-side', 'top');
				expect(menu.getBoundingClientRect().top).toBeGreaterThanOrEqual(0);
				expect(menu.scrollHeight).toBe(menu.clientHeight);
			});
		});
	}),
};

export const ScrollsWithinViewport: Story = {
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Switch between workspaces using a scrolling menu with staggered item entrances.' } },
	},
	render: () => {
		const [workspace, setWorkspace] = useState(1);
		return (
			<div className="fixed inset-x-0 top-3/4 flex flex-col items-center gap-3">
				<p className="text-sm text-muted-foreground">Current workspace: {workspace}</p>
				<DropMenu
					trigger={({ isOpen, anchor }) => (
						<Button ref={anchor} aria-expanded={isOpen}>
							Switch workspace
						</Button>
					)}
				>
					{Array.from({ length: 40 }, (_, index) => (
						<DropMenuItem key={index} action={() => setWorkspace(index + 1)}>
							Workspace {index + 1}
						</DropMenuItem>
					))}
				</DropMenu>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const body = within(document.body);
		await userEvent.click(canvas.getByRole('button', { name: 'Switch workspace' }));
		const menu = await body.findByRole('menu');

		await waitFor(() => {
			expect(menu).toHaveAttribute('data-side', 'top');
			expect(menu.scrollHeight).toBeGreaterThan(menu.clientHeight);
			expect(menu).toHaveAttribute('data-edge-fade-bottom');
			expect(menu.getBoundingClientRect().top).toBeGreaterThanOrEqual(0);
			expect(menu.getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight);
		});

		await userEvent.keyboard('{End}');
		const lastItem = body.getByRole('menuitem', { name: 'Workspace 40' });
		await waitFor(() => {
			expect(lastItem).toHaveFocus();
			expect(menu.scrollTop).toBeGreaterThan(0);
			expect(menu).toHaveAttribute('data-edge-fade-top');
			expect(menu).not.toHaveAttribute('data-edge-fade-bottom');
			expect(lastItem.getBoundingClientRect().bottom).toBeLessThanOrEqual(menu.getBoundingClientRect().bottom);
		});
	}),
};
