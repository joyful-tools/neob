import { Fragment, useState } from 'react';
import { expect, fireEvent, fn, userEvent, within } from 'storybook/test';

import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { guardPlay } from '@/lib/storybook-interactions';

import { OTPField } from './otp-field';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Inputs/OTP Field',
	component: OTPField,
	parameters: {
		docs: {
			description: {
				component:
					'OTPField collects a fixed-length code through individual inputs. Compose Input slots, choose numeric or alphanumeric validation, and use action or autoSubmit when the code is complete.',
			},
		},
		layout: 'centered',
	},
	tags: ['autodocs'],
	args: { onValueChange: fn(), action: fn() },
} satisfies Meta<typeof OTPField>;

export default meta;
type Story = StoryObj<typeof meta>;

async function expectSelected(input: HTMLElement) {
	await expect(input).toHaveFocus();
	await expect(input).toHaveProperty('selectionStart', 0);
	await expect(input).toHaveProperty('selectionEnd', 1);
}

export const Default: Story = {
	parameters: { docs: { description: { story: 'Pair a device using a six-character code with a visual separator.' } } },
	name: 'Grouped device code',
	args: { length: 6 },
	argTypes: { length: { control: { type: 'number', min: 1, max: 8, step: 1 } } },
	render: ({ length = 6, ...args }) => (
		<div className="flex flex-col items-center gap-3">
			<h3 className="font-display text-lg font-bold">Pair a device</h3>
			<p className="text-sm text-muted-foreground">Enter the code shown on your other device.</p>
			<OTPField {...args} length={length}>
				{Array.from({ length }, (_, index) => (
					<Fragment key={index}>
						{index === 3 && <span aria-hidden="true">–</span>}
						<OTPField.Input index={index} />
					</Fragment>
				))}
			</OTPField>
		</div>
	),
	play: guardPlay(async ({ canvasElement, args, step }) => {
		const inputs = within(canvasElement).getAllByRole('textbox');

		await step('Commit composed text once and paste the rest across the separator', async () => {
			await userEvent.click(inputs[0]);
			fireEvent.compositionStart(inputs[0]);
			fireEvent.input(inputs[0], { target: { value: 'aa' }, inputType: 'insertCompositionText', isComposing: true });
			fireEvent.keyDown(inputs[0], { key: 'Backspace', isComposing: true });
			await expect(inputs[0]).toHaveFocus();
			await expect(args.onValueChange).not.toHaveBeenCalled();
			fireEvent.compositionEnd(inputs[0], { data: 'a' });
			await expect(inputs[0]).toHaveValue('A');
			await expect(inputs[1]).toHaveFocus();
			await userEvent.paste('b0-c d2');
			await expect(args.onValueChange).toHaveBeenCalledTimes(2);
			await expect(args.action).toHaveBeenCalledWith('AB0CD2');
		});

		await step('Retype a selected character and keep editing across groups', async () => {
			await userEvent.keyboard('{Control>}{Backspace}{/Control}123456');
			await expect(args.action).toHaveBeenLastCalledWith('123456');
			await userEvent.click(inputs[1]);
			await expectSelected(inputs[1]);
			await userEvent.keyboard('2');
			await expectSelected(inputs[2]);
			await userEvent.keyboard('a4b');
			await expect(args.onValueChange).toHaveBeenLastCalledWith('12A4B6');
			await expectSelected(inputs[5]);
			await userEvent.keyboard('{ArrowLeft}b');
			await expectSelected(inputs[5]);
			await userEvent.keyboard('c9');
			await expect(args.action).toHaveBeenLastCalledWith('12A4BC');
			await userEvent.click(inputs[5]);
			await expectSelected(inputs[5]);
			await userEvent.keyboard('5');
			await expect(args.action).toHaveBeenLastCalledWith('12A4B5');
		});
	}),
};

export const Numeric: Story = {
	parameters: { docs: { description: { story: 'Adjust code length, enter digits, and reset the form.' } } },
	name: 'Adjustable numeric code',
	args: { validationMode: 'numeric', defaultValue: '12', autoFocus: true, name: 'code' },
	argTypes: { length: { control: false } },
	render: (args) => {
		const [length, setLength] = useState(4);
		return (
			<div className="flex flex-col items-center gap-4">
				<Slider
					className="w-56"
					label={`Code length: ${length}`}
					mode="ticks"
					min={1}
					max={6}
					value={length}
					onInput={(digits) => {
						if (typeof digits === 'number') setLength(digits);
					}}
				/>
				<form className="flex flex-col items-center gap-3" onSubmit={(event) => event.preventDefault()}>
					<OTPField {...args} length={length}>
						{Array.from({ length }, (_, index) => (
							<OTPField.Input key={index} index={index} />
						))}
					</OTPField>
					<Button type="reset" variant="subtle" size="sm">
						Reset code
					</Button>
				</form>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement, args, step }) => {
		const canvas = within(canvasElement);
		const inputs = canvas.getAllByRole<HTMLInputElement>('textbox');
		const reset = canvas.getByRole('button', { name: 'Reset code' });

		await step('Resume a partial code and correct a digit without shifting its neighbors', async () => {
			await expect(inputs[2]).toHaveFocus();
			await userEvent.keyboard('34{ArrowLeft}');
			await expectSelected(inputs[2]);
			await userEvent.keyboard('3');
			await expectSelected(inputs[3]);
			await expect(args.onValueChange).toHaveBeenCalledTimes(2);
			await expect(args.action).toHaveBeenCalledTimes(1);
			await expect(args.action).toHaveBeenCalledWith('1234');
			await userEvent.keyboard('{ArrowLeft}{Delete}');
			await expect(args.onValueChange).toHaveBeenLastCalledWith('124');
			await expect(inputs[2]).toHaveValue('');
			await expect(inputs[2]).toHaveFocus();
			await expect(inputs[3]).toHaveValue('4');
			await userEvent.keyboard('9');
			await expect(args.action).toHaveBeenLastCalledWith('1294');
			await expectSelected(inputs[3]);
		});

		await step('Navigate to either end and backspace to the first digit', async () => {
			await userEvent.keyboard('{ArrowUp}');
			await expectSelected(inputs[0]);
			await userEvent.keyboard('{ArrowDown}');
			await expectSelected(inputs[3]);
			await userEvent.keyboard('{Meta>}{ArrowLeft}{/Meta}');
			await expectSelected(inputs[0]);
			await userEvent.keyboard('{Control>}{ArrowRight}{/Control}');
			await expectSelected(inputs[3]);
			await userEvent.keyboard('{Backspace}');
			await expect(inputs[3]).toHaveValue('');
			await expect(inputs[3]).toHaveFocus();
			await userEvent.keyboard('{Backspace}');
			await expect(args.onValueChange).toHaveBeenLastCalledWith('12');
			await expect(inputs[2]).toHaveValue('');
			await expect(inputs[2]).toHaveFocus();
			await userEvent.keyboard('{Home}{ArrowLeft}');
			await expectSelected(inputs[0]);
			await userEvent.keyboard('{End}');
			await expect(inputs[2]).toHaveFocus();
			await userEvent.keyboard('{Backspace}{Backspace}{Backspace}');
			await expect(inputs[0]).toHaveFocus();
			await expect(args.onValueChange).toHaveBeenLastCalledWith('');
			await expect(args.action).toHaveBeenCalledTimes(2);
		});

		await step('Filter formatted pastes and overwrite only the intended slots', async () => {
			await userEvent.keyboard('0{ArrowRight}');
			await userEvent.click(inputs[3]);
			await expect(inputs[1]).toHaveFocus();
			await userEvent.paste(' 2-3 ');
			await expect(args.onValueChange).toHaveBeenLastCalledWith('023');
			await expect(inputs[3]).toHaveFocus();
			await userEvent.paste('12ab34');
			await expect(args.action).toHaveBeenLastCalledWith('1234');
			await expect(inputs.map((input) => input.value)).toEqual(['1', '2', '3', '4']);
			await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
			await userEvent.paste('abc !');
			await userEvent.keyboard('x');
			await expect(args.onValueChange).toHaveBeenLastCalledWith('1234');
			await expectSelected(inputs[1]);
			await userEvent.keyboard('8');
			await expect(args.onValueChange).toHaveBeenLastCalledWith('1834');
			await userEvent.keyboard('{ArrowLeft}');
			await userEvent.paste('9');
			await expect(args.onValueChange).toHaveBeenLastCalledWith('1934');
			await expectSelected(inputs[2]);
			await userEvent.paste('876');
			await expect(args.onValueChange).toHaveBeenLastCalledWith('1987');
			await expectSelected(inputs[3]);
			await userEvent.paste('012-34 56');
			await expect(args.onValueChange).toHaveBeenLastCalledWith('0123');
			await expectSelected(inputs[3]);
		});

		await step('Accept autofill and mobile keyboard edits', async () => {
			await userEvent.click(reset);
			args.action?.mockClear();
			await userEvent.click(inputs[0]);
			await expect(inputs[0]).toHaveAttribute('autocomplete', 'one-time-code');
			fireEvent.input(inputs[0], { target: { value: '0123' }, inputType: 'insertReplacementText' });
			await expect(args.action).toHaveBeenLastCalledWith('0123');
			await expectSelected(inputs[3]);
			await userEvent.click(inputs[1]);
			fireEvent.input(inputs[1], { target: { value: '1' }, inputType: 'insertText', data: '1' });
			await expectSelected(inputs[2]);
			inputs[2].setSelectionRange(1, 1);
			await userEvent.keyboard('7');
			await expect(args.action).toHaveBeenLastCalledWith('0173');
			await expectSelected(inputs[3]);
			fireEvent.input(inputs[3], { target: { value: '9876' }, inputType: 'insertReplacementText' });
			await expect(args.action).toHaveBeenLastCalledWith('9876');
			await expect(args.action).toHaveBeenCalledTimes(3);
			await expectSelected(inputs[3]);
			fireEvent.input(inputs[3], { target: { value: '' }, inputType: 'deleteContentBackward' });
			await expect(inputs[3]).toHaveValue('');
			fireEvent(inputs[3], new InputEvent('beforeinput', { inputType: 'deleteContentBackward', bubbles: true, cancelable: true }));
			await expect(inputs[2]).toHaveValue('');
			await expect(inputs[2]).toHaveFocus();
			fireEvent.input(inputs[2], { target: { value: '23' }, inputType: 'insertText', data: '23' });
			await expect(args.action).toHaveBeenLastCalledWith('9823');
			await expectSelected(inputs[3]);
			fireEvent.change(inputs[0], { target: { value: '01-24' } });
			await expect(args.action).toHaveBeenLastCalledWith('0124');
			await expectSelected(inputs[3]);
		});

		await step('Shorten the code to one digit and restore its default', async () => {
			const slider = canvas.getByRole('slider');
			args.onValueChange?.mockClear();
			args.action?.mockClear();
			await userEvent.click(slider);
			await userEvent.keyboard('{Home}');
			const input = canvas.getByRole('textbox', { name: 'code digit 1' });
			await expect(canvas.getAllByRole('textbox')).toHaveLength(1);
			await userEvent.click(reset);
			await expect(input).toHaveValue('1');
			await userEvent.click(input);
			await userEvent.keyboard('1{ArrowRight}');
			await expectSelected(input);
			await expect(args.action).not.toHaveBeenCalled();
			await userEvent.paste('-23');
			await expectSelected(input);
			await expect(args.action).toHaveBeenLastCalledWith('2');
			await userEvent.click(reset);
			await expect(input).toHaveValue('1');
			await expect(args.onValueChange).toHaveBeenCalledTimes(1);
			await expect(args.action).toHaveBeenCalledTimes(1);
			fireEvent.change(slider, { target: { value: '4' } });
			await userEvent.click(reset);
			await expect(canvas.getAllByRole<HTMLInputElement>('textbox').map((slot) => slot.value)).toEqual(['1', '2', '', '']);
		});
	}),
};

export const Controlled: Story = {
	name: 'Controlled with validation',
	parameters: {
		docs: { description: { story: 'Validate an invitation code in application state and provide example and clear actions.' } },
		controls: { include: ['disabled', 'autoFocus', 'name'] },
	},
	render: ({ onValueChange, ...args }) => {
		const example = '5678';
		const [value, setValue] = useState('');
		const [invalid, setInvalid] = useState(false);
		function updateCode(code: string) {
			const rejected = /[IO]/.test(code);
			setInvalid(rejected);
			if (!rejected) setValue(code);
		}
		return (
			<div className="flex flex-col items-center gap-3">
				<h3 className="font-display text-lg font-bold">Invitation code</h3>
				<OTPField
					{...args}
					length={example.length}
					value={value}
					onValueChange={(code) => {
						onValueChange?.(code);
						updateCode(code);
					}}
				>
					{Array.from({ length: example.length }, (_, index) => (
						<OTPField.Input key={index} index={index} />
					))}
				</OTPField>
				{invalid ? (
					<p role="alert" className="text-sm text-destructive">
						Try 1 or 0 instead of I or O.
					</p>
				) : (
					<p className="text-sm text-muted-foreground">Invitation codes don’t use I or O.</p>
				)}
				<div className="flex gap-2">
					<Button type="button" size="sm" action={() => updateCode(example)}>
						Use example
					</Button>
					<Button type="button" size="sm" variant="subtle" action={() => updateCode('')}>
						Clear
					</Button>
				</div>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement, args, step }) => {
		const canvas = within(canvasElement);
		const inputs = canvas.getAllByRole('textbox');
		const prefill = canvas.getByRole('button', { name: 'Use example' });
		const clear = canvas.getByRole('button', { name: 'Clear' });

		await step('Reject ambiguous letters without losing the selected character', async () => {
			await userEvent.click(prefill);
			await userEvent.click(clear);
			await userEvent.tab({ shift: true });
			await userEvent.tab({ shift: true });
			await expect(inputs[0]).toHaveFocus();
			await userEvent.keyboard('1234');
			await userEvent.click(inputs[1]);
			await userEvent.keyboard('o');
			await expect(args.onValueChange).toHaveBeenLastCalledWith('1O34');
			await expect(canvas.getByRole('alert')).toBeInTheDocument();
			await expect(inputs[1]).toHaveValue('2');
			await expectSelected(inputs[1]);
			await userEvent.paste('43I1');
			await expect(args.onValueChange).toHaveBeenLastCalledWith('43I1');
			await expectSelected(inputs[1]);
			await expect(args.action).toHaveBeenCalledTimes(1);
		});

		await step('Tab away and back to a gap, then fill multiple gaps', async () => {
			await userEvent.keyboard('{ArrowRight}{Backspace}');
			await expect(canvas.queryByRole('alert')).not.toBeInTheDocument();
			await expect(args.onValueChange).toHaveBeenLastCalledWith('124');
			await expect(inputs[2]).toHaveFocus();
			await expect(inputs[3]).toHaveValue('4');
			await userEvent.tab();
			await expect(prefill).toHaveFocus();
			await userEvent.tab({ shift: true });
			await expect(inputs[2]).toHaveFocus();
			await userEvent.keyboard('8');
			await expect(args.action).toHaveBeenLastCalledWith('1284');
			await expect(inputs[3]).toHaveFocus();
			await userEvent.keyboard('{Home}{Delete}{ArrowRight}{Delete}{End}4');
			await expect(inputs[0]).toHaveFocus();
			await expect(args.onValueChange).toHaveBeenLastCalledWith('84');
			await userEvent.paste('01');
			await expect(args.action).toHaveBeenLastCalledWith('0184');
			await expectSelected(inputs[2]);
		});

		await step('Clear and prefill without completing the code again', async () => {
			await userEvent.keyboard('{Control>}{Backspace}{/Control}');
			await expect(args.onValueChange).toHaveBeenLastCalledWith('');
			await expect(inputs[0]).toHaveFocus();
			await userEvent.click(prefill);
			await expect(inputs[0]).toHaveValue('5');
			await expect(inputs[3]).toHaveValue('8');
			await expect(prefill).toHaveFocus();
			await userEvent.click(clear);
			for (const input of inputs) await expect(input).toHaveValue('');
			await expect(args.action).toHaveBeenCalledTimes(3);
		});
	}),
};

export const FormSubmission: Story = {
	name: 'Auto-submit',
	parameters: {
		docs: { description: { story: 'Verify an email automatically when a complete code is entered.' } },
		controls: { include: ['autoFocus'] },
	},
	render: (args) => {
		const example = '00XY';
		const [submitted, setSubmitted] = useState('');
		const verified = submitted === example;
		return (
			<form
				aria-label="Email verification"
				className="flex flex-col items-center gap-3"
				onSubmit={(event) => {
					event.preventDefault();
					const code = new FormData(event.currentTarget).get('verificationCode');
					if (typeof code === 'string') setSubmitted(code);
				}}
				onReset={() => setSubmitted('')}
			>
				<h3 className="font-display text-lg font-bold">Verify your email</h3>
				<OTPField {...args} name="verificationCode" autoSubmit length={example.length} disabled={verified}>
					{Array.from({ length: example.length }, (_, index) => (
						<OTPField.Input key={index} index={index} />
					))}
				</OTPField>
				{verified ? (
					<>
						<p role="status" className="text-sm font-bold">
							Email verified
						</p>
						<Button type="reset" size="sm" variant="subtle">
							Start over
						</Button>
					</>
				) : (
					<p className="text-sm text-muted-foreground" role="status">
						{submitted && 'That code didn’t match. '}Enter {example} to verify automatically.
					</p>
				)}
			</form>
		);
	},
	play: guardPlay(async ({ canvasElement, args, step }) => {
		const canvas = within(canvasElement);
		const inputs = canvas.getAllByRole('textbox');
		const form = canvas.getByRole('form');
		const onSubmit = fn();
		form.addEventListener('submit', onSubmit);
		try {
			await step('Submit once per complete code and retry with a new one', async () => {
				await userEvent.type(inputs[0], 'ab1');
				await expect(args.action).not.toHaveBeenCalled();
				await expect(onSubmit).not.toHaveBeenCalled();
				await userEvent.keyboard('234');
				await expect(args.action).toHaveBeenLastCalledWith('AB12');
				await expect(canvas.getByRole('status')).toHaveTextContent('That code didn’t match.');
				await userEvent.keyboard('{Home}a');
				await userEvent.paste('ab-12');
				await userEvent.paste('!!');
				await expect(onSubmit).toHaveBeenCalledTimes(1);
				await userEvent.paste('00-xy');
				await expect(canvas.getByRole('status')).toHaveTextContent('Email verified');
				await expect(onSubmit).toHaveBeenCalledTimes(2);
				await expect(args.action).toHaveBeenCalledTimes(2);
				await expect(args.action).toHaveBeenLastCalledWith('00XY');
			});

			await step('Lock the verified code until the form is reset', async () => {
				for (const input of inputs) await expect(input).toBeDisabled();
				await expect(form.querySelector('input[name="verificationCode"]')).toBeDisabled();
				const clipboardData = new DataTransfer();
				clipboardData.setData('text/plain', '5678');
				fireEvent.paste(inputs[1], { clipboardData });
				fireEvent.keyDown(inputs[2], { key: 'Backspace' });
				await expect(args.onValueChange).toHaveBeenLastCalledWith('00XY');
				await expect(args.action).toHaveBeenCalledTimes(2);
				await expect(onSubmit).toHaveBeenCalledTimes(2);
				await userEvent.click(canvas.getByRole('button', { name: 'Start over' }));
				for (const input of inputs) {
					await expect(input).toBeEnabled();
					await expect(input).toHaveValue('');
				}
			});
		} finally {
			form.removeEventListener('submit', onSubmit);
		}
	}),
};
