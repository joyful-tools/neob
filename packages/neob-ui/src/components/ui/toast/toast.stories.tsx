import { toast as sonnerToast } from 'sonner';
import { action } from 'storybook/actions';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { guardPlay } from '@/lib/storybook-interactions';

import { toast } from './toast';
import { Toaster } from './toaster';

import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentProps } from 'react';

type ToastButtonConfiguration = {
	label: string;
	variant: ComponentProps<typeof Button>['variant'];
	color?: ComponentProps<typeof Button>['color'];
	kind: 'custom' | 'success' | 'error' | 'info' | 'warning';
	title: string;
	description?: string;
	actionLabel?: string;
	actionEvent?: string;
};

type ToastStoryProperties = {
	buttons: ToastButtonConfiguration[];
	toaster?: ComponentProps<typeof Toaster>;
};

const meta = {
	title: 'Feedback/Toast',
	tags: ['autodocs'],
	parameters: {
		layout: 'centered',
		// Each preview needs its own toast store and viewport for placement examples.
		docs: {
			description: {
				component:
					'Mount one Toaster for the page and call toast, toast.success, toast.error, toast.info, or toast.warning for transient feedback. Add an action for a useful next step and configure placement on Toaster.',
			},
			story: { inline: false, height: '360px' },
		},
	},
	beforeEach: () => dismissAllToasts,
	decorators: [
		(Story, { args }) => (
			<>
				<Toaster {...args.toaster} />
				<Story />
			</>
		),
	],
} satisfies Meta<ToastStoryProperties>;

export default meta;
type Story = StoryObj<ToastStoryProperties>;

function dismissAllToasts() {
	sonnerToast.dismiss();
}

const showToast = (button: ToastButtonConfiguration) => {
	const options = {
		description: button.description,
		action: button.actionLabel
			? {
					label: button.actionLabel,
					action: () => action(button.actionEvent ?? 'toast-action')(),
				}
			: undefined,
	};

	switch (button.kind) {
		case 'success': {
			toast.success(button.title, options);
			return;
		}
		case 'error': {
			toast.error(button.title, options);
			return;
		}
		case 'info': {
			toast.info(button.title, options);
			return;
		}
		case 'warning': {
			toast.warning(button.title, options);
			return;
		}
		default: {
			toast.custom(button.title, options);
		}
	}
};

async function expectToastLayout(toastElement: HTMLElement) {
	const heading = within(toastElement).getByRole('heading');
	const closeButton = within(toastElement).getByRole('button', { name: 'Close notification' });
	const actionButton = within(toastElement)
		.queryAllByRole('button')
		.find((button) => button !== closeButton);
	const description = toastElement.querySelector('p');
	const content = heading.parentElement;
	if (!content) throw new Error('Expected toast content.');
	await waitFor(() => expect(closeButton).toBeVisible());
	const headingBounds = heading.getBoundingClientRect();
	const closeBounds = closeButton.getBoundingClientRect();
	const contentBounds = content.getBoundingClientRect();
	const rtl = getComputedStyle(content).direction === 'rtl';

	await expect(closeButton.offsetWidth).toBe(40);
	await expect(closeButton.offsetHeight).toBe(40);
	await expect(closeBounds.right).toBeLessThanOrEqual(contentBounds.right - 7.99);
	await expect(closeBounds.top).toBeGreaterThanOrEqual(contentBounds.top + 7.99);
	await expect(closeBounds.bottom).toBeLessThanOrEqual(contentBounds.bottom - 7.99);
	await expect(toastElement.scrollWidth).toBeLessThanOrEqual(toastElement.clientWidth);

	const firstLineCenter = headingBounds.top + Number.parseFloat(getComputedStyle(heading).lineHeight) / 2;
	await (rtl
		? expect(closeBounds.right).toBeLessThanOrEqual(headingBounds.left)
		: expect(closeBounds.left).toBeGreaterThanOrEqual(headingBounds.right));
	await expect(Math.abs(closeBounds.top + closeBounds.height / 2 - firstLineCenter)).toBeLessThanOrEqual(1.01);
	if (!actionButton) return;

	const actionBounds = actionButton.getBoundingClientRect();
	await expect(actionBounds.width).toBeLessThan(contentBounds.width);
	await expect(actionButton.offsetHeight).toBeGreaterThanOrEqual(32);
	await expect(getComputedStyle(actionButton).fontSize).toBe('12px');
	await expect(contentBounds.bottom - actionBounds.bottom).toBeGreaterThanOrEqual(15.99);
	await expect(contentBounds.right - actionBounds.right).toBeGreaterThanOrEqual(15.99);

	// Transformed DOMRects can round a CSS gap just below its whole-pixel value.
	if (description) {
		await expect(actionBounds.top - description.getBoundingClientRect().bottom).toBeGreaterThanOrEqual(11.99);
		return;
	}

	if (actionBounds.top >= headingBounds.bottom) {
		await expect(actionBounds.top - headingBounds.bottom).toBeGreaterThanOrEqual(11.99);
		return;
	}
	await (rtl
		? expect(actionBounds.left).toBeGreaterThanOrEqual(closeBounds.right)
		: expect(actionBounds.right).toBeLessThanOrEqual(closeBounds.left));
	await expect(Math.abs(actionBounds.top + actionBounds.height / 2 - closeBounds.top - closeBounds.height / 2)).toBeLessThanOrEqual(1.01);
	await expect(Math.abs(actionBounds.top + actionBounds.height / 2 - headingBounds.top - headingBounds.height / 2)).toBeLessThanOrEqual(
		1.01,
	);
}

export const AllVariants: Story = {
	parameters: {
		docs: { description: { story: 'Choose a notification tone for neutral updates, success, errors, information, and warnings.' } },
	},
	args: {
		buttons: [
			{ label: 'Default', variant: 'default', kind: 'custom', title: 'Default Toast', description: 'This is a standard notification.' },
			{
				label: 'Success',
				variant: 'default',
				color: 'green',
				kind: 'success',
				title: 'Success!',
				description: 'Your changes have been saved.',
			},
			{ label: 'Error', variant: 'danger', kind: 'error', title: 'Something went wrong', description: 'Please try again later.' },
			{ label: 'Info', variant: 'subtle', kind: 'info', title: 'Did you know?', description: 'You can drag toasts to dismiss them.' },
			{ label: 'Warning', variant: 'default', kind: 'warning', title: 'Careful!', description: 'This action may have side effects.' },
		],
	},
	render: (args) => (
		<div className="flex flex-wrap items-center gap-3">
			{args.buttons.map((button) => (
				<Button key={button.label} variant={button.variant} color={button.color} action={() => showToast(button)}>
					{button.label}
				</Button>
			))}
		</div>
	),
	play: guardPlay(async ({ canvasElement, args, step }) => {
		const canvas = within(canvasElement);
		const body = within(document.body);
		await step('Show each notification variant', async () => {
			for (const button of args.buttons) {
				await userEvent.click(canvas.getByRole('button', { name: button.label }));
				await expect(body.getByRole('heading', { name: button.title })).toBeInTheDocument();
				if (button.description) await expect(body.getByText(button.description)).toBeInTheDocument();
			}
		});
		await step('Dismiss the newest notification', async () => {
			await dismissToast(await getToast(args.buttons.at(-1)?.title ?? ''));
		});
	}),
};

export const WithActions: Story = {
	parameters: { docs: { description: { story: 'Offer a next step alongside a message and description.' } } },
	args: {
		buttons: [
			{
				label: 'Default + Action',
				variant: 'default',
				kind: 'custom',
				title: 'File uploaded',
				description: 'document.pdf has been uploaded successfully.',
				actionLabel: 'Open File',
				actionEvent: 'toast-open-file',
			},
			{
				label: 'Success + Action',
				variant: 'default',
				color: 'green',
				kind: 'success',
				title: 'Team created',
				description: 'Your new team is ready to go.',
				actionLabel: 'Invite Team Members',
				actionEvent: 'toast-invite-team-members',
			},
			{
				label: 'Error + Action',
				variant: 'danger',
				kind: 'error',
				title: 'Connection failed',
				description: 'Could not reach the server.',
				actionLabel: 'Retry',
				actionEvent: 'toast-retry-connection',
			},
		],
	},
	render: (args) => (
		<div className="flex flex-wrap items-center gap-3">
			{args.buttons.map((button) => (
				<Button key={button.label} variant={button.variant} color={button.color} action={() => showToast(button)}>
					{button.label}
				</Button>
			))}
		</div>
	),
	play: guardPlay(async ({ canvasElement, args }) => {
		const canvas = within(canvasElement);
		const body = within(document.body);

		for (const button of args.buttons) {
			if (!button.actionLabel) throw new Error('Expected a toast action label.');
			await userEvent.click(canvas.getByRole('button', { name: button.label }));
			const toastElement = body.getByRole('heading', { name: button.title }).closest('[data-sonner-toast]');
			if (!(toastElement instanceof HTMLElement)) throw new TypeError('Expected a toast notification.');
			await expectToastLayout(toastElement);
			await userEvent.click(within(toastElement).getByRole('button', { name: button.actionLabel }));
			await dismissToast(toastElement);
		}
	}),
};

export const InlineWithActions: Story = {
	...WithActions,
	parameters: {
		docs: {
			description: { story: 'Keep a short action beside a title-only message.' },
		},
	},
	args: {
		buttons: [
			{ label: 'Default + Action', variant: 'default', kind: 'custom', title: 'Archived', actionLabel: 'Undo' },
			{ label: 'Success + Action', variant: 'default', color: 'green', kind: 'success', title: 'Saved', actionLabel: 'View' },
			{ label: 'Error + Action', variant: 'danger', kind: 'error', title: 'Connection lost', actionLabel: 'Retry' },
			{ label: 'Info + Action', variant: 'subtle', kind: 'info', title: 'Update ready', actionLabel: 'Install' },
			{ label: 'Warning + Action', variant: 'default', kind: 'warning', title: 'Unsaved changes', actionLabel: 'Save' },
		],
	},
	play: guardPlay(async ({ canvasElement, args }) => {
		const canvas = within(canvasElement);
		const body = within(document.body);

		for (const button of args.buttons) {
			if (!button.actionLabel) throw new Error('Expected a toast action label.');
			await userEvent.click(canvas.getByRole('button', { name: button.label }));
			const toastElement = body.getByRole('heading', { name: button.title }).closest('[data-sonner-toast]');
			if (!(toastElement instanceof HTMLElement)) throw new TypeError('Expected a toast notification.');

			const actionButton = within(toastElement).getByRole('button', { name: button.actionLabel });
			await expect(toastElement.querySelector('p')).toBeNull();
			await waitFor(() => expect(actionButton).toBeVisible());
			await expect(actionButton.offsetWidth).toBeLessThan(toastElement.clientWidth);
			await expect(toastElement.scrollWidth).toBeLessThanOrEqual(toastElement.clientWidth);
			await expectToastLayout(toastElement);
			await userEvent.click(actionButton);
			await dismissToast(toastElement);
		}
	}),
};

export const LongTitleWithActions: Story = {
	...InlineWithActions,
	parameters: {
		docs: {
			description: {
				story: 'Let longer and localized titles wrap without crowding the action or dismiss button.',
			},
		},
	},
	args: {
		buttons: [
			{
				label: 'Multiline + Action',
				variant: 'danger',
				kind: 'error',
				title: 'Connection timed out. Showing limited messages.',
				actionLabel: 'Retry',
			},
			{
				label: 'Localized + Action',
				variant: 'danger',
				kind: 'error',
				title: 'Anslutningen har avbrutits. Visar begränsade meddelanden.',
				actionLabel: 'Försök igen',
			},
			{
				label: 'Long Action Label',
				variant: 'subtle',
				kind: 'info',
				title: 'Connection restored',
				actionLabel: 'Reconnect to the messaging service',
			},
		],
	},
};

export const Minimal: Story = {
	parameters: { docs: { description: { story: 'Use a title-only message for short acknowledgements.' } } },
	args: {
		buttons: [
			{ label: 'Title Only', variant: 'default', kind: 'custom', title: 'Copied to clipboard' },
			{ label: 'Success Title Only', variant: 'default', color: 'green', kind: 'success', title: 'Saved' },
			{ label: 'Error Title Only', variant: 'danger', kind: 'error', title: 'Failed' },
			{ label: 'Info Title Only', variant: 'subtle', kind: 'info', title: 'Updated' },
			{ label: 'Warning Title Only', variant: 'default', kind: 'warning', title: 'Unsaved changes' },
		],
	},
	render: (args) => (
		<div className="flex flex-wrap items-center gap-3">
			{args.buttons.map((button) => (
				<Button key={button.label} variant={button.variant} color={button.color} action={() => showToast(button)}>
					{button.label}
				</Button>
			))}
		</div>
	),
	play: guardPlay(async ({ canvasElement, args }) => {
		const canvas = within(canvasElement);
		const body = within(document.body);

		for (const button of args.buttons) {
			await userEvent.click(canvas.getByRole('button', { name: button.label }));
			const toastElement = body.getByText(button.title).closest('[data-sonner-toast]');
			if (!(toastElement instanceof HTMLElement)) throw new TypeError('Expected a toast notification.');

			const closeButton = within(toastElement).getByRole('button', { name: 'Close notification' });
			await expect(toastElement.offsetHeight).toBeGreaterThan(0);
			const heading = within(toastElement).getByRole('heading');
			if (heading.offsetHeight <= Number.parseFloat(getComputedStyle(heading).lineHeight)) {
				await expect(toastElement.offsetHeight).toBeLessThanOrEqual(60);
			}
			await expect(closeButton.offsetWidth).toBe(40);
			await expect(closeButton.offsetHeight).toBe(40);
			await expect(toastElement.querySelector('p')).toBeNull();
			await expectToastLayout(toastElement);

			await dismissToast(toastElement);
		}
	}),
};

export const LongContent: Story = {
	parameters: { docs: { description: { story: 'Wrap long copy and an uninterrupted filename inside the notification.' } } },
	args: {
		buttons: [
			{
				label: 'Long notification',
				variant: 'default',
				kind: 'custom',
				title: 'Your workspace changes have been saved and are ready to share with your team',
				description: 'Uploaded workspace-backup-with-a-very-long-unbroken-filename-2026-10-01-final.json successfully.',
				actionLabel: 'View workspace',
			},
		],
	},
	render: (args) => <Button action={() => showToast(args.buttons[0])}>{args.buttons[0].label}</Button>,
	play: guardPlay(async ({ canvasElement, args }) => {
		const canvas = within(canvasElement);
		const body = within(document.body);
		const button = args.buttons[0];
		await userEvent.click(canvas.getByRole('button', { name: button.label }));

		const heading = body.getByRole('heading', { name: button.title });
		const toastElement = heading.closest('[data-sonner-toast]');
		if (!(toastElement instanceof HTMLElement)) throw new TypeError('Expected a toast notification.');

		const closeButton = within(toastElement).getByRole('button', { name: 'Close notification' });
		await expect(toastElement.offsetHeight).toBeGreaterThan(52);
		await expect(toastElement.scrollWidth).toBeLessThanOrEqual(toastElement.clientWidth);
		await expect(heading.getBoundingClientRect().right).toBeLessThanOrEqual(closeButton.getBoundingClientRect().left);
		await expect(within(toastElement).getByRole('button', { name: 'View workspace' })).toBeInTheDocument();
		await expectToastLayout(toastElement);

		await dismissToast(toastElement);
	}),
};

async function resizeTestViewport(width: number, height: number) {
	if (!('__vitest_browser__' in globalThis)) return;
	const { page } = await import('vite-plus/test/browser');
	await page.viewport(width, height);
}

async function getToast(title: string): Promise<HTMLElement> {
	const heading = await within(document.body).findByRole('heading', { name: title });
	const element = heading.closest('[data-sonner-toast]');
	if (!(element instanceof HTMLElement)) throw new TypeError('Expected a toast notification.');
	return element;
}

async function dismissToast(element: HTMLElement) {
	await userEvent.click(within(element).getByRole('button', { name: 'Close notification' }));
	// Sonner schedules two animation frames before its exit timer; parallel previews can delay those frames.
	await waitFor(() => expect(element.isConnected).toBe(false), { timeout: 3000 });
}

async function expectPlacement(
	element: HTMLElement,
	{ left, right, bottom, top }: { left?: number; right?: number; bottom?: number; top?: number } = {},
) {
	await waitFor(() => {
		const bounds = element.getBoundingClientRect();
		expect(bounds.left).toBeGreaterThanOrEqual(0);
		expect(bounds.right).toBeLessThanOrEqual(window.innerWidth);
		expect(bounds.top).toBeGreaterThanOrEqual(0);
		expect(bounds.bottom).toBeLessThanOrEqual(window.innerHeight);
		if (left !== undefined) expect(bounds.left).toBeCloseTo(left, 0);
		if (right !== undefined) expect(window.innerWidth - bounds.right).toBeCloseTo(right, 0);
		if (bottom !== undefined) expect(window.innerHeight - bounds.bottom).toBeCloseTo(bottom, 0);
		if (top !== undefined) expect(bounds.top).toBeCloseTo(top, 0);
	});
}

const mobileButtons: ToastButtonConfiguration[] = [
	{ label: 'Compact action', variant: 'default', kind: 'success', title: 'Saved', actionLabel: 'View' },
	{ label: 'Title only', variant: 'default', kind: 'custom', title: 'Copied to clipboard' },
	{
		label: 'Localized action',
		variant: 'danger',
		kind: 'error',
		title: 'Anslutningen har avbrutits. Visar begränsade meddelanden.',
		actionLabel: 'Anslut till meddelandetjänsten igen',
	},
	{
		label: 'Description only',
		variant: 'default',
		kind: 'warning',
		title: 'Unsaved changes',
		description: 'Save your work before leaving this page.',
	},
	{
		label: 'Long content',
		variant: 'subtle',
		kind: 'info',
		title: 'Your workspace changes have been saved and are ready to share with your team',
		description: 'Uploaded workspace-backup-with-a-very-long-unbroken-filename-2026-10-01-final.json successfully.',
		actionLabel: 'View workspace',
	},
];

function mobileLayoutPlay(width: number, height = 812) {
	return guardPlay<Parameters<NonNullable<Story['play']>>[0]>(async ({ canvasElement, args }) => {
		const originalSize = { width: window.innerWidth, height: window.innerHeight };
		try {
			await resizeTestViewport(width, height);
			for (const button of args.buttons) {
				const trigger = within(canvasElement).getByRole('button', { name: button.label });
				await userEvent.click(trigger);
				const element = await getToast(button.title);
				await expectToastLayout(element);
				await expectPlacement(element, width <= 600 ? { left: 16, right: 16, bottom: 16 } : { right: 24, bottom: 24 });
				await expect(element.contains(document.activeElement)).toBe(false);
				await expect(element.closest('section')).toHaveAttribute('aria-live', 'polite');
				if (button.label === 'Compact action') {
					await expect(element.querySelector('[data-slot="toast-action-row"]')).toHaveAttribute('data-inline', 'true');
				}
				const description = element.querySelector('p');
				if (description) await expect(getComputedStyle(description).fontWeight).toBe('400');
				await dismissToast(element);
			}
		} finally {
			await resizeTestViewport(originalSize.width, originalSize.height);
		}
	});
}

export const Responsive: Story = {
	...AllVariants,
	args: { buttons: mobileButtons, toaster: { duration: Infinity } },
	parameters: {
		docs: {
			description: {
				story: 'Resize the canvas to compare compact actions, title-only messages, localized content, and stacked notifications.',
			},
		},
	},
	beforeEach: () => {
		if (!('__vitest_browser__' in globalThis)) return;
		return mockVisualViewport(null);
	},
	play: guardPlay(async (context) => {
		if (!('__vitest_browser__' in globalThis)) return;
		const { canvasElement, args, step } = context;
		for (const { width, height } of [
			{ width: 320, height: 812 },
			{ width: 375, height: 812 },
			{ width: 430, height: 812 },
			{ width: 600, height: 812 },
			{ width: 601, height: 812 },
			{ width: 844, height: 390 },
		]) {
			await step('Layout at ' + width + ' × ' + height + ', including browsers without VisualViewport', async () => {
				await mobileLayoutPlay(width, height)(context);
			});
		}
		await step('Stack and dismiss multiple notifications', async () => {
			const buttons = args.buttons.slice(0, 3);
			const originalSize = { width: window.innerWidth, height: window.innerHeight };
			try {
				await resizeTestViewport(375, 812);
				for (const button of buttons) {
					await userEvent.click(within(canvasElement).getByRole('button', { name: button.label }));
				}
				await expect(document.querySelectorAll('[data-sonner-toast]')).toHaveLength(3);
				for (let index = buttons.length - 1; index >= 0; index--) {
					const button = buttons[index];
					const element = await getToast(button.title);
					await waitFor(() => expect(element).toHaveAttribute('data-front', 'true'));
					await expectPlacement(element, { left: 16, right: 16, bottom: 16 });
					await expectToastLayout(element);
					await dismissToast(element);
				}
			} finally {
				await resizeTestViewport(originalSize.width, originalSize.height);
			}
		});
		await step('Respect safe areas on touch devices', async () => {
			if (!('__vitest_browser__' in globalThis)) return;
			const { cdp } = await import('vite-plus/test/browser');
			const session = cdp();
			const originalSize = { width: window.innerWidth, height: window.innerHeight };
			try {
				await session.send('Emulation.setTouchEmulationEnabled', { enabled: true });
				await session.send('Emulation.setSafeAreaInsetsOverride', { insets: { left: 21, right: 37, top: 47, bottom: 34 } });
				await resizeTestViewport(375, 812);
				await userEvent.click(within(canvasElement).getByRole('button', { name: 'Compact action' }));
				const element = await getToast(args.buttons[0].title);
				await expectPlacement(element, { left: 37, right: 53, bottom: 50 });
				await expectToastLayout(element);
				await resizeTestViewport(844, 390);
				await expect(globalThis.matchMedia('(pointer: coarse)').matches).toBe(true);
				await expectPlacement(element, { right: 61, bottom: 58 });
				await expectToastLayout(element);
				await dismissToast(element);
			} finally {
				await session.send('Emulation.setTouchEmulationEnabled', { enabled: false });
				await session.send('Emulation.setSafeAreaInsetsOverride', { insets: {} });
				await resizeTestViewport(originalSize.width, originalSize.height);
			}
		});
	}),
};

export const AboveNavigation: Story = {
	...AllVariants,
	args: {
		buttons: mobileButtons.slice(0, 1),
		toaster: {
			className: 'consumer-toaster',
			position: 'bottom-center',
			mobileOffset: { bottom: 80, left: 24, right: 40 },
			duration: Infinity,
		},
	},
	parameters: {
		docs: {
			story: { height: '480px' },
			description: {
				story: 'Reserve room above a mobile navigation bar; notifications rise above the native keyboard.',
			},
		},
	},
	beforeEach: () => {
		if (!('__vitest_browser__' in globalThis)) return;
		return mockVisualViewport(new ToastViewportMock());
	},
	render: (args) => (
		<div className="flex flex-col gap-4 p-4">
			<Button action={() => showToast(args.buttons[0])}>{args.buttons[0].label}</Button>
			<Input label="Message" placeholder="Open the keyboard on your phone" />
			<nav
				aria-label="Example bottom navigation"
				className="fixed inset-x-0 bottom-0 hidden h-16 items-center justify-center border-t border-edge bg-card text-card-foreground max-[600px]:flex"
			>
				Workspace navigation
			</nav>
		</div>
	),
	play: guardPlay(async ({ canvasElement, args, step }) => {
		await step('Position feedback above the navigation bar', async () => {
			const originalSize = { width: window.innerWidth, height: window.innerHeight };
			try {
				await resizeTestViewport(375, 812);
				const viewport = window.visualViewport;
				if (viewport instanceof ToastViewportMock) viewport.update({ height: window.innerHeight });
				await userEvent.click(within(canvasElement).getByRole('button', { name: 'Compact action' }));
				const element = await getToast(args.buttons[0].title);
				await expectToastLayout(element);
				await expectPlacement(element, { left: 24, right: 40, bottom: 80 });
				await expect(element.parentElement).toHaveClass('consumer-toaster', 'neob-toaster');
				await dismissToast(element);
			} finally {
				await resizeTestViewport(originalSize.width, originalSize.height);
			}
		});
		await step('Prefer keyboard clearance when it exceeds the navigation offset', async () => {
			const originalSize = { width: window.innerWidth, height: window.innerHeight };
			const viewport = window.visualViewport;
			if (!(viewport instanceof ToastViewportMock)) return;
			try {
				await resizeTestViewport(375, 812);
				viewport.update({ height: window.innerHeight });
				await userEvent.click(within(canvasElement).getByRole('button', { name: 'Compact action' }));
				const element = await getToast(args.buttons[0].title);
				await expectPlacement(element, { bottom: 80 });
				viewport.update({ height: window.innerHeight - 40 });
				await expectPlacement(element, { bottom: 80 });
				viewport.update({ height: window.innerHeight - 300 });
				await expectPlacement(element, { bottom: 316 });
				viewport.update({ height: window.innerHeight });
				await expectPlacement(element, { bottom: 80 });
				await dismissToast(element);
			} finally {
				viewport.update({ height: originalSize.height });
				await resizeTestViewport(originalSize.width, originalSize.height);
			}
		});
	}),
};

export const TopRightToLeft: Story = {
	...AllVariants,
	parameters: {
		docs: { description: { story: 'Use a top-aligned notification with right-to-left content and room for a mobile header.' } },
	},
	args: { buttons: mobileButtons.slice(0, 1), toaster: { position: 'top-left', mobileOffset: { top: 64 }, dir: 'rtl' } },
	play: guardPlay(async ({ canvasElement, args }) => {
		const originalSize = { width: window.innerWidth, height: window.innerHeight };
		try {
			await resizeTestViewport(375, 812);
			await userEvent.click(within(canvasElement).getByRole('button', { name: 'Compact action' }));
			const element = await getToast(args.buttons[0].title);
			await expectToastLayout(element);
			await expectPlacement(element, { left: 16, right: 16, top: 64 });
			await expect(element.parentElement?.style.getPropertyValue('--mobile-offset-bottom')).toContain('safe-area-inset-bottom');
			await dismissToast(element);
		} finally {
			await resizeTestViewport(originalSize.width, originalSize.height);
		}
	}),
};

export const EdgeToEdge: Story = {
	...AllVariants,
	parameters: {
		docs: { description: { story: 'Set mobileOffset to zero when a notification should meet the viewport edges on phones.' } },
	},
	args: { buttons: mobileButtons.slice(0, 1), toaster: { mobileOffset: 0 } },
	play: guardPlay(async ({ canvasElement, args }) => {
		const originalSize = { width: window.innerWidth, height: window.innerHeight };
		try {
			await resizeTestViewport(375, 812);
			await userEvent.click(within(canvasElement).getByRole('button', { name: 'Compact action' }));
			const element = await getToast(args.buttons[0].title);
			await expectPlacement(element, { left: 0, right: 0, bottom: 0 });
			await dismissToast(element);
		} finally {
			await resizeTestViewport(originalSize.width, originalSize.height);
		}
	}),
};

class ToastViewportMock extends EventTarget {
	height = window.innerHeight;
	offsetTop = 0;
	scale = 1;

	update(values: Partial<Pick<VisualViewport, 'height' | 'offsetTop' | 'scale'>>, event: 'resize' | 'scroll' = 'resize') {
		Object.assign(this, values);
		this.dispatchEvent(new Event(event));
	}
}

function mockVisualViewport(viewport: ToastViewportMock | null) {
	const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'visualViewport');
	Object.defineProperty(globalThis, 'visualViewport', { configurable: true, value: viewport });
	return () => {
		if (descriptor) {
			Object.defineProperty(globalThis, 'visualViewport', descriptor);
		} else {
			Reflect.deleteProperty(globalThis, 'visualViewport');
		}
	};
}

export const MobileForm: Story = {
	args: { buttons: [], toaster: { duration: Infinity } },
	parameters: {
		controls: { disable: true },
		docs: {
			story: { height: '480px' },
			description: { story: 'Focus a message field on a phone to see feedback above the native keyboard while keeping focus.' },
		},
	},
	render: () => (
		<div className="w-full max-w-sm p-4">
			<Input
				label="Message"
				placeholder="Write a message"
				onFocus={() => toast.info('Editing draft', { description: 'Your work is saved automatically.' })}
			/>
		</div>
	),
	beforeEach: () => {
		if (!('__vitest_browser__' in globalThis)) return;
		return mockVisualViewport(new ToastViewportMock());
	},
	play: guardPlay(async ({ canvasElement, step }) => {
		await step('Show feedback without moving input focus', async () => {
			const originalSize = { width: window.innerWidth, height: window.innerHeight };
			try {
				await resizeTestViewport(375, 812);
				const input = within(canvasElement).getByRole('textbox', { name: 'Message' });
				await userEvent.click(input);
				const element = await getToast('Editing draft');
				await expectPlacement(element, { left: 16, right: 16, bottom: 16 });
				await expect(input).toHaveFocus();
				await dismissToast(element);
			} finally {
				await resizeTestViewport(originalSize.width, originalSize.height);
			}
		});
		await step('Follow the keyboard through scrolling, zooming, and rotation', async () => {
			const originalSize = { width: window.innerWidth, height: window.innerHeight };
			const viewport = window.visualViewport;
			if (!(viewport instanceof ToastViewportMock)) return;
			try {
				await resizeTestViewport(375, 812);
				viewport.update({ height: window.innerHeight });
				await userEvent.click(within(canvasElement).getByRole('textbox', { name: 'Message' }));
				const element = await getToast('Editing draft');
				await expectPlacement(element, { bottom: 16 });

				viewport.update({ height: window.innerHeight - 300 });
				await expectPlacement(element, { bottom: 316 });
				viewport.update({ offsetTop: 50 }, 'scroll');
				await expectPlacement(element, { bottom: 266 });
				viewport.update({ scale: 2, height: 200 });
				await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
				await expectPlacement(element, { bottom: 266 });
				viewport.update({ scale: 1, height: window.innerHeight, offsetTop: 0 });
				await expectPlacement(element, { bottom: 16 });

				await resizeTestViewport(844, 390);
				viewport.update({ height: window.innerHeight - 160 });
				await expectPlacement(element, { right: 24, bottom: 176 });
				// Some browsers resize both viewports; subtracting the visible height avoids lifting twice.
				viewport.update({ height: window.innerHeight });
				globalThis.dispatchEvent(new Event('resize'));
				await expectPlacement(element, { bottom: 24 });
				await dismissToast(element);
			} finally {
				viewport.update({ height: originalSize.height, offsetTop: 0, scale: 1 });
				await resizeTestViewport(originalSize.width, originalSize.height);
			}
		});
	}),
};
