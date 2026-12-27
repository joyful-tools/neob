import { MotionGlobalConfig } from 'motion/react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { expect, fireEvent, userEvent, waitFor, within } from 'storybook/test';

import { Skeleton } from '@/components/ui/skeleton';
import { guardPlay } from '@/lib/storybook-interactions';

import { HoverPreview } from './hover-preview';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Overlays/Hover Preview',
	component: HoverPreview,
	parameters: {
		docs: {
			description: {
				component:
					'HoverPreview reveals rich supporting content near its trigger. Pass the content through preview and use forceOpen when the preview should stay visible.',
			},
		},
		layout: 'centered',
	},
	tags: ['autodocs'],
} satisfies Meta<typeof HoverPreview>;

export default meta;
type Story = StoryObj<typeof meta>;

const PreviewSkeleton = () => (
	<div
		data-testid="preview-skeleton"
		className="flex w-52 flex-col gap-3 rounded-xl border border-edge bg-white p-4 shadow-cel-sm dark:bg-zinc"
	>
		<div className="flex items-center gap-3">
			<Skeleton className="size-10 shrink-0 rounded-full" />
			<div className="flex flex-1 flex-col gap-1.5">
				<Skeleton className="h-4 w-2/3" />
				<Skeleton className="h-3 w-1/2" />
			</div>
		</div>
		<div className="mt-1 flex flex-col gap-1.5">
			<Skeleton className="h-3 w-full" />
			<Skeleton className="h-3 w-4/5" />
		</div>
	</div>
);
PreviewSkeleton.displayName = 'PreviewSkeleton';

export const Default: Story = {
	parameters: { controls: { disable: true }, docs: { description: { story: 'Reveal a content preview on hover.' } } },
	render: () => (
		<div className="p-12">
			<HoverPreview preview={<PreviewSkeleton />}>
				<span className="font-sans font-bold text-zinc underline decoration-zinc decoration-2 underline-offset-4 dark:text-white dark:decoration-white">
					Hover for details
				</span>
			</HoverPreview>
		</div>
	),
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		const trigger = canvas.getByText('Hover for details');
		expect(trigger).toBeInTheDocument();
		await expect(trigger).toHaveStyle({ cursor: 'default' });

		// Initially, card is not visible in DOM (unmounted by default in Base UI Portal when closed)
		const bodyCanvas = within(canvasElement.ownerDocument.body);
		let card = bodyCanvas.queryByTestId('preview-skeleton');
		await expect(card).toBeNull();

		await userEvent.hover(trigger);
		await new Promise((resolve) => setTimeout(resolve, 300));

		card = bodyCanvas.getByTestId('preview-skeleton');
		await expect(card).toBeInTheDocument();

		await userEvent.unhover(trigger);
		await userEvent.hover(card);

		await waitFor(async () => {
			const cardAfterUnhover = bodyCanvas.queryByTestId('preview-skeleton');
			await expect(cardAfterUnhover).toBeNull();
		});
	}),
};

export const ForceOpen: Story = {
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Keep a preview visible while reviewing its layout or presenting persistent details.' } },
	},
	render: () => (
		<div className="p-12">
			<HoverPreview forceOpen preview={<PreviewSkeleton />}>
				<span className="font-sans font-bold text-zinc underline decoration-zinc decoration-2 underline-offset-4 dark:text-white dark:decoration-white">
					Pinned Open
				</span>
			</HoverPreview>
		</div>
	),
	play: guardPlay(async ({ canvasElement, step }) => {
		const canvas = within(canvasElement);
		const bodyCanvas = within(canvasElement.ownerDocument.body);
		const card = bodyCanvas.getByTestId('preview-skeleton');
		const popup = card.parentElement;
		const trigger = canvas.getByText('Pinned Open');
		await expect(card).toBeInTheDocument();
		if (!popup) throw new Error('Expected HoverPreview popup container.');
		expect(getComputedStyle(popup).opacity).toBe('1');
		expect(getComputedStyle(popup).transform).toBe('none');
		await expect(trigger).toHaveStyle({ cursor: 'default' });

		await step('Show an initially open preview immediately without an intro animation', () => {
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
						<HoverPreview forceOpen preview={<div data-testid="initial-preview-content">Ready</div>}>
							<span>Trigger</span>
						</HoverPreview>,
					);
				});
				const content = bodyCanvas.getByTestId('initial-preview-content');
				const initialPopup = content.parentElement;
				if (!initialPopup) throw new Error('Expected HoverPreview popup container.');
				expect(getComputedStyle(initialPopup).opacity).toBe('1');
				expect(getComputedStyle(initialPopup).transform).toBe('none');
			} finally {
				root.unmount();
				host.remove();
				MotionGlobalConfig.skipAnimations = previousSkipAnimations;
				globalThis.matchMedia = originalMatchMedia;
			}
		});

		await step('Returns to the trigger after the pointer leaves', async () => {
			const triggerBounds = trigger.getBoundingClientRect();
			await waitFor(async () => {
				await expect(card.getBoundingClientRect().left).toBeCloseTo(triggerBounds.right + 25, 0);
			});
			const anchoredBounds = card.getBoundingClientRect();
			const pointerX = triggerBounds.left + 8;
			const pointerY = triggerBounds.bottom - 4;

			await userEvent.hover(trigger);
			fireEvent.pointerMove(trigger, { pointerType: 'mouse', clientX: pointerX, clientY: pointerY });

			await waitFor(async () => {
				await expect(card.getBoundingClientRect().left).toBeCloseTo(pointerX + 25, 0);
				await expect(card.getBoundingClientRect().top).toBeCloseTo(pointerY - 15, 0);
			});

			await userEvent.unhover(trigger);

			await waitFor(async () => {
				await expect(card).toBeInTheDocument();
				await expect(card.getBoundingClientRect().left).toBeCloseTo(anchoredBounds.left, 0);
				await expect(card.getBoundingClientRect().top).toBeCloseTo(anchoredBounds.top, 0);
			});
		});
	}),
};
