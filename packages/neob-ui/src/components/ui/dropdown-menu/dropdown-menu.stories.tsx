import { useState } from 'react';
import { action } from 'storybook/actions';
import { expect, fireEvent, userEvent, waitFor, within } from 'storybook/test';

import { Button } from '@/components/ui/button';
import { guardPlay } from '@/lib/storybook-interactions';

import { DropdownMenu } from './dropdown-menu';

import type { Meta, StoryObj } from '@storybook/react-vite';

type DropdownMenuStoryProperties = {
	triggerLabel: string;
};

const meta = {
	title: 'Navigation/Dropdown Menu',
	component: DropdownMenu,
	parameters: {
		docs: {
			story: { inline: false, height: '480px' },
			description: {
				component:
					'DropdownMenu collects actions behind a trigger. Compose Trigger, Content, and Item; use labels, groups, separators, and disabled items to organize choices.',
			},
		},
		layout: 'centered',
	},
	tags: ['autodocs'],
} satisfies Meta<typeof DropdownMenu>;

export default meta;
type Story = StoryObj<DropdownMenuStoryProperties>;

export const Default: Story = {
	parameters: { docs: { description: { story: 'Browse grouped account actions, including an unavailable option and sign out.' } } },
	args: {
		triggerLabel: 'Open Account Menu',
	},
	render: (args) => {
		return (
			<DropdownMenu>
				<DropdownMenu.Trigger>
					<Button variant="default">{String(args.triggerLabel)}</Button>
				</DropdownMenu.Trigger>
				<DropdownMenu.Content align="center">
					<DropdownMenu.Label>Account Settings</DropdownMenu.Label>
					<DropdownMenu.Separator />
					<DropdownMenu.Group>
						<DropdownMenu.Item action={() => action('dropdown-view-profile')()}>View Profile</DropdownMenu.Item>
						<DropdownMenu.Item action={() => action('dropdown-open-billing-plans')()}>Open Billing & Plans</DropdownMenu.Item>
						<DropdownMenu.Item action={() => action('dropdown-open-security-settings')()}>Open Security Settings</DropdownMenu.Item>
					</DropdownMenu.Group>
					<DropdownMenu.Separator />
					<DropdownMenu.Item disabled>Developer API (Beta)</DropdownMenu.Item>
					<DropdownMenu.Separator />
					<DropdownMenu.Item
						className="text-red-dark focus:bg-red focus:text-black dark:text-red-light"
						action={() => action('dropdown-sign-out')()}
					>
						Sign Out
					</DropdownMenu.Item>
				</DropdownMenu.Content>
			</DropdownMenu>
		);
	},
	play: guardPlay(async ({ canvasElement, step }) => {
		await step('Browse account actions', async () => {
			const canvas = within(canvasElement);
			const body = within(document.body);
			await userEvent.click(canvas.getByRole('button', { name: 'Open Account Menu' }));
			await expect(await body.findByText('Account Settings')).toBeInTheDocument();
			await expect(await body.findByText('View Profile')).toBeInTheDocument();
			await userEvent.keyboard('{Escape}');
			await waitFor(() => expect(body.queryByRole('menu')).not.toBeInTheDocument());
		});
		await step('Close and reopen during the exit transition', async () => {
			const trigger = within(canvasElement).getByRole('button', { name: 'Open Account Menu' });
			const body = within(document.body);
			await userEvent.click(trigger);
			const menu = await body.findByRole('menu');
			await waitFor(() => expect(getComputedStyle(menu).opacity).toBe('1'));

			fireEvent.keyDown(menu, { key: 'Escape' });
			await waitFor(() => expect(menu).toHaveAttribute('data-ending-style'));
			expect(menu).toBeInTheDocument();
			expect(getComputedStyle(menu).pointerEvents).toBe('none');

			const closingTransitions = menu.getAnimations().filter((animation) => animation instanceof CSSTransition);
			for (const animation of closingTransitions) {
				animation.pause();
				const duration = animation.effect?.getTiming().duration;
				if (typeof duration === 'number') animation.currentTime = duration / 4;
			}

			// Start promptly without finishing most of the movement in the first frames.
			if (closingTransitions.length > 0) {
				const style = getComputedStyle(menu);
				const scale = new DOMMatrixReadOnly(style.transform).a;
				expect(Number(style.opacity)).toBeLessThan(0.85);
				expect(scale).toBeLessThan(0.98);
				expect(scale).toBeGreaterThan(0.965);
			}

			// Reopening during the exit must cancel its pending unmount.
			await userEvent.click(trigger);
			await waitFor(() => {
				expect(menu).toHaveAttribute('data-open');
				expect(menu).not.toHaveAttribute('data-ending-style');
				expect(getComputedStyle(menu).opacity).toBe('1');
			});

			await userEvent.keyboard('{Escape}');
			await waitFor(() => expect(menu).not.toBeInTheDocument());
			await expect(trigger).toHaveFocus();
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
					<DropdownMenu>
						<DropdownMenu.Trigger>
							<Button>Document actions</Button>
						</DropdownMenu.Trigger>
						<DropdownMenu.Content align="center">
							<DropdownMenu.Item>Download release notes</DropdownMenu.Item>
						</DropdownMenu.Content>
					</DropdownMenu>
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
			const availableHeight = window.innerHeight - trigger.getBoundingClientRect().bottom - 6 - 5;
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
			const scrollArea = menu.querySelector<HTMLElement>('.overflow-y-auto') ?? menu;

			await waitFor(() => {
				expect(menu).toHaveAttribute('data-side', 'top');
				expect(menu.getBoundingClientRect().top).toBeGreaterThanOrEqual(0);
				expect(scrollArea.scrollHeight).toBe(scrollArea.clientHeight);
			});
		});
	}),
};

export const ScrollsWithinViewport: Story = {
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Switch between workspaces in a long menu that stays within the available viewport.' } },
	},
	render: () => {
		const [workspace, setWorkspace] = useState(1);
		return (
			<div className="fixed inset-x-0 top-3/4 flex flex-col items-center gap-3">
				<p className="text-sm text-muted-foreground">Current workspace: {workspace}</p>
				<DropdownMenu>
					<DropdownMenu.Trigger>
						<Button>Switch workspace</Button>
					</DropdownMenu.Trigger>
					<DropdownMenu.Content align="center">
						{Array.from({ length: 40 }, (_, index) => (
							<DropdownMenu.Item key={index} action={() => setWorkspace(index + 1)}>
								Workspace {index + 1}
							</DropdownMenu.Item>
						))}
					</DropdownMenu.Content>
				</DropdownMenu>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const body = within(document.body);
		await userEvent.click(canvas.getByRole('button', { name: 'Switch workspace' }));
		const menu = await body.findByRole('menu');
		const scrollArea = menu.querySelector<HTMLElement>('.overflow-y-auto') ?? menu;

		await waitFor(() => {
			expect(menu).toHaveAttribute('data-side', 'top');
			expect(scrollArea.scrollHeight).toBeGreaterThan(scrollArea.clientHeight);
			expect(scrollArea).toHaveAttribute('data-edge-fade-bottom');
			expect(menu.getBoundingClientRect().top).toBeGreaterThanOrEqual(0);
			expect(menu.getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight);
		});

		await waitFor(() => expect(menu).toHaveFocus());
		await userEvent.keyboard('{End}');
		const lastItem = body.getByRole('menuitem', { name: 'Workspace 40' });
		await waitFor(() => {
			expect(lastItem).toHaveFocus();
			expect(scrollArea.scrollTop).toBeGreaterThan(0);
			expect(scrollArea).toHaveAttribute('data-edge-fade-top');
			expect(scrollArea).not.toHaveAttribute('data-edge-fade-bottom');
			expect(lastItem.getBoundingClientRect().bottom).toBeLessThanOrEqual(menu.getBoundingClientRect().bottom);
		});
	}),
};
