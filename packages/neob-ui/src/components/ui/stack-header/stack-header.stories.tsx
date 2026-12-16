import { useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { Button } from '@/components/ui/button';
import { guardPlay } from '@/lib/storybook-interactions';

import { StackHeader } from './stack-header';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	tags: ['autodocs'],
	title: 'Navigation/Stack Header',
	component: StackHeader,
	parameters: {
		docs: {
			story: { inline: false, height: '480px' },
			description: {
				component:
					'StackHeader moves a page header out of view while scrolling down and progressively reveals it while scrolling up. Place navigation inside it; keyboard focus keeps its controls visible.',
			},
		},
		layout: 'fullscreen',
	},
} satisfies Meta<typeof StackHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

function StackHeaderDemo() {
	const headerRef = useRef<HTMLElement>(null);
	const debugRef = useRef<HTMLOutputElement>(null);

	useEffect(() => {
		const header = headerRef.current;
		const debug = debugRef.current;
		if (!header || !debug) return;

		let previousScrollY = window.scrollY;
		let direction: 'up' | 'down' = 'down';
		let frameId: number | undefined;
		const updateDebugInformation = () => {
			const scrollY = window.scrollY;
			if (scrollY !== previousScrollY) direction = scrollY > previousScrollY ? 'down' : 'up';
			previousScrollY = scrollY;
			const bounds = header.getBoundingClientRect();
			const visiblePixels = Math.max(0, Math.min(bounds.height, bounds.bottom) - Math.max(0, bounds.top));
			const offset = header.style.getPropertyValue('--stack-header-offset') || '0px';
			debug.textContent = `Header Visible: ${Math.round(visiblePixels)}px | Direction: ${direction.toUpperCase()} | Offset: ${offset}`;
		};

		const scheduleDebugInformation = () => {
			if (frameId === undefined)
				frameId = requestAnimationFrame(() => {
					frameId = undefined;
					updateDebugInformation();
				});
		};
		const resizeObserver = new ResizeObserver(scheduleDebugInformation);
		resizeObserver.observe(header);
		window.addEventListener('scroll', scheduleDebugInformation, { passive: true });
		updateDebugInformation();
		return () => {
			if (frameId !== undefined) cancelAnimationFrame(frameId);
			resizeObserver.disconnect();
			window.removeEventListener('scroll', scheduleDebugInformation);
		};
	}, []);

	return (
		<div className="min-h-[180vh] bg-muted">
			<StackHeader ref={headerRef} className="flex items-center justify-between border-b border-edge bg-white p-4 dark:bg-zinc">
				<strong>Workspace</strong>
				<Button size="sm">New document</Button>
			</StackHeader>
			<output
				ref={debugRef}
				className="fixed right-4 bottom-4 z-50 rounded-sm border border-edge bg-white p-2 font-mono text-xs font-bold text-black shadow-sm dark:bg-zinc dark:text-white"
			>
				Header Visible: 0px | Direction: DOWN | Offset: 0px
			</output>
			<main className="p-6">Scroll down to move the header out of view and up to progressively reveal it.</main>
		</div>
	);
}
StackHeaderDemo.displayName = 'StackHeaderDemo';

export const Default: Story = {
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Scroll a workspace page down and back up, or focus a header action to keep it in reach.' } },
	},
	render: () => <StackHeaderDemo />,
	play: guardPlay(async ({ canvasElement, step }) => {
		await step('Reach header controls by keyboard', async () => {
			const canvas = within(canvasElement);
			const button = canvas.getByRole('button', { name: 'New document' });
			await userEvent.tab();
			await expect(button).toHaveFocus();
			await expect(canvas.getByRole('banner')).not.toHaveAttribute('data-hidden');
			await expect(canvas.getByText(/Header Visible:/)).toHaveTextContent('Direction: DOWN');
			// Focused header controls intentionally keep the header visible while scrolling.
			button.blur();
		});
		await step('Hide and reveal the header while scrolling', async () => {
			const storyWindow = canvasElement.ownerDocument.defaultView;
			if (!storyWindow) return;
			const canvas = within(canvasElement);
			const header = canvas.getByRole('banner');
			const headerHeight = header.getBoundingClientRect().height;
			const partialScrollY = Math.round(headerHeight / 2);

			storyWindow.scrollTo(0, 0);
			storyWindow.scrollTo(0, partialScrollY);
			await waitFor(() =>
				expect(Number.parseFloat(header.style.getPropertyValue('--stack-header-offset'))).toBeCloseTo(-partialScrollY, 0),
			);
			await expect(header).not.toHaveAttribute('data-hidden');

			storyWindow.scrollTo(0, headerHeight * 2);
			await waitFor(() => expect(header).toHaveAttribute('data-hidden'));
			storyWindow.scrollTo(0, headerHeight * 1.5);
			await waitFor(() => expect(Number.parseFloat(header.style.getPropertyValue('--stack-header-offset'))).toBeGreaterThan(-headerHeight));
			await expect(header).not.toHaveAttribute('data-hidden');
			await expect(canvas.getByText(/Header Visible:/)).toHaveTextContent('Direction: UP');

			storyWindow.scrollTo(0, 0);
			await waitFor(() => expect(header.style.getPropertyValue('--stack-header-offset')).toBe('0px'));
		});
		await step('Preserve visibility when the header changes height', async () => {
			const header = within(canvasElement).getByRole('banner');
			const headerHeight = header.getBoundingClientRect().height;
			const partialScrollY = Math.round(headerHeight / 2);
			const originalMinHeight = header.style.minHeight;
			const page = canvasElement.ownerDocument.documentElement;
			const originalOverflowAnchor = page.style.overflowAnchor;
			// Native scroll anchoring would also move scrollY when this scenario changes the header height.
			page.style.overflowAnchor = 'none';
			try {
				window.scrollTo(0, partialScrollY);
				await waitFor(() =>
					expect(Number.parseFloat(header.style.getPropertyValue('--stack-header-offset'))).toBeCloseTo(-partialScrollY, 0),
				);
				header.style.minHeight = `${headerHeight + 20}px`;
				await waitFor(() => expect(header.getBoundingClientRect().height).toBe(headerHeight + 20));
				await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
				await expect(window.scrollY).toBeCloseTo(partialScrollY, 0);
				await expect(header).not.toHaveAttribute('data-hidden');
				await expect(Number.parseFloat(header.style.getPropertyValue('--stack-header-offset'))).toBeCloseTo(-partialScrollY, 0);

				window.scrollTo(0, headerHeight * 3);
				await waitFor(() => expect(header).toHaveAttribute('data-hidden'));
				header.style.minHeight = `${headerHeight + 40}px`;
				await waitFor(() => expect(header.style.getPropertyValue('--stack-header-offset')).toBe(`${-headerHeight - 40}px`));
				await expect(header).toHaveAttribute('data-hidden');
			} finally {
				header.style.minHeight = originalMinHeight;
				page.style.overflowAnchor = originalOverflowAnchor;
				window.scrollTo(0, 0);
				await waitFor(() => expect(header.style.getPropertyValue('--stack-header-offset')).toBe('0px'));
			}
		});
		await step('Stop updating removed headers, including a pending scroll', async () => {
			const container = document.createElement('div');
			canvasElement.append(container);
			const root = createRoot(container);
			try {
				flushSync(() => root.render(<StackHeader key="first">Workspace navigation</StackHeader>));
				flushSync(() => root.render(<StackHeader key="replacement">Workspace navigation</StackHeader>));
				const removedHeader = within(container).getByRole('banner');
				const originalOffset = removedHeader.style.getPropertyValue('--stack-header-offset');
				globalThis.dispatchEvent(new Event('scroll'));
				flushSync(() => root.render(null));
				window.scrollTo(0, 100);
				await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
				await expect(removedHeader).not.toBeInTheDocument();
				await expect(removedHeader.style.getPropertyValue('--stack-header-offset')).toBe(originalOffset);
			} finally {
				root.unmount();
				container.remove();
				window.scrollTo(0, 0);
			}
		});
	}),
};
