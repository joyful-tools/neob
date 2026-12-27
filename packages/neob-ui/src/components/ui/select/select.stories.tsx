import { ComponentProps, ReactNode, useState } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { action } from 'storybook/actions';
import { expect, fireEvent, userEvent, waitFor, within } from 'storybook/test';

import { guardPlay } from '@/lib/storybook-interactions';

import { Select } from './select';

import type { Meta, StoryObj } from '@storybook/react-vite';

type SelectStoryProperties = {
	initialValue?: string;
	placeholder?: string;
	'aria-label'?: string;
	label?: ReactNode;
	description?: ReactNode;
	disabled?: boolean;
	items?: ComponentProps<typeof Select>['items'];
};

const meta = {
	title: 'Inputs/Select',
	component: Select,
	parameters: {
		docs: {
			description: {
				component:
					'Select offers a choice from a fixed list without text search. Supply items for data-driven options or compose Option, Group, and GroupLabel for custom structure.',
			},
		},
		layout: 'centered',
	},
	tags: ['autodocs'],
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<SelectStoryProperties>;

export const Default: Story = {
	parameters: { docs: { description: { story: 'Choose a fruit from a controlled select.' } } },
	args: {
		initialValue: 'apple',
		placeholder: 'Select a fruit',
		'aria-label': 'Fruit selection',
	},
	render: (args) => {
		const [val, setVal] = useState(args.initialValue ?? '');
		return (
			<div className="flex min-h-80 w-64 items-center">
				<Select
					placeholder={args.placeholder}
					aria-label={args['aria-label']}
					value={val}
					action={(value) => {
						setVal(typeof value === 'string' ? value : '');
						action('select-default-change')(value);
					}}
				>
					<Select.Option value="apple">Apple</Select.Option>
					<Select.Option value="banana">Banana</Select.Option>
					<Select.Option value="blueberry">Blueberry</Select.Option>
					<Select.Option value="strawberry">Strawberry</Select.Option>
				</Select>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement, step }) => {
		const canvas = within(canvasElement);
		const select = canvas.getByRole('combobox', { name: /fruit selection/i });
		const body = within(document.body);
		await expect(select).toHaveTextContent('Apple');
		await step('Expand the control into its menu without stretching the options', async () => {
			const originalMatchMedia = globalThis.matchMedia;
			globalThis.matchMedia = (query: string) => {
				const result = originalMatchMedia.call(globalThis, query);
				if (query === '(prefers-reduced-motion: reduce)') Object.defineProperty(result, 'matches', { value: false, configurable: true });
				return result;
			};
			const observer = new MutationObserver(() => {
				const popup = document.querySelector<HTMLElement>('[data-select-morph]');
				if (!popup) return;
				for (const animation of popup.getAnimations({ subtree: true })) {
					animation.pause();
					animation.currentTime = 0;
				}
				observer.disconnect();
			});
			observer.observe(document.body, { attributes: true, subtree: true, attributeFilter: ['data-select-morph'] });
			try {
				const triggerBounds = select.getBoundingClientRect();
				const triggerLabel = select.querySelector<HTMLElement>('[data-select-value]');
				if (!triggerLabel) throw new Error('Expected a Select value.');
				const triggerLabelBounds = triggerLabel.getBoundingClientRect();
				await userEvent.click(select);
				const list = await body.findByRole('listbox');
				const popup = list.parentElement;
				const surface = popup?.firstElementChild;
				if (!popup || !(surface instanceof HTMLElement)) throw new Error('Expected a Select surface.');
				await waitFor(() => expect(popup).toHaveAttribute('data-select-morph'));
				let animations = popup.getAnimations({ subtree: true });
				expect(animations.length).toBeGreaterThanOrEqual(3);
				for (const animation of animations) {
					animation.pause();
					animation.currentTime = 0;
				}
				const start = surface.getBoundingClientRect();
				expect(start.left).toBeCloseTo(triggerBounds.left, 0);
				expect(start.top).toBeCloseTo(triggerBounds.top, 0);
				expect(start.width).toBeCloseTo(triggerBounds.width, 0);
				expect(start.height).toBeCloseTo(triggerBounds.height, 0);
				expect(getComputedStyle(select).visibility).toBe('hidden');
				expect(getComputedStyle(popup).opacity).toBe('1');
				expect(getComputedStyle(list).opacity).toBe('1');
				const option = within(list).getByRole('option', { name: 'Apple' });
				const optionLabel = option.querySelector<HTMLElement>('[data-select-item-text]');
				if (!optionLabel) throw new Error('Expected an option label.');
				const labelStart = optionLabel.getBoundingClientRect();
				expect(labelStart.left).toBeCloseTo(triggerLabelBounds.left, 0);
				expect(labelStart.top + labelStart.height / 2).toBeCloseTo(triggerLabelBounds.top + triggerLabelBounds.height / 2, 0);
				expect(labelStart.width).toBeCloseTo(triggerLabelBounds.width, 0);
				const optionHeight = option.getBoundingClientRect().height;
				for (const animation of animations) animation.currentTime = 75;
				expect(surface.getBoundingClientRect().height).toBeGreaterThan(triggerBounds.height);
				expect(surface.getBoundingClientRect().height).toBeLessThan(popup.getBoundingClientRect().height);
				expect(option.getBoundingClientRect().height).toBeCloseTo(optionHeight, 2);
				expect(getComputedStyle(list).opacity).toBe('1');
				for (const animation of animations) animation.finish();
				await waitFor(() => expect(popup).not.toHaveAttribute('data-select-morph'));
				await expect(list).toBeVisible();
				await expect(list).not.toHaveAttribute('data-edge-fade-top');
				await expect(list).not.toHaveAttribute('data-edge-fade-bottom');

				fireEvent.keyDown(list, { key: 'Escape' });
				expect(popup).toHaveAttribute('data-ending-style');
				animations = popup.getAnimations({ subtree: true });
				for (const animation of animations) {
					animation.pause();
					animation.currentTime = 150;
				}
				const closingHeight = surface.getBoundingClientRect().height;
				expect(getComputedStyle(list).opacity).toBe('1');
				// Freeze resumed morph animations in the commit microtask before a frame advances height.
				const reopenObserver = new MutationObserver(() => {
					if (!Object.hasOwn(popup.dataset, 'open')) return;
					for (const animation of popup.getAnimations({ subtree: true })) animation.pause();
					reopenObserver.disconnect();
				});
				reopenObserver.observe(popup, { attributes: true, attributeFilter: ['data-open'] });
				try {
					fireEvent.click(select);
					await waitFor(() => expect(popup).toHaveAttribute('data-open'));
					animations = popup.getAnimations({ subtree: true });
					for (const animation of animations) animation.pause();
					expect(surface.getBoundingClientRect().height).toBeCloseTo(closingHeight, 0);
					for (const animation of animations) animation.finish();
				} finally {
					reopenObserver.disconnect();
				}
				await waitFor(() => expect(popup).not.toHaveAttribute('data-select-morph'));
				const closingObserver = new MutationObserver(() => {
					if (!Object.hasOwn(popup.dataset, 'endingStyle')) return;
					for (const animation of popup.getAnimations({ subtree: true })) {
						animation.pause();
						animation.currentTime = 300;
					}
					closingObserver.disconnect();
				});
				closingObserver.observe(popup, { attributes: true, attributeFilter: ['data-ending-style'] });
				try {
					await userEvent.click(within(list).getByRole('option', { name: 'Banana' }));
					animations = popup.getAnimations({ subtree: true });
					for (const animation of animations) {
						animation.pause();
						animation.currentTime = 0;
					}
					const selectedLabel = list.querySelector<HTMLElement>('[aria-selected="true"] [data-select-item-text]');
					if (!selectedLabel) throw new Error('Expected the newly selected label.');
					const closingLabel = selectedLabel.getBoundingClientRect();
					const nextTriggerLabel = triggerLabel.getBoundingClientRect();
					expect(selectedLabel).toHaveTextContent('Banana');
					expect(closingLabel.left).toBeCloseTo(nextTriggerLabel.left, 0);
					expect(closingLabel.top + closingLabel.height / 2).toBeCloseTo(nextTriggerLabel.top + nextTriggerLabel.height / 2, 0);
					expect(closingLabel.width).toBeCloseTo(nextTriggerLabel.width, 0);
					for (const animation of animations) animation.finish();
				} finally {
					closingObserver.disconnect();
				}
				await waitFor(() => expect(list).not.toBeVisible());
				await expect(select).toHaveTextContent('Banana');
				await waitFor(() => expect(select).toHaveFocus());
				await expect(select).toBeVisible();
			} finally {
				observer.disconnect();
				globalThis.matchMedia = originalMatchMedia;
			}
		});
		await step('Show an initially open select immediately without an intro morph animation', async () => {
			const host = document.createElement('div');
			canvasElement.append(host);
			const root = createRoot(host);
			try {
				flushSync(() => {
					root.render(
						<Select defaultOpen defaultValue="apple" aria-label="Initially open fruit selection">
							<Select.Option value="apple">Apple</Select.Option>
							<Select.Option value="banana">Banana</Select.Option>
						</Select>,
					);
				});
				const list = await body.findByRole('listbox', { name: /initially open fruit selection/i });
				const popup = list.parentElement;
				const surface = popup?.firstElementChild;
				if (!popup || !(surface instanceof HTMLElement)) throw new Error('Expected Select popup.');
				await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
				expect(popup).not.toHaveAttribute('data-select-morph');
				expect(popup).not.toHaveAttribute('data-starting-style');
				expect(popup.getAnimations()).toHaveLength(0);
				expect(surface.getAnimations()).toHaveLength(0);
				expect(list.getAnimations()).toHaveLength(0);
				expect(getComputedStyle(popup).opacity).toBe('1');
			} finally {
				root.unmount();
				host.remove();
			}
		});
	}),
};

export const Disabled: Story = {
	parameters: { docs: { description: { story: 'Display a selected value in an unavailable field.' } } },
	args: {
		initialValue: 'banana',
		disabled: true,
		placeholder: 'Select a fruit',
		'aria-label': 'Disabled fruit selection',
	},
	render: (args) => {
		return (
			<div className="w-64">
				<Select defaultValue={args.initialValue} disabled={args.disabled} placeholder={args.placeholder} aria-label={args['aria-label']}>
					<Select.Option value="apple">Apple</Select.Option>
					<Select.Option value="banana">Banana</Select.Option>
				</Select>
			</div>
		);
	},
};

export const ViewportEdges: StoryObj<typeof Select> = {
	parameters: {
		controls: { disable: true },
		layout: 'fullscreen',
		docs: {
			story: { inline: false, height: '480px' },
			description: {
				story: 'The middle control expands into its menu. Controls near the viewport edges open a separate menu to preserve room.',
			},
		},
	},
	render: () => (
		<div className="flex min-h-dvh flex-col items-center justify-between p-2">
			{['Top edge', 'Middle', 'Bottom edge'].map((label) => (
				<div key={label} className="w-64">
					<Select
						aria-label={label}
						defaultValue="apple"
						items={{ apple: 'Apple', banana: 'Banana', blueberry: 'Blueberry', strawberry: 'Strawberry' }}
					/>
				</div>
			))}
		</div>
	),
	play: guardPlay(async ({ canvasElement, step }) => {
		const canvas = within(canvasElement);
		const body = within(document.body);
		await step('Respect the space around the control', async () => {
			for (const [label, side] of [
				['Top edge', 'bottom'],
				['Middle', 'none'],
				['Bottom edge', 'top'],
			]) {
				const trigger = canvas.getByRole('combobox', { name: label });
				await userEvent.click(trigger);
				const list = await body.findByRole('listbox', { name: label });
				const popup = list.parentElement;
				if (!popup) throw new Error('Expected a Select popup.');
				await waitFor(() => {
					expect(popup).toHaveAttribute('data-side', side);
					const bounds = popup.getBoundingClientRect();
					expect(bounds.top).toBeGreaterThanOrEqual(0);
					expect(bounds.bottom).toBeLessThanOrEqual(document.documentElement.clientHeight);
				});
				if (side !== 'none') await expect(trigger).toBeVisible();
				if (side === 'none' && globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches) {
					await expect(popup).not.toHaveAttribute('data-select-morph');
					expect(popup.getAnimations()).toHaveLength(0);
				}
				await userEvent.keyboard('{Escape}');
				await waitFor(() => expect(list).not.toBeVisible());
				await waitFor(() => expect(trigger).toHaveFocus());
			}
		});
		await step('Keep the separate menu for touch input', async () => {
			if (!('__vitest_browser__' in globalThis)) return;
			const { cdp } = await import('vite-plus/test/browser');
			const session = cdp();
			const trigger = canvas.getByRole('combobox', { name: 'Middle' });
			try {
				await session.send('Emulation.setTouchEmulationEnabled', { enabled: true });
				const bounds = trigger.getBoundingClientRect();
				await session.send('Input.dispatchTouchEvent', {
					type: 'touchStart',
					touchPoints: [{ x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 }],
				});
				await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
				const list = await body.findByRole('listbox', { name: 'Middle' });
				const popup = list.parentElement;
				if (!popup) throw new Error('Expected a Select popup.');
				await waitFor(() => expect(popup).not.toHaveAttribute('data-side', 'none'));
				await expect(popup).not.toHaveAttribute('data-select-morph');
				await expect(trigger).toBeVisible();
				await userEvent.keyboard('{Escape}');
				await waitFor(() => expect(list).not.toBeVisible());
			} finally {
				await session.send('Emulation.setTouchEmulationEnabled', { enabled: false });
			}
		});
	}),
};

export const ScrollingOptions: StoryObj<typeof Select> = {
	parameters: { controls: { disable: true }, docs: { description: { story: 'Browse a long option list within a bounded popup.' } } },
	render: () => (
		<div className="w-64">
			<Select
				aria-label="Scrolling options"
				placeholder="Choose an option"
				items={Array.from({ length: 40 }, (_, index) => ({ value: `option-${index}`, label: `Option ${index + 1}` }))}
			/>
		</div>
	),
	play: guardPlay(async ({ canvasElement }) => {
		const trigger = within(canvasElement).getByRole('combobox', { name: 'Scrolling options' });
		await userEvent.click(trigger);
		const list = await within(document.body).findByRole('listbox');
		await waitFor(() => expect(list).toHaveAttribute('data-edge-fade-bottom'));
		await expect(list).not.toHaveAttribute('data-edge-fade-top');
		list.scrollTop = list.scrollHeight / 2;
		await waitFor(() => expect(list).toHaveAttribute('data-edge-fade-top'));
		list.scrollTop = list.scrollHeight;
		await waitFor(() => expect(list).not.toHaveAttribute('data-edge-fade-bottom'));
		await userEvent.click(within(list).getByRole('option', { name: 'Option 40' }));
		await expect(trigger).toHaveTextContent('Option 40');
	}),
};

export const ItemsProp: Story = {
	parameters: { docs: { description: { story: 'Build options from data, including an unavailable option.' } } },
	args: {
		initialValue: 'apple',
		placeholder: 'Select a fruit',
		'aria-label': 'Fruit selection items',
		items: {
			apple: 'Apple',
			banana: 'Banana',
			blueberry: { label: 'Blueberry', disabled: true },
			strawberry: 'Strawberry',
		},
	},
	render: (args) => {
		const [val, setVal] = useState(args.initialValue ?? '');
		return (
			<div className="w-64">
				<Select
					placeholder={args.placeholder}
					aria-label={args['aria-label']}
					items={args.items}
					value={val}
					action={(value) => {
						setVal(typeof value === 'string' ? value : '');
						action('select-items-prop-change')(value);
					}}
				/>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const select = canvas.getByRole('combobox', { name: /fruit selection items/i });
		await userEvent.click(select);
		const body = within(document.body);
		await userEvent.click(await body.findByRole('option', { name: 'Strawberry' }));
		await expect(select).toHaveTextContent(/strawberry/i);
	}),
};

export const Labeled: Story = {
	parameters: { docs: { description: { story: 'Add a visible label and explanation to a choice.' } } },
	args: {
		initialValue: 'apple',
		label: 'Fruit Selection',
		description: 'Choose your favorite fruit from the list.',
		placeholder: 'Select a fruit',
	},
	render: (args) => {
		const [val, setVal] = useState(args.initialValue ?? '');
		return (
			<div className="w-64">
				<Select
					label={args.label}
					description={args.description}
					placeholder={args.placeholder}
					value={val}
					action={(value) => {
						setVal(typeof value === 'string' ? value : '');
						action('select-labeled-change')(value);
					}}
				>
					<Select.Option value="apple">Apple</Select.Option>
					<Select.Option value="banana">Banana</Select.Option>
					<Select.Option value="blueberry">Blueberry</Select.Option>
					<Select.Option value="strawberry">Strawberry</Select.Option>
				</Select>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const select = canvas.getByRole('combobox', { name: /fruit selection/i });
		await userEvent.click(select);
		const body = within(document.body);
		await userEvent.click(await body.findByRole('option', { name: 'Strawberry' }));
		await expect(select).toHaveTextContent(/strawberry/i);
	}),
};

export const Groups: Story = {
	parameters: { docs: { description: { story: 'Separate system and custom theme choices with labeled groups.' } } },
	args: {
		initialValue: 'light',
		placeholder: 'Select a theme',
		'aria-label': 'Theme selection',
	},
	render: (args) => {
		return (
			<div className="w-64">
				<Select defaultValue={args.initialValue} placeholder={args.placeholder} aria-label={args['aria-label']}>
					<Select.Group>
						<Select.GroupLabel>System Theme</Select.GroupLabel>
						<Select.Option value="system">Follow System</Select.Option>
					</Select.Group>
					<Select.Separator />
					<Select.Group>
						<Select.GroupLabel>Custom Themes</Select.GroupLabel>
						<Select.Option value="light">Light Theme</Select.Option>
						<Select.Option value="dark">Dark Theme</Select.Option>
						<Select.Option value="gold">Gold Theme</Select.Option>
					</Select.Group>
				</Select>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const select = canvas.getByRole('combobox', { name: /theme selection/i });
		await expect(select).toHaveTextContent('Light Theme');
		await userEvent.click(select);
		const body = within(document.body);
		await userEvent.click(await body.findByRole('option', { name: 'Dark Theme' }));
		await expect(select).toHaveTextContent('Dark Theme');
	}),
};
