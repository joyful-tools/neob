import { WarningIcon } from '@phosphor-icons/react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { TextWave } from '@/components/ui/text-animations';
import { guardPlay } from '@/lib/storybook-interactions';

import { HoverInfo } from './hover-info';

import type { Meta, StoryObj } from '@storybook/react-vite';

/**
 * HoverInfo is an expandable information card designed to keep headers clean while providing rich details on hover/focus.
 */
const meta = {
	title: 'Component/HoverInfo',
	component: HoverInfo,
	parameters: {
		layout: 'centered',
	},
	args: {
		children: () => null,
	},
} satisfies Meta<typeof HoverInfo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	render: () => (
		<div className="w-[50vw]">
			<HoverInfo height="2.25rem" role="region" aria-label="Maintenance notice">
				{({ closed }) => (
					<div className="flex items-start bg-gold px-2.5 py-2 text-black select-none">
						<div className="flex h-5 shrink-0 items-center justify-center pr-2">
							<WarningIcon className="size-5" weight="bold" />
						</div>
						<div
							className="font-sans text-sm wrap-break-word"
							style={{
								display: closed ? '-webkit-box' : 'block',
								WebkitLineClamp: closed ? 1 : 'none',
								WebkitBoxOrient: closed ? 'vertical' : undefined,
								overflow: closed ? 'hidden' : 'visible',
							}}
						>
							We will be performing <TextWave text="scheduled maintenance" className="font-bold text-black" /> beginning on{' '}
							<time dateTime="2024-02-07T02:00:00.000Z" className="font-bold underline">
								Wednesday, 7 February, 03:00 (CET)
							</time>{' '}
							and we expect the service to be available again at approximately 04:00 (CET). During this time the service will be
							unavailable.
						</div>
					</div>
				)}
			</HoverInfo>
		</div>
	),
	play: guardPlay(async ({ canvasElement, step }) => {
		await step('Reveal the content finish without resizing its painted area', async () => {
			const card = within(canvasElement).getByRole('region', { name: 'Maintenance notice' });
			const finish = card.firstElementChild;
			if (!(finish instanceof HTMLElement)) throw new Error('HoverInfo finish is missing');
			const collapsedHeight = card.clientHeight;
			await userEvent.tab();
			await expect(card).toHaveFocus();
			await waitFor(() => expect(card.clientHeight).toBeGreaterThan(collapsedHeight));
			expect(getComputedStyle(card).backgroundImage).toBe('none');
			expect(getComputedStyle(finish).backgroundImage).toContain('linear-gradient(');
			const finishHeight = finish.clientHeight;
			const previousHeight = card.style.height;
			try {
				card.style.height = `${collapsedHeight}px`;
				expect(finish.clientHeight).toBe(finishHeight);
			} finally {
				card.style.height = previousHeight;
			}
		});
	}),
};
