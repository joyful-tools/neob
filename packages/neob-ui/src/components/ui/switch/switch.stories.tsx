import { ComponentProps, useId, useState } from 'react';
import { action } from 'storybook/actions';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { guardPlay } from '@/lib/storybook-interactions';

import { Switch } from './switch';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Inputs/Switch',
	component: Switch,
	parameters: {
		docs: {
			description: {
				component:
					'Switch controls a preference that takes effect immediately. Add a label and description; use action for synchronous or asynchronous saves and value through checked when controlled.',
			},
		},
		layout: 'centered',
	},
	tags: ['autodocs'],
	argTypes: {
		variant: {
			control: 'select',
			options: ['default', 'cyan', 'gold', 'zinc', 'coral', 'blue', 'purple', 'pink', 'yellow', 'red', 'green', 'success'],
		},
		disabled: {
			control: 'boolean',
		},
		label: {
			control: 'text',
		},
	},
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

const colors = ['cyan', 'gold', 'zinc', 'coral', 'blue', 'purple', 'pink', 'yellow', 'red', 'green'] satisfies NonNullable<
	ComponentProps<typeof Switch>['variant']
>[];

export const Standalone: Story = {
	parameters: { docs: { description: { story: 'Use an accessible name when the surrounding UI supplies the visible context.' } } },
	args: {
		'aria-label': 'Standalone switch',
	},
	play: guardPlay(async ({ canvasElement, step }) => {
		const canvas = within(canvasElement);
		const toggle = canvas.getByRole('switch');
		await step('Reveal the same track finish when toggled', async () => {
			const track = toggle.firstElementChild;
			const fill = track?.firstElementChild;
			if (!track || !fill) throw new Error('Switch track or fill is missing');
			const widthBefore = fill.getBoundingClientRect().width;
			const size = `${track.clientWidth}px ${track.clientHeight}px, auto`;
			expect(getComputedStyle(fill).backgroundSize).toBe(size);
			await userEvent.click(toggle);
			await expect(toggle).toBeChecked();
			await waitFor(() => expect(fill.getBoundingClientRect().width).toBeGreaterThan(widthBefore * 2));
			expect(getComputedStyle(fill).backgroundSize).toBe(size);
		});
	}),
};

export const WithLabel: Story = {
	parameters: { docs: { description: { story: 'Explain a notification preference beside its switch.' } } },
	args: {
		label: 'Enable Push Notifications',
		description: 'We will send you updates on your account activity.',
	},
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const toggle = canvas.getByRole('switch');
		await userEvent.click(toggle);
		await expect(toggle).toBeChecked();
	}),
};

const savePreference = fn(async (enabled: boolean) => {
	await new Promise<void>((resolve) => setTimeout(resolve, 500));
	action('save-push-notifications')(enabled);
});

export const AsyncPreference: Story = {
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Update immediately while saving and queue another change if the user toggles again.',
			},
		},
	},
	beforeEach: () => {
		savePreference.mockClear();
	},
	render: () => {
		const [savedChanges, setSavedChanges] = useState<string[]>([]);
		return (
			<div className="w-80 space-y-4">
				<Switch
					label="Push notifications"
					description="Changes save automatically."
					action={async (enabled) => {
						await savePreference(enabled);
						setSavedChanges((changes) => [...changes, enabled ? 'Notifications enabled' : 'Notifications disabled']);
					}}
				/>
				<div className="text-sm text-muted-foreground">
					<p>Saved changes</p>
					{savedChanges.length === 0 ? (
						<p>No changes yet.</p>
					) : (
						<ol aria-label="Saved changes" className="list-inside list-decimal">
							{savedChanges.map((change, index) => (
								<li key={index}>{change}</li>
							))}
						</ol>
					)}
				</div>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement, step }) => {
		const canvas = within(canvasElement);
		const toggle = canvas.getByRole('switch', { name: /Push notifications/ });
		await step('Apply the latest choice while saves are pending', async () => {
			await userEvent.click(toggle);
			await expect(toggle).toBeChecked();
			await expect(toggle).toHaveAttribute('aria-busy', 'true');
			await userEvent.click(toggle);
			await expect(toggle).not.toBeChecked();
			await expect(toggle).toBeEnabled();
			await expect(savePreference).toHaveBeenCalledTimes(1);
			await expect(savePreference).toHaveBeenNthCalledWith(1, true);
		});
		await step('Save queued preferences in order', async () => {
			await waitFor(() => expect(canvas.getAllByRole('listitem')).toHaveLength(2), { timeout: 2000 });
			const changes = canvas.getAllByRole('listitem');
			await expect(changes[0]).toHaveTextContent('Notifications enabled');
			await expect(changes[1]).toHaveTextContent('Notifications disabled');
			await expect(savePreference).toHaveBeenCalledTimes(2);
			await expect(savePreference).toHaveBeenNthCalledWith(2, false);
			await expect(toggle).not.toBeChecked();
			await waitFor(() => expect(toggle).not.toHaveAttribute('aria-busy'));
		});
	}),
};

export const Colors: Story = {
	parameters: { controls: { disable: true }, docs: { description: { story: 'Compare selected states across the palette.' } } },
	render: () => (
		<div className="grid grid-cols-2 gap-4">
			{colors.map((color) => (
				<Switch key={color} label={color} variant={color} defaultChecked />
			))}
		</div>
	),
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const root = canvasElement.ownerDocument.documentElement;
		const initialDark = root.classList.contains('dark');
		const probe = canvasElement.ownerDocument.createElement('span');
		canvasElement.append(probe);
		try {
			for (const dark of [false, true]) {
				root.classList.toggle('dark', dark);
				for (const color of colors) {
					const toggle = canvas.getByRole('switch', { name: color });
					const track = toggle.firstElementChild?.firstElementChild;
					if (!(track instanceof HTMLElement)) throw new TypeError('Switch track is missing');
					probe.style.backgroundColor = `var(--palette-${color})`;
					await expect(toggle).toBeChecked();
					await waitFor(() => expect(getComputedStyle(track).backgroundColor).toBe(getComputedStyle(probe).backgroundColor));
				}
			}
		} finally {
			root.classList.toggle('dark', initialDark);
			probe.remove();
		}
	}),
};

export const SuccessColor: Story = {
	parameters: { docs: { description: { story: 'Use the success variant for an active online preference.' } } },
	args: {
		label: 'Online Status',
		description: 'Display active indicator in dashboard.',
		variant: 'success',
		defaultChecked: true,
	},
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole('switch')).toBeChecked();
	}),
};

export const DisabledState: Story = {
	parameters: { docs: { description: { story: 'Show an administrator-managed preference that cannot be changed.' } } },
	args: {
		label: 'Automatic Backups (Locked)',
		description: 'Contact your administrator to change backups preferences.',
		disabled: true,
		defaultChecked: true,
	},
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const toggle = canvas.getByRole('switch');
		await expect(toggle).toHaveAttribute('aria-disabled', 'true');
		await expect(toggle).toBeChecked();
	}),
};

export const ValidationError: Story = {
	parameters: { docs: { description: { story: 'Connect invalid settings to a visible validation message.' } } },
	render: (arguments_) => {
		const [emailChecked, setEmailChecked] = useState(true);
		const [smsChecked, setSmsChecked] = useState(true);
		const errorId = useId();
		const isInvalid = emailChecked === smsChecked;

		return (
			<fieldset className="flex min-h-36 w-80 flex-col gap-4 border-0 p-0">
				<legend className="mb-3 text-base/tight font-bold text-foreground">Notification channel</legend>
				<Switch
					{...arguments_}
					label="Email notifications"
					checked={emailChecked}
					action={(checked) => {
						setEmailChecked(checked);
						action('email-notifications-change')(checked);
					}}
					aria-invalid={isInvalid ? true : undefined}
					aria-describedby={isInvalid ? errorId : undefined}
				/>
				<Switch
					{...arguments_}
					label="SMS notifications"
					checked={smsChecked}
					action={(checked) => {
						setSmsChecked(checked);
						action('sms-notifications-change')(checked);
					}}
					aria-invalid={isInvalid ? true : undefined}
					aria-describedby={isInvalid ? errorId : undefined}
				/>
				{isInvalid && (
					<span id={errorId} className="text-xs/normal font-bold text-destructive">
						Select exactly one notification channel.
					</span>
				)}
			</fieldset>
		);
	},
	args: {
		variant: 'cyan',
	},
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const emailToggle = canvas.getByRole('switch', { name: 'Email notifications' });
		const smsToggle = canvas.getByRole('switch', { name: 'SMS notifications' });

		await expect(emailToggle).toBeChecked();
		await expect(smsToggle).toBeChecked();
		await expect(emailToggle).toHaveAttribute('aria-invalid', 'true');
		await expect(smsToggle).toHaveAttribute('aria-invalid', 'true');
		await expect(canvas.getByText('Select exactly one notification channel.')).toBeInTheDocument();
		const root = canvasElement.ownerDocument.documentElement;
		const initialDark = root.classList.contains('dark');
		const probe = canvasElement.ownerDocument.createElement('span');
		probe.style.color = 'var(--control-foreground)';
		probe.style.backgroundColor = 'var(--palette-cyan)';
		canvasElement.append(probe);
		try {
			for (const dark of [false, true]) {
				root.classList.toggle('dark', dark);
				for (const toggle of [emailToggle, smsToggle]) {
					const track = toggle.firstElementChild?.firstElementChild;
					const thumb = toggle.lastElementChild;
					if (!(track instanceof HTMLElement) || !(thumb instanceof HTMLElement)) throw new TypeError('Switch parts are missing');
					await waitFor(() => {
						expect(getComputedStyle(track).backgroundColor).toBe(getComputedStyle(probe).backgroundColor);
						for (const icon of thumb.children) expect(getComputedStyle(icon).color).toBe(getComputedStyle(probe).color);
					});
				}
			}
		} finally {
			root.classList.toggle('dark', initialDark);
			probe.remove();
		}
	}),
};

export const ControlLast: Story = {
	parameters: { docs: { description: { story: 'Place the switch after its label in a settings row.' } } },
	args: {
		label: 'Show Advanced Options',
		description: 'Display developer tools in editor.',
		controlFirst: false,
	},
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const toggle = canvas.getByRole('switch');
		await userEvent.click(toggle);
		await expect(toggle).toBeChecked();
	}),
};
