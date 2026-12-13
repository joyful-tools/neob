import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, KeyboardEvent, ReactNode } from 'react';

import { useQueuedAction } from '@/hooks/use-queued-action';
import { cn } from '@/lib/utilities';

import type { Action } from '@/lib/actions';

type ValidationMode = 'numeric' | 'alphanumeric';

interface OTPContextValue {
	readonly slots: string[];
	readonly disabled: boolean;
	readonly autoFocus: boolean;
	readonly validationMode: ValidationMode;
	readonly name?: string;
	readonly activeInputIndex: number;
	readonly focusInput: (index: number) => void;
	readonly onFocus: (index: number, input: HTMLInputElement) => void;
	readonly onBlur: () => void;
	readonly onKeyDown: (index: number, event: KeyboardEvent<HTMLInputElement>) => void;
	readonly insert: (index: number, text: string, typing?: boolean) => void;
	readonly clear: (index: number, backward?: boolean) => void;
	readonly registerInput: (index: number, element: HTMLInputElement | null) => void;
}

interface RootProperties {
	readonly children?: ReactNode;
	readonly length?: number;
	readonly name?: string;
	readonly defaultValue?: string;
	readonly value?: string;
	readonly onValueChange?: (value: string) => void;
	readonly action?: Action<[value: string]>;
	readonly disabled?: boolean;
	readonly autoFocus?: boolean;
	readonly validationMode?: ValidationMode;
	readonly className?: string;
	readonly autoSubmit?: boolean;
}

interface InputProperties {
	readonly index: number;
	readonly className?: string;
}

const INPUT_CLASS_NAME = `
	aspect-square size-12 grow rounded-lg border-2 border-edge bg-field
	text-center font-mono text-xl font-bold uppercase text-field-foreground
	shadow-cel-inset transition-all duration-[var(--duration-control)] ease-spring
	neo-focus-ring-focus isolate outline-hidden
	aria-invalid:neo-invalid
	placeholder:text-muted-foreground
	disabled:cursor-not-allowed disabled:opacity-disabled
	selection:bg-primary selection:text-primary-foreground
`;

function normalize(text: string, mode: ValidationMode, length: number): string {
	return text
		.replaceAll(mode === 'numeric' ? /\D/g : /[^\dA-Za-z]/g, '')
		.slice(0, length)
		.toUpperCase();
}

function createSlots(value: string, length: number): string[] {
	return Array.from({ length }, (_, index) => value[index] ?? '');
}

function getEntryIndex(slots: string[]): number {
	const firstEmpty = slots.indexOf('');
	return firstEmpty === -1 ? slots.length - 1 : firstEmpty;
}

function getFocusBoundary(slots: string[]): number {
	for (let index = slots.length - 1; index >= 0; index--) {
		if (slots[index]) return Math.min(index + 1, slots.length - 1);
	}
	return 0;
}

const OTPContext = createContext<OTPContextValue | undefined>(undefined);

function useOTPContext(): OTPContextValue {
	const context = useContext(OTPContext);
	if (!context) {
		throw new Error('OTPField.Input must be used within OTPField');
	}
	return context;
}

/**
 * Root container for the OTP input field.
 * Manages state, validation, and focus coordination between individual inputs.
 */
function OTPFieldRoot({
	children,
	length: requestedLength = 6,
	name,
	defaultValue,
	value: valueProperty,
	onValueChange,
	action,
	disabled = false,
	autoFocus = false,
	validationMode = 'alphanumeric',
	className,
	autoSubmit = false,
}: RootProperties) {
	const length = Number.isInteger(requestedLength) && requestedLength > 0 ? requestedLength : 6;
	const [slots, setSlots] = useState(() => createSlots(normalize(valueProperty ?? defaultValue ?? '', validationMode, length), length));
	const [focusedIndex, setFocusedIndex] = useState(-1);
	const { runAction, isPending } = useQueuedAction(action);
	const inputReferences = useRef<(HTMLInputElement | null)[]>([]);
	const pendingEdit = useRef<{ slots: string[]; focusIndex: number } | null>(null);

	const value = slots.join('');
	const normalizedValue = normalize(valueProperty ?? value, validationMode, length);
	if (normalizedValue !== value || slots.length !== length) {
		setSlots(createSlots(normalizedValue, length));
	}

	const boundary = getFocusBoundary(slots);
	const activeInputIndex = focusedIndex === -1 ? getEntryIndex(slots) : Math.min(focusedIndex, boundary);

	const registerInput = useCallback((index: number, element: HTMLInputElement | null) => {
		inputReferences.current[index] = element;
	}, []);

	useEffect(() => {
		const form = inputReferences.current[0]?.form;
		if (!form || valueProperty !== undefined) return;
		function reset(event: Event) {
			queueMicrotask(() => {
				if (!event.defaultPrevented) setSlots(createSlots(normalize(defaultValue ?? '', validationMode, length), length));
			});
		}
		form.addEventListener('reset', reset);
		return () => form.removeEventListener('reset', reset);
	}, [defaultValue, length, validationMode, valueProperty]);

	const focusInput = useCallback(
		(index: number) => {
			const input = inputReferences.current[Math.max(0, Math.min(index, boundary))];
			if (!input) return;
			input.focus();
			if (index === length) input.setSelectionRange(1, 1);
			else input.select();
		},
		[boundary, length],
	);

	function handleFocus(index: number, input: HTMLInputElement) {
		if (index > boundary) {
			focusInput(boundary);
			return;
		}
		setFocusedIndex(index);
		input.select();
	}

	function commit(nextSlots: string[], focusIndex: number) {
		const nextValue = nextSlots.join('');
		if (nextValue === value) {
			focusInput(focusIndex);
			return;
		}
		pendingEdit.current = { slots: nextSlots, focusIndex };
		setSlots(nextSlots);
		onValueChange?.(nextValue);
	}

	useLayoutEffect(() => {
		const edit = pendingEdit.current;
		pendingEdit.current = null;
		if (disabled) return;
		if (edit?.slots !== slots) {
			if (focusedIndex >= 0 && (edit || focusedIndex > boundary)) focusInput(focusedIndex);
			return;
		}
		focusInput(edit.focusIndex);
		if (value.length !== length) return;
		if (action) void runAction(value).catch(() => {});
		if (autoSubmit) inputReferences.current[0]?.form?.requestSubmit();
	}, [slots, value, length, disabled, focusedIndex, boundary, focusInput, action, runAction, autoSubmit]);

	function insert(index: number, text: string, typing = false) {
		if (disabled) return;
		const characters = normalize(text, validationMode, length);
		if (!characters) {
			focusInput(index);
			return;
		}
		const start = characters.length === length ? 0 : Math.min(index, boundary);
		const replacement = characters.slice(0, length - start);
		const nextSlots = [...slots];
		nextSlots.splice(start, replacement.length, ...replacement);
		const nextIndex = start + replacement.length;
		if (nextIndex < length || (typing && !nextSlots.includes(''))) {
			commit(nextSlots, nextIndex);
			return;
		}
		commit(nextSlots, getEntryIndex(nextSlots));
	}

	function clear(index: number, backward = false) {
		if (disabled) return;
		const target = backward && !slots[index] ? Math.max(0, index - 1) : index;
		if (!slots[target]) {
			focusInput(target);
			return;
		}
		const nextSlots = [...slots];
		nextSlots[target] = '';
		commit(nextSlots, target);
	}

	function handleKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
		if (disabled || event.nativeEvent.isComposing || event.altKey) return;
		const shortcut = event.ctrlKey || event.metaKey;
		switch (event.key) {
			case 'Backspace': {
				event.preventDefault();
				if (shortcut) {
					commit(createSlots('', length), 0);
				} else {
					clear(index, true);
				}
				break;
			}
			case 'Delete': {
				event.preventDefault();
				clear(index);
				break;
			}
			case 'ArrowLeft': {
				event.preventDefault();
				focusInput(shortcut ? 0 : index - 1);
				break;
			}
			case 'ArrowRight': {
				event.preventDefault();
				focusInput(shortcut ? boundary : Math.min(index + 1, boundary));
				break;
			}
			case 'ArrowUp':
			case 'Home': {
				event.preventDefault();
				focusInput(0);
				break;
			}
			case 'ArrowDown':
			case 'End': {
				event.preventDefault();
				focusInput(boundary);
				break;
			}
		}
	}

	const contextValue: OTPContextValue = {
		slots,
		disabled,
		autoFocus,
		validationMode,
		name,
		activeInputIndex,
		focusInput,
		onFocus: handleFocus,
		onBlur: () => setFocusedIndex(-1),
		onKeyDown: handleKeyDown,
		insert,
		clear,
		registerInput,
	};

	return (
		<OTPContext.Provider value={contextValue}>
			<div
				className={cn('flex items-center gap-2', className)}
				role="group"
				aria-busy={isPending || undefined}
				data-pending={isPending ? '' : undefined}
			>
				{children}
				{name && <input type="hidden" name={name} value={value} disabled={disabled} />}
			</div>
		</OTPContext.Provider>
	);
}

/** Individual OTP input field. Must be used within a Root component. */
function OTPFieldInput({ index, className }: InputProperties) {
	const {
		slots,
		disabled,
		autoFocus,
		validationMode,
		name,
		activeInputIndex,
		focusInput,
		onFocus,
		onBlur,
		onKeyDown,
		insert,
		clear,
		registerInput,
	} = useOTPContext();
	const [composition, setComposition] = useState<string | null>(null);
	const char = slots[index] ?? '';
	const numeric = validationMode === 'numeric';

	function handleInput(input: HTMLInputElement, native?: InputEvent) {
		if (disabled) return;
		if (composition !== null) {
			setComposition(input.value);
			return;
		}
		if (!input.value) {
			clear(index, native?.inputType === 'deleteContentBackward');
			return;
		}
		const typedText = native?.inputType === 'insertText' ? native.data : null;
		const text = typedText || input.value;
		const overflow = index === slots.length - 1 && typedText?.length === 1 && input.value.length > 1 && input.selectionStart === 2;
		input.value = char;
		if (!overflow) insert(index, text, typedText?.length === 1);
	}

	function attachInput(element: HTMLInputElement | null) {
		if (!element) return;
		registerInput(index, element);
		function handleBeforeInput(event: InputEvent) {
			if (event.inputType !== 'deleteContentBackward' || char || disabled || event.isComposing || !event.cancelable) return;
			event.preventDefault();
			clear(index, true);
		}
		element.addEventListener('beforeinput', handleBeforeInput);
		return () => {
			registerInput(index, null);
			element.removeEventListener('beforeinput', handleBeforeInput);
		};
	}

	return (
		<input
			ref={attachInput}
			className={cn(INPUT_CLASS_NAME, className)}
			type={numeric ? 'tel' : 'text'}
			inputMode={numeric ? 'numeric' : 'text'}
			pattern={numeric ? '[0-9]*' : undefined}
			value={composition ?? char}
			disabled={disabled}
			autoComplete={index === 0 ? 'one-time-code' : 'off'}
			autoCorrect="off"
			spellCheck={false}
			autoFocus={autoFocus && activeInputIndex === index}
			tabIndex={activeInputIndex === index ? 0 : -1}
			onFocus={(event) => onFocus(index, event.currentTarget)}
			onBlur={onBlur}
			onPaste={(event) => {
				event.preventDefault();
				insert(index, event.clipboardData?.getData('text/plain') ?? '');
			}}
			onKeyDown={(event) => {
				if (composition === null) onKeyDown(index, event);
			}}
			onInput={(event) => handleInput(event.currentTarget, event.nativeEvent)}
			onChange={(event) => {
				if (event.nativeEvent.type === 'change') handleInput(event.currentTarget);
			}}
			onCompositionStart={() => setComposition(char)}
			onCompositionEnd={(event) => {
				setComposition(null);
				if (event.data) insert(index, event.data);
			}}
			onPointerDown={(event) => {
				if (disabled || event.button !== 0) return;
				event.preventDefault();
				focusInput(index);
			}}
			aria-label={name ? `${name} digit ${index + 1}` : `Digit ${index + 1} of ${slots.length}`}
		/>
	);
}

OTPFieldRoot.displayName = 'OTPField';
OTPFieldInput.displayName = 'OTPField.Input';

export const OTPField = Object.assign(OTPFieldRoot, {
	Input: OTPFieldInput,
});
