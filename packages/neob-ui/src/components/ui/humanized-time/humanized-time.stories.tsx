import { useMemo, useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { Temporal } from 'temporal-polyfill';

import { Button } from '@/components/ui/button';
import { Tooltip } from '@/components/ui/tooltip';
import { guardPlay } from '@/lib/storybook-interactions';

import { HumanizedTime } from './humanized-time';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Data Display/Humanized Time',
	component: HumanizedTime,
	parameters: {
		docs: {
			description: {
				component:
					'HumanizedTime renders a Temporal.Instant as relative time and exposes the full date in a tooltip. Wrap it in Tooltip.Provider and set locale when needed.',
			},
		},
		layout: 'centered',
	},
	tags: ['autodocs'],
} satisfies Meta<typeof HumanizedTime>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FiveMinutesAgo: Story = {
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Show a recent activity timestamp and hover to read the full date.' } },
	},
	render: () => {
		const dateVal = useMemo(() => Temporal.Now.instant().subtract({ minutes: 5 }), []);
		return (
			<Tooltip.Provider>
				<div className="p-8">
					<HumanizedTime
						data-testid="time-el"
						date={dateVal}
						className="cursor-pointer rounded-lg border border-edge bg-muted px-3 py-1.5 font-sans text-sm font-bold"
					/>
				</div>
			</Tooltip.Provider>
		);
	},
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		const timeEl = canvas.getByTestId('time-el');
		await expect(timeEl).toBeInTheDocument();
		await expect(timeEl).toHaveTextContent(/5 minutes ago/i);

		await userEvent.hover(timeEl);
		// Wait for tooltip trigger delay (300ms) and spring transition to settle
		await new Promise((resolve) => setTimeout(resolve, 800));

		const bodyCanvas = within(canvasElement.ownerDocument.body);
		const tooltip = bodyCanvas.getByRole('tooltip');
		await expect(tooltip).toBeInTheDocument();
	}),
};

export const EpochAndLocaleChanges: Story = {
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Switch an archived timestamp from English to German, including the Unix epoch.' } },
	},
	render: () => {
		const [locale, setLocale] = useState('en');
		return (
			<Tooltip.Provider>
				<div className="flex flex-col items-center gap-4 p-8">
					<Button type="button" action={() => setLocale('de')}>
						Use German
					</Button>
					<HumanizedTime
						data-testid="epoch-time"
						date={Temporal.Instant.fromEpochMilliseconds(0)}
						locale={locale}
						className="cursor-pointer rounded-lg border border-edge bg-muted px-3 py-1.5 font-sans text-sm font-bold"
					/>
				</div>
			</Tooltip.Provider>
		);
	},
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const timeElement = canvas.getByTestId('epoch-time');
		await expect(timeElement).toBeInTheDocument();
		await expect(timeElement).toHaveAttribute('datetime', Temporal.Instant.fromEpochMilliseconds(0).toString());
		await expect(timeElement).toHaveTextContent(/ago/i);

		await userEvent.click(canvas.getByRole('button', { name: 'Use German' }));
		await expect(timeElement).toHaveTextContent(/vor/i);
	}),
};

export const JustNow: Story = {
	parameters: { controls: { disable: true }, docs: { description: { story: 'Describe a newly created activity as just now.' } } },
	render: () => {
		const dateVal = useMemo(() => Temporal.Now.instant(), []);
		return (
			<Tooltip.Provider>
				<div className="p-8">
					<HumanizedTime
						data-testid="time-el"
						date={dateVal}
						className="cursor-pointer rounded-lg border border-edge bg-muted px-3 py-1.5 font-sans text-sm font-bold"
					/>
				</div>
			</Tooltip.Provider>
		);
	},
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const timeEl = canvas.getByTestId('time-el');
		await expect(timeEl).toBeInTheDocument();
		await expect(timeEl).toHaveTextContent(/now/i);
	}),
};
