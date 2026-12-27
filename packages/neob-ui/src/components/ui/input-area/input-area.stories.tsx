import { useState } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { Button } from '@/components/ui/button';
import { guardPlay } from '@/lib/storybook-interactions';

import { InputArea } from './input-area';

import type { InputAreaProperties } from './input-area';
import type { Meta, StoryObj } from '@storybook/react-vite';

type InputAreaStoryProperties = InputAreaProperties & {
	autoResizeEnabled?: boolean;
	maxRows?: number;
	animate?: boolean;
};

const meta: Meta<InputAreaStoryProperties> = {
	title: 'Inputs/Input Area',
	component: InputArea,
	parameters: {
		docs: {
			description: {
				component:
					'InputArea is a multiline field with optional label, help text, validation, and autoResize. Bound growth with maxRows; use animate to control resize motion.',
			},
		},
		layout: 'centered',
	},
	tags: ['autodocs'],
	argTypes: {
		disabled: {
			control: 'boolean',
		},
		placeholder: {
			control: 'text',
		},
	},
};

export default meta;
type Story = StoryObj<InputAreaStoryProperties>;

export const Default: Story = {
	parameters: { docs: { description: { story: 'Collect a multiline note in a fixed-height field.' } } },
	args: {
		placeholder: 'Write your thoughts here...',
	},
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const textarea = canvas.getByRole('textbox');
		await userEvent.type(textarea, 'Hello world');
		await expect(textarea).toHaveValue('Hello world');
	}),
};

export const AutoResize: Story = {
	parameters: { docs: { description: { story: 'Grow a biography field as its content gets longer; tune the behavior with controls.' } } },
	args: {
		placeholder: 'Say something...',
		rows: 1,
	},
	argTypes: {
		autoResizeEnabled: {
			name: 'autoResize',
			control: 'boolean',
			description: 'Enable auto-resizing',
			table: {
				category: 'AutoResize Options',
			},
		},
		maxRows: {
			control: 'number',
			description: 'Maximum visible rows when auto-resizing is active',
			table: {
				category: 'AutoResize Options',
			},
		},
		animate: {
			control: 'boolean',
			description: 'Animate resizing adjustments',
			table: {
				category: 'AutoResize Options',
			},
		},
	},
	render: (args: InputAreaStoryProperties) => {
		// Extract custom control args so they don't pollute DOM properties on the textarea
		const { autoResizeEnabled = true, maxRows = 5, animate = true, ...textareaProps } = args;

		const autoResize = autoResizeEnabled ? { maxRows, animate } : false;

		return (
			<div className="w-96">
				<div className="flex flex-col gap-2">
					<label htmlFor="biography-input-area" className="text-sm font-bold text-black dark:text-white">
						Biography
					</label>
					<InputArea
						{...textareaProps}
						id="biography-input-area"
						aria-describedby="biography-input-area-description"
						autoResize={autoResize}
					/>
					<p id="biography-input-area-description" className="text-xs/normal text-muted-foreground">
						Tell us a bit about yourself.
					</p>
				</div>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement, step }) => {
		const canvas = within(canvasElement);
		const textarea = canvas.getByRole('textbox', { name: 'Biography' });
		const resizeContainer = textarea.parentElement;

		await expect(resizeContainer).not.toBeNull();
		const initialHeight = Number.parseFloat(resizeContainer?.getAttribute('style')?.match(/height:\s*([\d.]+)px/)?.[1] ?? '0');

		await userEvent.type(textarea, 'A short bio{enter}with multiple{enter}lines to trigger resizing');
		await expect(textarea).toHaveValue('A short bio\nwith multiple\nlines to trigger resizing');

		await waitFor(() => {
			const resizedHeight = Number.parseFloat(resizeContainer?.getAttribute('style')?.match(/height:\s*([\d.]+)px/)?.[1] ?? '0');
			expect(resizedHeight).toBeGreaterThan(initialHeight);
		});

		await step('Size initial multiline content without an intro height animation', async () => {
			const host = document.createElement('div');
			host.className = 'w-96';
			canvasElement.append(host);
			const root = createRoot(host);
			try {
				flushSync(() => {
					root.render(
						<InputArea
							aria-label="Prefilled biography"
							rows={1}
							defaultValue={'Line 1\nLine 2\nLine 3\nLine 4'}
							autoResize={{ maxRows: 5, animate: true }}
						/>,
					);
				});
				const prefilled = within(host).getByRole('textbox', { name: 'Prefilled biography' });
				const container = prefilled.parentElement;
				if (!container) throw new Error('Expected autoResize container.');
				await waitFor(() => expect(container.style.height).not.toBe(''));
				expect(container.style.transition).toBe('');
				expect(container.getAnimations()).toHaveLength(0);
			} finally {
				root.unmount();
				host.remove();
			}
		});
	}),
};

export const Validation: Story = {
	parameters: { docs: { description: { story: 'Combine a label, required state, help text, and validation message.' } } },
	args: {
		id: 'project-notes-input-area',
		label: 'Project Notes',
		description: 'Add the internal context for this release.',
		error: 'Notes must include at least one deployment step.',
		required: true,
		placeholder: 'Write release notes...',
	},
	render: (args) => (
		<div className="w-96">
			<InputArea {...args} />
		</div>
	),
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const textarea = canvas.getByRole('textbox');
		const describedBy = textarea.getAttribute('aria-describedby');

		const description = canvas.getByText('Add the internal context for this release.');
		const error = canvas.getByText('Notes must include at least one deployment step.');
		await expect(description).toBeInTheDocument();
		await expect(error).toBeInTheDocument();
		await expect(describedBy).toContain(description.id);
		await expect(describedBy).toContain(error.id);
		await expect(textarea).toHaveAttribute('aria-invalid', 'true');
		await expect(textarea).toBeRequired();
		await expect(describedBy).toBeTruthy();
		await userEvent.type(textarea, 'Deploy API before worker rollout');
		await expect(textarea).toHaveValue('Deploy API before worker rollout');
	}),
};

export const AutoResizeMaxRows: Story = {
	parameters: { docs: { description: { story: 'Keep deployment notes compact by limiting growth to two rows.' } } },
	args: {
		placeholder: 'Capture deployment steps...',
		rows: 1,
	},
	render: (args: InputAreaStoryProperties) => (
		<div className="w-96">
			<InputArea {...args} aria-label="Deployment Notes" autoResize={{ maxRows: 2, animate: false }} />
		</div>
	),
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const textarea = canvas.getByRole('textbox', { name: 'Deployment Notes' });
		const resizeContainer = textarea.parentElement;

		await expect(resizeContainer).not.toBeNull();
		await userEvent.type(textarea, 'Step 1{enter}Step 2{enter}Step 3{enter}Step 4');
		await expect(textarea).toHaveValue('Step 1\nStep 2\nStep 3\nStep 4');

		await waitFor(() => {
			expect(resizeContainer?.getAttribute('style')).toContain('height');
			expect(textarea.style.overflowY).toBe('auto');
		});
	}),
};

function AutoResizeWithFooterExample() {
	const [value, setValue] = useState('');
	const [submitted, setSubmitted] = useState('Nothing submitted yet.');

	return (
		<div className="w-96">
			<InputArea
				label="Add a note"
				autoResize={{ maxRows: 4 }}
				maxLength={500}
				value={value}
				onChange={(event) => setValue(event.currentTarget.value)}
				placeholder="Write a note…"
				footer={
					<>
						<span className="mr-auto text-xs text-muted-foreground">{value.length}/500</span>
						<Button type="button" variant="ghost" size="sm" disabled={!value} action={() => setValue('')}>
							Clear
						</Button>
						<Button type="button" size="sm" disabled={!value.trim()} action={() => setSubmitted(value)}>
							Add note
						</Button>
					</>
				}
			/>
			<p aria-live="polite" className="mt-3 text-xs text-muted-foreground">
				{submitted}
			</p>
		</div>
	);
}
AutoResizeWithFooterExample.displayName = 'AutoResizeWithFooterExample';

export const AutoResizeWithFooter: Story = {
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Compose a growing message field with a footer without covering the text.' } },
	},
	render: () => <AutoResizeWithFooterExample />,
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const textarea = canvas.getByRole('textbox', { name: 'Add a note' });
		const footer = canvasElement.querySelector<HTMLElement>('[data-slot="input-area-footer"]');

		await expect(footer).not.toBeNull();
		await userEvent.type(textarea, 'One{enter}Two{enter}Three{enter}Four{enter}Five');
		await expect(textarea).toHaveValue('One\nTwo\nThree\nFour\nFive');

		await waitFor(() => {
			expect(textarea.style.overflowY).toBe('auto');
			expect(footer?.getBoundingClientRect().top).toBeGreaterThanOrEqual(textarea.getBoundingClientRect().bottom);
		});

		await userEvent.click(footer!);
		await expect(textarea).toHaveFocus();
		await userEvent.click(canvas.getByRole('button', { name: 'Add note' }));
		await expect(canvas.getByText('One Two Three Four Five', { selector: 'p' })).toBeInTheDocument();
	}),
};
