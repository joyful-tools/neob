import { UserCircleIcon } from '@phosphor-icons/react';
import { MotionGlobalConfig } from 'motion/react';
import { useState } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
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
	expect(style.borderTopWidth).toBe('1px');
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

function expectSegmentedLabels(list: HTMLElement) {
	const indicator = within(list).getByRole('presentation', { hidden: true });
	const selectedColor = getComputedStyle(indicator).color;
	expect(getComputedStyle(indicator).overflow).toBe('hidden');
	expect(indicator.querySelectorAll('[id], [role="tab"], [tabindex]')).toHaveLength(0);
	expect(indicator.querySelector('[inert][aria-hidden="true"]')).toBeInTheDocument();
	for (const tab of within(list).getAllByRole('tab')) {
		const name = tab.textContent;
		if (!name) throw new Error('Expected a tab label');
		const label = within(tab).getByText(name);
		const selectedLabel = within(indicator).getByText(name);
		const bounds = label.getBoundingClientRect();
		const selectedBounds = selectedLabel.getBoundingClientRect();
		expect(selectedBounds.left).toBeCloseTo(bounds.left, 1);
		expect(selectedBounds.top).toBeCloseTo(bounds.top, 1);
		expect(selectedBounds.width).toBeCloseTo(bounds.width, 1);
		expect(selectedBounds.height).toBeCloseTo(bounds.height, 1);
		expect(getComputedStyle(selectedLabel).color).toBe(selectedColor);
		expect(getComputedStyle(tab).color).not.toBe(selectedColor);
		expect(
			tab.getAnimations().filter((animation) => animation instanceof CSSTransition && animation.transitionProperty === 'color'),
		).toHaveLength(0);
	}
}

export const Segmented: Story = {
	parameters: {
		docs: {
			description: {
				story:
					'Switch account panels with a raised sliding indicator. Reset fades out the highlight and selected text together; the next choice fades both back in. Later choices reveal the selected text color as the highlight moves. Try the dark theme to see the contrast.',
			},
		},
	},
	args: {
		initialValue: 'account',
		listVariant: 'segmented',
	},
	render: (args) => {
		const [value, setValue] = useState<string | null>(args.initialValue);
		return (
			<div className="flex w-max flex-col items-center gap-5">
				<Tabs
					value={value}
					action={(nextValue) => {
						setValue(nextValue);
						action('tabs-segmented-change')(nextValue);
					}}
				>
					<Tabs.List variant={args.listVariant}>
						<Tabs.Trigger value="account">
							<span className="flex items-center gap-1">
								<UserCircleIcon aria-hidden="true" className="size-4" />
								<span>Account</span>
							</span>
						</Tabs.Trigger>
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
		await step('Show the initial selection immediately without an intro animation', async () => {
			const list = canvas.getByRole('tablist');
			const indicator = within(list).getByRole('presentation', { hidden: true });
			expect(indicator, 'Initial segmented indicator should be active').toHaveAttribute('data-active');
			expect(getComputedStyle(indicator).opacity, 'Initial segmented indicator should already be opaque').toBe('1');
			expect(getComputedStyle(indicator).visibility).toBe('visible');
			expect(indicator.getAnimations({ subtree: true }), 'Initial segmented indicator should have no running animations').toHaveLength(0);
			expectSegmentedHighlight(list);
			expectAnchoredFinish(list);
			expectSegmentedLabels(list);
		});
		await userEvent.click(canvas.getByRole('tab', { name: 'Password' }));
		await expect(canvas.getByText('Change your password details here.')).toBeInTheDocument();
		await step('Move the highlight without moving or scaling its finish', async () => {
			const list = canvas.getByRole('tablist');
			const indicator = within(list).getByRole('presentation', { hidden: true });
			for (const animation of indicator.getAnimations({ subtree: true })) animation.finish();
			expectSegmentedHighlight(list);
			expectAnchoredFinish(list);
			expectSegmentedLabels(list);
			await userEvent.click(canvas.getByRole('tab', { name: 'A very long option' }));
			const animations = indicator.getAnimations({ subtree: true });
			expect(animations.some((animation) => animation instanceof CSSTransition && animation.transitionProperty === 'left')).toBe(true);
			expect(animations.some((animation) => animation instanceof CSSTransition && animation.transitionProperty === 'opacity')).toBe(false);
			for (const animation of animations) {
				animation.pause();
				animation.currentTime = 25;
			}
			expectAnchoredFinish(list);
			expectSegmentedLabels(list);
			const mask = indicator.getBoundingClientRect();
			const label = within(indicator).getByText('A very long option').getBoundingClientRect();
			expect(mask.right).toBeGreaterThan(label.left);
			expect(mask.right).toBeLessThan(label.right);
			for (const animation of indicator.getAnimations({ subtree: true })) animation.finish();
			expectSegmentedHighlight(list);
			expectAnchoredFinish(list);
			expectSegmentedLabels(list);
		});
		await step('Keep the outline with the fill during touch navigation', async () => {
			if (!('__vitest_browser__' in globalThis)) return;
			const { cdp, page } = await import('vite-plus/test/browser');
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
						expectSegmentedLabels(list);
					});
				}
			} finally {
				await session.send('Emulation.setTouchEmulationEnabled', { enabled: false });
				await page.viewport(originalSize.width, originalSize.height);
			}
		});
		await step('Fade the selection and its text out and back in together', async () => {
			const list = canvas.getByRole('tablist');
			const previousIndicator = within(list).getByRole('presentation', { hidden: true });
			for (const animation of previousIndicator.getAnimations({ subtree: true })) animation.finish();
			const previousBounds = previousIndicator.getBoundingClientRect();
			await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
			expect(previousIndicator).toBeInTheDocument();
			const fadeOut = previousIndicator
				.getAnimations()
				.find((animation) => animation instanceof CSSTransition && animation.transitionProperty === 'opacity');
			if (!fadeOut) throw new Error('Expected the highlight and selected text to fade out together');
			expect(fadeOut.effect?.getTiming().duration).toBe(120);
			fadeOut.pause();
			fadeOut.currentTime = 60;
			expect(Number.parseFloat(getComputedStyle(previousIndicator).opacity)).toBeGreaterThan(0);
			expect(Number.parseFloat(getComputedStyle(previousIndicator).opacity)).toBeLessThan(1);
			expect(previousIndicator.getBoundingClientRect().left).toBeCloseTo(previousBounds.left, 1);
			expectSegmentedLabels(list);
			for (const animation of previousIndicator.getAnimations({ subtree: true })) animation.finish();
			expect(getComputedStyle(previousIndicator).opacity, 'The cleared selection finishes fading out').toBe('0');
			expect(getComputedStyle(previousIndicator).visibility).toBe('hidden');
			expect(within(list).getAllByRole('tab')).toHaveLength(3);
			await userEvent.click(canvas.getByRole('tab', { name: 'Password' }));
			const indicator = within(list).getByRole('presentation', { hidden: true });
			const fade = indicator
				.getAnimations()
				.find((animation) => animation instanceof CSSTransition && animation.transitionProperty === 'opacity');
			if (!fade) throw new Error('Expected the initial highlight and selected text to fade in together');
			expect(fade.effect?.getTiming().duration).toBe(120);
			fade.pause();
			fade.currentTime = 0;
			expect(getComputedStyle(indicator).opacity, 'The new selection starts transparent').toBe('0');
			expectSegmentedHighlight(list);
			expectSegmentedLabels(list);
			fade.currentTime = 60;
			const opacity = Number.parseFloat(getComputedStyle(indicator).opacity);
			expect(opacity).toBeGreaterThan(0);
			expect(opacity).toBeLessThan(1);
			const label = within(indicator).getByText('Password');
			expect(label.closest('[data-segmented-indicator]')).toBe(indicator);
			expect(getComputedStyle(label).opacity).toBe('1');
			expect(
				indicator
					.getAnimations({ subtree: true })
					.filter((animation) => animation instanceof CSSTransition && animation.transitionProperty === 'opacity'),
			).toEqual([fade]);
			fade.finish();
			expect(getComputedStyle(indicator).opacity).toBe('1');
			await waitFor(() => expectSegmentedLabels(list));
		});
		await step('Resume the shared fade when a new selection interrupts clearing', async () => {
			const list = canvas.getByRole('tablist');
			const indicator = within(list).getByRole('presentation', { hidden: true });
			await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
			const exit = indicator
				.getAnimations()
				.find((animation) => animation instanceof CSSTransition && animation.transitionProperty === 'opacity');
			if (!exit) throw new Error('Expected the selection to start fading out');
			exit.pause();
			exit.currentTime = 60;
			const opacity = Number.parseFloat(getComputedStyle(indicator).opacity);
			await userEvent.click(canvas.getByRole('tab', { name: 'Account' }));
			expect(within(list).getByRole('presentation', { hidden: true })).toBe(indicator);
			const entry = indicator
				.getAnimations()
				.find((animation) => animation instanceof CSSTransition && animation.transitionProperty === 'opacity');
			if (!entry) throw new Error('Expected the new selection to resume fading in');
			entry.pause();
			entry.currentTime = 0;
			expect(Number.parseFloat(getComputedStyle(indicator).opacity)).toBeCloseTo(opacity, 3);
			expectSegmentedHighlight(list);
			expectSegmentedLabels(list);
			entry.finish();
			expect(getComputedStyle(indicator).opacity).toBe('1');
		});
		await step('Show the initial selection immediately with reduced motion', async () => {
			if (!('__vitest_browser__' in globalThis)) return;
			const { cdp } = await import('vite-plus/test/browser');
			const session = cdp();
			try {
				await session.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
				await waitFor(() => expect(globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches).toBe(true));
				await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
				const list = canvas.getByRole('tablist');
				const emptyIndicator = within(list).getByRole('presentation', { hidden: true });
				expect(emptyIndicator).not.toHaveAttribute('data-active');
				expect(getComputedStyle(emptyIndicator).transitionProperty).toBe('none');
				expect(emptyIndicator.getAnimations()).toHaveLength(0);
				expect(getComputedStyle(emptyIndicator).opacity, 'Reduced motion clears the selection immediately').toBe('0');
				expect(getComputedStyle(emptyIndicator).visibility).toBe('hidden');
				await userEvent.click(canvas.getByRole('tab', { name: 'Account' }));
				const indicator = within(list).getByRole('presentation', { hidden: true });
				expect(getComputedStyle(indicator).opacity).toBe('1');
				expect(
					indicator.getAnimations().filter((animation) => animation instanceof CSSTransition && animation.transitionProperty === 'opacity'),
				).toHaveLength(0);
				expectSegmentedHighlight(list);
				expectSegmentedLabels(list);
			} finally {
				await session.send('Emulation.setEmulatedMedia', { features: [] });
			}
		});
		await step('Keep the text mask aligned when movement is reversed in RTL', async () => {
			const list = canvas.getByRole('tablist');
			const initialDirection = list.dir;
			try {
				list.dir = 'rtl';
				await userEvent.click(canvas.getByRole('tab', { name: 'Password' }));
				const indicator = within(list).getByRole('presentation', { hidden: true });
				for (const name of ['A very long option', 'Account', 'Password']) {
					await userEvent.click(canvas.getByRole('tab', { name }));
					for (const animation of indicator.getAnimations({ subtree: true })) {
						animation.pause();
						animation.currentTime = 20;
					}
					expectSegmentedLabels(list);
					expectAnchoredFinish(list);
				}
				for (const animation of indicator.getAnimations({ subtree: true })) animation.finish();
				expectSegmentedHighlight(list);
			} finally {
				list.dir = initialDirection;
				await userEvent.click(canvas.getByRole('tab', { name: 'Account' }));
			}
			await waitFor(() => {
				expectSegmentedHighlight(list);
				expectSegmentedLabels(list);
			});
		});
		await step('Skip intro animation for implicit initial tab and fade in when starting unselected', async () => {
			const host = document.createElement('div');
			canvasElement.append(host);
			const root = createRoot(host);
			try {
				flushSync(() => {
					root.render(
						<Tabs>
							<Tabs.List variant="segmented">
								<Tabs.Trigger value="first">First</Tabs.Trigger>
								<Tabs.Trigger value="second">Second</Tabs.Trigger>
							</Tabs.List>
						</Tabs>,
					);
				});
				const implicitList = within(host).getByRole('tablist');
				const implicitIndicator = within(implicitList).getByRole('presentation', { hidden: true });
				expect(implicitIndicator, 'Implicit segmented indicator should be active').toHaveAttribute('data-active');
				expect(getComputedStyle(implicitIndicator).opacity, 'Implicit segmented indicator should already be opaque').toBe('1');
				expect(implicitIndicator.getAnimations({ subtree: true })).toHaveLength(0);

				flushSync(() => {
					root.render(
						<Tabs key="unselected" defaultValue={null}>
							<Tabs.List variant="segmented">
								<Tabs.Trigger value="first">First</Tabs.Trigger>
								<Tabs.Trigger value="second">Second</Tabs.Trigger>
							</Tabs.List>
						</Tabs>,
					);
				});
				await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
				const unselectedList = within(host).getByRole('tablist');
				const unselectedIndicator = within(unselectedList).getByRole('presentation', { hidden: true });
				expect(unselectedIndicator).not.toHaveAttribute('data-active');
				expect(getComputedStyle(unselectedIndicator).opacity).toBe('0');
				await userEvent.click(within(unselectedList).getByRole('tab', { name: 'Second' }));
				const fade = unselectedIndicator
					.getAnimations()
					.find((animation) => animation instanceof CSSTransition && animation.transitionProperty === 'opacity');
				if (!fade) throw new Error('Expected unselected-to-selected transition to fade in');
				expect(fade.effect?.getTiming().duration).toBe(120);
				fade.finish();
				expect(getComputedStyle(unselectedIndicator).opacity).toBe('1');
			} finally {
				root.unmount();
				host.remove();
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
	play: guardPlay(async ({ canvasElement, step }) => {
		const canvas = within(canvasElement);
		await step('Show the initial subtle indicator immediately without an intro animation', async () => {
			const selectedTab = canvas.getByRole('tab', { selected: true });
			const indicator = selectedTab.querySelector<HTMLElement>('.bg-primary');
			if (!indicator) throw new Error('Expected subtle active indicator');
			expect(getComputedStyle(indicator).opacity, 'Initial subtle indicator should already be opaque').toBe('1');
			expect(getComputedStyle(indicator).transform).toBe('none');
		});
		await step('Skip intro animation for implicit initial tab in subtle variant', async () => {
			const previousSkipAnimations = MotionGlobalConfig.skipAnimations;
			const host = document.createElement('div');
			canvasElement.append(host);
			const root = createRoot(host);
			try {
				MotionGlobalConfig.skipAnimations = false;
				flushSync(() => {
					root.render(
						<Tabs>
							<Tabs.List variant="subtle">
								<Tabs.Trigger value="first">First</Tabs.Trigger>
								<Tabs.Trigger value="second">Second</Tabs.Trigger>
							</Tabs.List>
						</Tabs>,
					);
				});
				const selectedTab = within(host).getByRole('tab', { selected: true });
				const indicator = selectedTab.querySelector<HTMLElement>('.bg-primary');
				if (!indicator) throw new Error('Expected subtle active indicator');
				expect(getComputedStyle(indicator).opacity, 'Implicit subtle indicator should already be opaque').toBe('1');
				expect(getComputedStyle(indicator).transform).toBe('none');
			} finally {
				root.unmount();
				host.remove();
				MotionGlobalConfig.skipAnimations = previousSkipAnimations;
			}
		});
		await userEvent.click(canvas.getByRole('tab', { name: 'A very long option' }));
		await expect(canvas.getByText('Manage your system preferences here.')).toBeInTheDocument();
	}),
};
