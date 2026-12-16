import { useState } from 'react';
import { action } from 'storybook/actions';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { Button } from '@/components/ui/button';
import { guardPlay } from '@/lib/storybook-interactions';

import { Tabs } from './tabs';

import type { Meta, StoryObj } from '@storybook/react-vite';

type TabsStoryProperties = {
	initialValue: string;
	listVariant: 'segmented' | 'subtle';
};

const meta = {
	title: 'Navigation/Tabs',
	component: Tabs,
	parameters: {
		docs: {
			description: {
				component:
					'Tabs switches between related panels. Compose List, Trigger, and Content with matching values; use value and action when the selected panel is controlled.',
			},
		},
		layout: 'centered',
	},
	tags: ['autodocs'],
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<TabsStoryProperties>;

function expectSegmentedHighlight(list: HTMLElement) {
	const indicator = within(list).getByRole('presentation', { hidden: true });
	const selected = within(list).getByRole('tab', { selected: true }).getBoundingClientRect();
	const bounds = indicator.getBoundingClientRect();
	const style = getComputedStyle(indicator);
	expect(style.borderTopWidth).toBe('2px');
	expect(style.borderTopStyle).toBe('solid');
	expect(bounds.left).toBeCloseTo(selected.left + 2, 1);
	expect(bounds.top).toBeCloseTo(selected.top + 2, 1);
	expect(bounds.width).toBeCloseTo(selected.width - 4, 1);
	expect(bounds.height).toBeCloseTo(selected.height - 4, 1);
}

function expectAnchoredFinish(list: HTMLElement) {
	const indicator = within(list).getByRole('presentation', { hidden: true });
	const bounds = indicator.getBoundingClientRect();
	const style = getComputedStyle(indicator);
	expect(bounds.left + Number.parseFloat(style.backgroundPositionX)).toBeCloseTo(
		list.getBoundingClientRect().left + list.clientLeft - list.scrollLeft,
		1,
	);
	expect(bounds.top + Number.parseFloat(style.backgroundPositionY)).toBeCloseTo(
		list.getBoundingClientRect().top + list.clientTop - list.scrollTop,
		1,
	);
	expect(style.backgroundSize).toContain(`${list.scrollWidth}px ${list.scrollHeight}px`);
	expect(style.transform).toBe('none');
}

export const Segmented: Story = {
	parameters: { docs: { description: { story: 'Switch account panels with a raised sliding indicator.' } } },
	args: {
		initialValue: 'account',
		listVariant: 'segmented',
	},
	render: (args) => {
		const [value, setValue] = useState<string | null>(args.initialValue);
		return (
			<div className="flex w-96 flex-col items-center gap-5">
				<Tabs
					value={value}
					action={(nextValue) => {
						setValue(nextValue);
						action('tabs-segmented-change')(nextValue);
					}}
				>
					<Tabs.List variant={args.listVariant}>
						<Tabs.Trigger value="account">Account</Tabs.Trigger>
						<Tabs.Trigger value="password">Password</Tabs.Trigger>
						<Tabs.Trigger value="settings">A very long option</Tabs.Trigger>
					</Tabs.List>
					<Tabs.Content value="account" className="py-4">
						<p className="text-sm font-medium text-muted-foreground">Make changes to your account here.</p>
					</Tabs.Content>
					<Tabs.Content value="password" className="py-4">
						<p className="text-sm font-medium text-muted-foreground">Change your password details here.</p>
					</Tabs.Content>
					<Tabs.Content value="settings" className="py-4">
						<p className="text-sm font-medium text-muted-foreground">Manage your system preferences here.</p>
					</Tabs.Content>
				</Tabs>
				<Button action={() => setValue(null)}>Reset</Button>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement, step }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole('tab', { name: 'Password' }));
		await expect(canvas.getByText('Change your password details here.')).toBeInTheDocument();
		await step('Move the highlight without moving or scaling its finish', async () => {
			const list = canvas.getByRole('tablist');
			const indicator = within(list).getByRole('presentation', { hidden: true });
			for (const animation of indicator.getAnimations({ subtree: true })) animation.finish();
			expectSegmentedHighlight(list);
			expectAnchoredFinish(list);
			await userEvent.click(canvas.getByRole('tab', { name: 'A very long option' }));
			for (const animation of indicator.getAnimations()) {
				animation.pause();
				animation.currentTime = 100;
			}
			expectAnchoredFinish(list);
			for (const animation of indicator.getAnimations({ subtree: true })) animation.finish();
			expectSegmentedHighlight(list);
			expectAnchoredFinish(list);
		});
		await step('Keep the outline with the fill during touch navigation', async () => {
			if (!('__vitest_browser__' in globalThis)) return;
			const { cdp, page } = await import('vitest/browser');
			const session = cdp();
			const originalSize = { width: window.innerWidth, height: window.innerHeight };
			const list = canvas.getByRole('tablist');
			try {
				await session.send('Emulation.setTouchEmulationEnabled', { enabled: true });
				await page.viewport(390, 844);
				for (const name of ['Account', 'Password', 'A very long option', 'Account']) {
					const tab = canvas.getByRole('tab', { name });
					const bounds = tab.getBoundingClientRect();
					await session.send('Input.dispatchTouchEvent', {
						type: 'touchStart',
						touchPoints: [{ x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 }],
					});
					await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
					await waitFor(() => {
						expect(tab).toHaveAttribute('aria-selected', 'true');
						expectSegmentedHighlight(list);
						expectAnchoredFinish(list);
					});
				}
			} finally {
				await session.send('Emulation.setTouchEmulationEnabled', { enabled: false });
				await page.viewport(originalSize.width, originalSize.height);
			}
		});
	}),
};

export const Subtle: Story = {
	parameters: { docs: { description: { story: 'Use a quieter tab strip for settings content.' } } },
	args: {
		initialValue: 'account',
		listVariant: 'subtle',
	},
	render: (args) => {
		const [value, setValue] = useState<string | null>(args.initialValue);
		return (
			<div className="w-96">
				<Tabs
					value={value}
					action={(nextValue) => {
						setValue(nextValue);
						action('tabs-subtle-change')(nextValue);
					}}
				>
					<Tabs.List variant={args.listVariant}>
						<Tabs.Trigger value="account">Account</Tabs.Trigger>
						<Tabs.Trigger value="password">Password</Tabs.Trigger>
						<Tabs.Trigger value="settings">A very long option</Tabs.Trigger>
					</Tabs.List>
					<Tabs.Content value="account" className="py-4">
						<p className="text-sm font-medium text-muted-foreground">Make changes to your account here.</p>
					</Tabs.Content>
					<Tabs.Content value="password" className="py-4">
						<p className="text-sm font-medium text-muted-foreground">Change your password details here.</p>
					</Tabs.Content>
					<Tabs.Content value="settings" className="py-4">
						<p className="text-sm font-medium text-muted-foreground">Manage your system preferences here.</p>
					</Tabs.Content>
				</Tabs>
				<Button action={() => setValue(null)}>Reset</Button>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole('tab', { name: 'A very long option' }));
		await expect(canvas.getByText('Manage your system preferences here.')).toBeInTheDocument();
	}),
};
