import { useState } from 'react';
import { action } from 'storybook/actions';
import { expect, fireEvent, fn, userEvent, within } from 'storybook/test';

import { Button } from '@/components/ui/button';
import { guardPlay } from '@/lib/storybook-interactions';

import { OTPField } from './otp-field';

import type { Meta, StoryObj } from '@storybook/react-vite';

/**
 * OTPField is a one-time passcode grid input field.
 *
 * ### Usage
 * ```tsx
 * import { OTPField } from '@joyful-tools/neob';
 *
 * <OTPField value={otp} onValueChange={setOtp} length={6}>
 *   {Array.from({ length: 6 }, (_, index) => <OTPField.Input key={index} index={index} />)}
 * </OTPField>
 * ```
 */
const meta = {
	title: 'Inputs/OTPField',
	component: OTPField,
	parameters: {
		layout: 'centered',
	},
	tags: ['autodocs'],
} satisfies Meta<typeof OTPField>;

export default meta;
type Story = StoryObj<typeof meta>;

async function expectSelected(input: HTMLElement) {
	await expect(input).toHaveFocus();
	await expect(input).toHaveProperty('selectionStart', 0);
	await expect(input).toHaveProperty('selectionEnd', 1);
}

function FourDigits() {
	return (
		<>
			<OTPField.Input index={0} />
			<OTPField.Input index={1} />
			<OTPField.Input index={2} />
			<OTPField.Input index={3} />
		</>
	);
}
FourDigits.displayName = 'FourDigits';

export const Default: Story = {
	args: {
		length: 6,
	},
	render: (args) => {
		const [value, setValue] = useState('');
		return (
			<div className="flex flex-col items-center gap-4">
				<h3 className="font-display text-lg font-bold">Enter Verification Code</h3>
				<OTPField
					{...args}
					value={value}
					onValueChange={(nextValue) => {
						setValue(nextValue);
						action('otp-field-change')(nextValue);
					}}
				>
					<OTPField.Input index={0} />
					<OTPField.Input index={1} />
					<OTPField.Input index={2} />
					<div className="mx-1 text-xl font-bold">-</div>
					<OTPField.Input index={3} />
					<OTPField.Input index={4} />
					<OTPField.Input index={5} />
				</OTPField>
				<p className="text-xs text-muted-foreground">Current Value: {value || '(empty)'}</p>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const inputs = canvas.getAllByRole('textbox');
		await userEvent.type(inputs[0], '123456');
		await expect(canvas.getByText('Current Value: 123456')).toBeInTheDocument();

		await userEvent.click(inputs[1]);
		await expectSelected(inputs[1]);
		await userEvent.keyboard('2');
		await expectSelected(inputs[2]);
		await userEvent.keyboard('a4b');
		await expect(canvas.getByText('Current Value: 12A4B6')).toBeInTheDocument();
		await expectSelected(inputs[5]);
		await userEvent.keyboard('{ArrowLeft}b');
		await expectSelected(inputs[5]);
		await userEvent.keyboard('c9');
		await expect(canvas.getByText('Current Value: 12A4BC')).toBeInTheDocument();
		await userEvent.click(inputs[5]);
		await expectSelected(inputs[5]);
		await userEvent.keyboard('5');
		await expect(canvas.getByText('Current Value: 12A4B5')).toBeInTheDocument();
	}),
};

export const NumericPaste: Story = {
	args: {
		length: 4,
	},
	render: (args) => {
		const [value, setValue] = useState('');
		return (
			<div className="flex flex-col items-center gap-4">
				<h3 className="font-display text-lg font-bold">Enter Numeric Code</h3>
				<OTPField
					{...args}
					value={value}
					validationMode="numeric"
					onValueChange={(nextValue) => {
						setValue(nextValue);
						action('otp-field-numeric-change')(nextValue);
					}}
				>
					<FourDigits />
				</OTPField>
				<p className="text-xs text-muted-foreground">Current Value: {value || '(empty)'}</p>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const inputs = canvas.getAllByRole('textbox');

		await userEvent.click(inputs[0]);
		await expect(inputs[0]).toHaveFocus();
		await userEvent.keyboard('0{ArrowRight}');
		await userEvent.click(inputs[3]);
		await expect(inputs[1]).toHaveFocus();
		await userEvent.paste(' 2-3 ');
		await expect(canvas.getByText('Current Value: 023')).toBeInTheDocument();
		await expect(inputs[3]).toHaveFocus();
		await userEvent.paste('12ab34');
		await expect(canvas.getByText('Current Value: 1234')).toBeInTheDocument();
		await expect(inputs[0]).toHaveValue('1');
		await expect(inputs[1]).toHaveValue('2');
		await expect(inputs[2]).toHaveValue('3');
		await expect(inputs[3]).toHaveValue('4');

		await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
		await userEvent.paste('abc !');
		await userEvent.keyboard('x');
		await expect(canvas.getByText('Current Value: 1234')).toBeInTheDocument();
		await expectSelected(inputs[1]);
		await userEvent.keyboard('8');
		await expect(canvas.getByText('Current Value: 1834')).toBeInTheDocument();
		await userEvent.keyboard('{ArrowLeft}');
		await userEvent.paste('9');
		await expect(canvas.getByText('Current Value: 1934')).toBeInTheDocument();
		await expectSelected(inputs[2]);
		await userEvent.paste('876');
		await expect(canvas.getByText('Current Value: 1987')).toBeInTheDocument();
		await expectSelected(inputs[3]);
		await userEvent.paste('012-34 56');
		await expect(canvas.getByText('Current Value: 0123')).toBeInTheDocument();
		await expectSelected(inputs[3]);
	}),
};

export const Editing: Story = {
	args: { length: 4, defaultValue: '12', autoFocus: true, validationMode: 'numeric', onValueChange: fn(), action: fn() },
	render: (args) => (
		<OTPField {...args}>
			<FourDigits />
		</OTPField>
	),
	play: guardPlay(async ({ canvasElement, args }) => {
		const inputs = within(canvasElement).getAllByRole('textbox');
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
	}),
};

export const Autofill: Story = {
	...Editing,
	args: { length: 4, validationMode: 'numeric', action: fn() },
	play: guardPlay(async ({ canvasElement, args }) => {
		const inputs = canvasElement.querySelectorAll('input');
		await userEvent.click(inputs[0]);
		await expect(inputs[0]).toHaveAttribute('autocomplete', 'one-time-code');
		fireEvent.input(inputs[0], { target: { value: '0123' }, inputType: 'insertReplacementText' });
		await expect(args.action).toHaveBeenCalledWith('0123');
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
	}),
};

export const Composition: Story = {
	...Editing,
	args: { length: 4, onValueChange: fn(), action: fn() },
	play: guardPlay(async ({ canvasElement, args }) => {
		const inputs = within(canvasElement).getAllByRole('textbox');
		await userEvent.click(inputs[0]);
		fireEvent.compositionStart(inputs[0]);
		fireEvent.input(inputs[0], { target: { value: 'aa' }, inputType: 'insertCompositionText', isComposing: true });
		fireEvent.keyDown(inputs[0], { key: 'Backspace', isComposing: true });
		await expect(inputs[0]).toHaveFocus();
		await expect(args.onValueChange).not.toHaveBeenCalled();
		fireEvent.compositionEnd(inputs[0], { data: 'a' });
		await expect(inputs[0]).toHaveValue('A');
		await expect(inputs[1]).toHaveFocus();
		await userEvent.paste('b-0 c');
		await expect(args.onValueChange).toHaveBeenCalledTimes(2);
		await expect(args.action).toHaveBeenCalledWith('AB0C');
	}),
};

export const Disabled: Story = {
	...Editing,
	args: { length: 4, disabled: true, name: 'code', defaultValue: '1234', onValueChange: fn(), action: fn() },
	play: guardPlay(async ({ canvasElement, args }) => {
		const inputs = within(canvasElement).getAllByRole('textbox');
		for (const input of inputs) await expect(input).toBeDisabled();
		await expect(canvasElement.querySelector('input[name="code"]')).toBeDisabled();
		const clipboardData = new DataTransfer();
		clipboardData.setData('text/plain', '5678');
		fireEvent.paste(inputs[1], { clipboardData });
		fireEvent.keyDown(inputs[2], { key: 'Backspace' });
		await expect(args.onValueChange).not.toHaveBeenCalled();
		await expect(args.action).not.toHaveBeenCalled();
	}),
};

export const Controlled: Story = {
	args: { length: 4, validationMode: 'numeric', action: fn() },
	render: (args) => {
		const [value, setValue] = useState('');
		return (
			<div className="flex flex-col gap-4">
				<Button type="button" action={() => setValue('')}>
					Clear
				</Button>
				<OTPField {...args} value={value} onValueChange={setValue}>
					<FourDigits />
				</OTPField>
				<Button type="button" action={() => setValue('5678')}>
					Prefill
				</Button>
				<p className="text-xs text-muted-foreground">Current Value: {value || '(empty)'}</p>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement, args }) => {
		const canvas = within(canvasElement);
		const inputs = canvas.getAllByRole('textbox');
		const clear = canvas.getByRole('button', { name: 'Clear' });
		const prefill = canvas.getByRole('button', { name: 'Prefill' });
		await userEvent.click(clear);
		await userEvent.tab();
		await expect(inputs[0]).toHaveFocus();
		await userEvent.keyboard('1234');
		await userEvent.keyboard('{ArrowLeft}{Backspace}');
		await expect(canvas.getByText('Current Value: 124')).toBeInTheDocument();
		await expect(inputs[2]).toHaveFocus();
		await expect(inputs[3]).toHaveValue('4');
		await userEvent.tab();
		await expect(prefill).toHaveFocus();
		await userEvent.tab({ shift: true });
		await expect(inputs[2]).toHaveFocus();
		await userEvent.keyboard('8');
		await expect(canvas.getByText('Current Value: 1284')).toBeInTheDocument();
		await expect(inputs[3]).toHaveFocus();
		await userEvent.keyboard('{Home}{Delete}{ArrowRight}{Delete}{End}4');
		await expect(inputs[0]).toHaveFocus();
		await expect(canvas.getByText('Current Value: 84')).toBeInTheDocument();
		await userEvent.paste('01');
		await expect(canvas.getByText('Current Value: 0184')).toBeInTheDocument();
		await expectSelected(inputs[2]);
		await userEvent.keyboard('{Control>}{Backspace}{/Control}');
		await expect(canvas.getByText('Current Value: (empty)')).toBeInTheDocument();
		await expect(inputs[0]).toHaveFocus();
		await userEvent.click(prefill);
		await expect(inputs[0]).toHaveValue('5');
		await expect(inputs[3]).toHaveValue('8');
		await expect(prefill).toHaveFocus();
		await userEvent.click(clear);
		for (const input of inputs) await expect(input).toHaveValue('');
		await expect(args.action).toHaveBeenCalledTimes(3);
	}),
};

export const RejectedEdit: Story = {
	...Editing,
	args: { length: 4, value: '1234', onValueChange: fn(), action: fn() },
	play: guardPlay(async ({ canvasElement, args }) => {
		const inputs = within(canvasElement).getAllByRole('textbox');
		await userEvent.click(inputs[1]);
		await userEvent.keyboard('0');
		await expect(args.onValueChange).toHaveBeenCalledWith('1034');
		await expect(inputs[1]).toHaveValue('2');
		await expectSelected(inputs[1]);
		await userEvent.paste('4321');
		await expect(args.onValueChange).toHaveBeenLastCalledWith('4321');
		await expectSelected(inputs[1]);
		await expect(args.action).not.toHaveBeenCalled();
	}),
};

export const SingleDigit: Story = {
	args: { length: 1, defaultValue: 'a', name: 'code', onValueChange: fn(), action: fn() },
	render: (args) => (
		<form className="flex items-center gap-4">
			<OTPField {...args}>
				<OTPField.Input index={0} />
			</OTPField>
			<Button type="reset">Reset</Button>
		</form>
	),
	play: guardPlay(async ({ canvasElement, args }) => {
		const canvas = within(canvasElement);
		const input = canvas.getByRole('textbox', { name: 'code digit 1' });
		await expect(input).toHaveValue('A');
		await userEvent.click(input);
		await userEvent.keyboard('a{ArrowRight}');
		await expectSelected(input);
		await expect(args.action).not.toHaveBeenCalled();
		await userEvent.paste('-b2');
		await expectSelected(input);
		await expect(args.action).toHaveBeenCalledWith('B');
		await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
		await expect(input).toHaveValue('A');
		await expect(args.onValueChange).toHaveBeenCalledTimes(1);
		await expect(args.action).toHaveBeenCalledTimes(1);
	}),
};

export const FormSubmission: Story = {
	args: {
		length: 4,
		action: fn(),
	},
	render: (args) => {
		const [value, setValue] = useState('');
		const [submittedValue, setSubmittedValue] = useState('');
		const [submissions, setSubmissions] = useState(0);
		return (
			<form
				className="flex flex-col items-center gap-4"
				onSubmit={(event) => {
					event.preventDefault();
					const formData = new FormData(event.currentTarget);
					const nextSubmittedValue = formData.get('verificationCode');
					setSubmittedValue(typeof nextSubmittedValue === 'string' ? nextSubmittedValue : '');
					setSubmissions((count) => count + 1);
					action('otp-field-form-submit')();
				}}
			>
				<h3 className="font-display text-lg font-bold">Form Submission</h3>
				<OTPField
					{...args}
					name="verificationCode"
					autoSubmit
					value={value}
					onValueChange={(nextValue) => {
						setValue(nextValue);
						action('otp-field-form-change')(nextValue);
					}}
				>
					<FourDigits />
				</OTPField>
				<p className="text-xs text-muted-foreground">Current Value: {value || '(empty)'}</p>
				<p className="text-xs text-muted-foreground">Submitted Value: {submittedValue || '(empty)'}</p>
				<p className="text-xs text-muted-foreground">Submissions: {submissions}</p>
			</form>
		);
	},
	play: guardPlay(async ({ canvasElement, args }) => {
		const canvas = within(canvasElement);
		const inputs = canvas.getAllByRole('textbox');
		await userEvent.type(inputs[0], 'ab1');
		await expect(args.action).not.toHaveBeenCalled();
		await expect(canvas.getByText('Submissions: 0')).toBeInTheDocument();
		await userEvent.keyboard('234');
		await expect(canvas.getByText('Current Value: AB12')).toBeInTheDocument();
		await expect(canvas.getByText('Submitted Value: AB12')).toBeInTheDocument();
		await userEvent.keyboard('{Home}a');
		await userEvent.paste('ab-12');
		await userEvent.paste('!!');
		await expect(canvas.getByText('Submissions: 1')).toBeInTheDocument();
		await userEvent.paste('00-xy');
		await expect(canvas.getByText('Submitted Value: 00XY')).toBeInTheDocument();
		await expect(canvas.getByText('Submissions: 2')).toBeInTheDocument();
		await expect(args.action).toHaveBeenCalledTimes(2);
		await expect(args.action).toHaveBeenLastCalledWith('00XY');
	}),
};
