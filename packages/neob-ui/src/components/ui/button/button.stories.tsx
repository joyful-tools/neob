import { EnvelopeIcon, ArrowRightIcon, PlusIcon } from '@phosphor-icons/react';
import { MotionGlobalConfig } from 'motion/react';
import { Component, ReactNode, useRef, useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { Spinner } from '@/components/ui/spinner';
import { guardPlay } from '@/lib/storybook-interactions';

import { Button } from './button';

import type { ButtonProperties } from './button';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Actions/Button',
	component: Button,
	parameters: {
		docs: {
			description: {
				component:
					'Button runs an action and handles pending feedback for asynchronous work. Use variant for emphasis, color for palette choices, and type="submit" inside a React form action.',
			},
		},
		layout: 'centered',
	},
	tags: ['autodocs'],
	beforeEach: () => {
		const skipAnimations = MotionGlobalConfig.skipAnimations;
		MotionGlobalConfig.skipAnimations = false;
		return () => {
			MotionGlobalConfig.skipAnimations = skipAnimations;
		};
	},
	argTypes: {
		variant: {
			control: 'select',
			options: ['default', 'danger', 'subtle', 'ghost', 'link', 'dark-default', 'dark-subtle', 'dark-ghost'],
		},
		color: {
			control: 'select',
			options: ['cyan', 'gold', 'zinc', 'coral', 'blue', 'purple', 'pink', 'yellow', 'red', 'green'],
		},
		size: {
			control: 'select',
			options: ['default', 'sm', 'lg', 'xl', 'icon'],
		},
		disabled: {
			control: 'boolean',
		},
	},
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;
const createProject = fn();

const colors = ['cyan', 'gold', 'zinc', 'coral', 'blue', 'purple', 'pink', 'yellow', 'red', 'green'] satisfies NonNullable<
	ButtonProperties['color']
>[];

const getButtonDepth = (button: HTMLElement) => getComputedStyle(button).getPropertyValue('--button-depth').trim();
const getButtonShadowColor = (button: HTMLElement) => getComputedStyle(button).getPropertyValue('--button-shadow-color').trim();
const getCelDepth = (button: HTMLElement, size: 'sm' | 'md' | 'lg') =>
	getComputedStyle(button).getPropertyValue(`--shadow-cel-depth-${size}`).trim();
const getButtonContentOpacity = (button: HTMLElement) => {
	const content = button.firstElementChild;
	if (!(content instanceof HTMLElement)) throw new TypeError('Button content is missing');
	return Number(getComputedStyle(content).opacity);
};
const getButtonSpinnerOpacity = (button: HTMLElement) => {
	const spinner = button.querySelector('[data-slot="button-spinner"]');
	return spinner instanceof HTMLElement ? Number(getComputedStyle(spinner).opacity) : 0;
};

async function expectDelayedSpinner(button: HTMLElement) {
	const initialWidth = button.getBoundingClientRect().width;
	await userEvent.click(button);
	await expect(button).toBeDisabled();
	await expect(button).toHaveAttribute('aria-busy', 'true');
	await expect(button).toHaveAttribute('data-pending');
	await expect(getButtonSpinnerOpacity(button)).toBe(0);
	await expect(getButtonContentOpacity(button)).toBe(1);
	await waitFor(() => expect(getButtonSpinnerOpacity(button)).toBe(1));
	await expect(button).toBeDisabled();
	await expect(button).toHaveAttribute('aria-busy', 'true');
	await waitFor(() => expect(getButtonContentOpacity(button)).toBe(0));
	await expect(button.getBoundingClientRect().width).toBe(initialWidth);
	await waitFor(() => expect(button).toBeEnabled());
	await expect(button).not.toHaveAttribute('aria-busy');
	await expect(button).not.toHaveAttribute('data-pending');
	await waitFor(() => expect(getButtonContentOpacity(button)).toBe(1));
	await waitFor(() => expect(button.querySelector('[data-slot="button-spinner"]')).not.toBeInTheDocument());
}

async function expectNoSpinnerDuringQuickAction(button: HTMLElement) {
	let spinnerVisible = false;
	let contentHidden = false;
	let animationFrame = 0;
	const observeLoadingVisuals = () => {
		spinnerVisible ||= getButtonSpinnerOpacity(button) > 0;
		contentHidden ||= getButtonContentOpacity(button) < 1;
		animationFrame = requestAnimationFrame(observeLoadingVisuals);
	};
	animationFrame = requestAnimationFrame(observeLoadingVisuals);

	try {
		await userEvent.click(button);
		await expect(button).toBeDisabled();
		await expect(button).toHaveAttribute('aria-busy', 'true');
		await expect(button).toHaveAttribute('data-pending');
		await expect(getButtonContentOpacity(button)).toBe(1);
		await waitFor(() => expect(button).toBeEnabled());
		await new Promise<void>((resolve) => setTimeout(resolve, 250));
		await expect(spinnerVisible).toBe(false);
		await expect(contentHidden).toBe(false);
		await expect(button.querySelector('[data-slot="button-spinner"]')).not.toBeInTheDocument();
		await expect(getButtonContentOpacity(button)).toBe(1);
	} finally {
		cancelAnimationFrame(animationFrame);
	}
}

export const Default: Story = {
	parameters: { docs: { description: { story: 'Start with a standard action; use the controls to change its label and appearance.' } } },
	render: (args) => <Button {...args} />,
	args: {
		children: 'Create project',
		action: createProject,
		variant: 'default',
	},
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const button = canvas.getByRole('button', { name: 'Create project' });
		await userEvent.click(button);
		await expect(createProject).toHaveBeenCalledTimes(1);
		await expect(getButtonDepth(button)).toBe(getCelDepth(button, 'sm'));
		await expect(getButtonShadowColor(button)).not.toBe('rgba(0, 0, 0, 0)');
	}),
};

export const Colors: Story = {
	parameters: { controls: { disable: true }, docs: { description: { story: 'Compare palette colors on filled and subtle actions.' } } },
	render: () => (
		<div className="space-y-6">
			{(['default', 'subtle'] satisfies ButtonProperties['variant'][]).map((variant) => (
				<section key={variant} aria-label={variant} className="space-y-3">
					<h3 className="font-bold capitalize">{variant}</h3>
					<div className="flex max-w-2xl flex-wrap gap-3">
						{colors.map((color) => (
							<Button key={color} variant={variant} color={color}>
								{color}
							</Button>
						))}
					</div>
				</section>
			))}
		</div>
	),
	play: guardPlay(async ({ canvasElement, step }) => {
		for (const variant of ['default', 'subtle'])
			await step(variant, async () => {
				const canvas = within(within(canvasElement).getByRole('region', { name: variant }));
				const button = canvas.getByRole('button', { name: 'gold' });
				await userEvent.click(button);
				await expect(button).toBeInTheDocument();
			});
	}),
};

export const Variants: Story = {
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Compare destructive, secondary, toolbar, and text actions in one place.' } },
	},
	render: () => (
		<div className="flex flex-wrap items-center gap-4">
			<Button variant="danger">Delete</Button>
			<Button variant="subtle">Subtle Button</Button>
			<Button variant="ghost">Ghost Button</Button>
			<Button variant="link">Link Button</Button>
		</div>
	),
	play: guardPlay(async ({ canvasElement, step }) => {
		await step('Destructive action', async () => {
			const canvas = within(canvasElement);
			const button = canvas.getByRole('button', { name: 'Delete' });
			await userEvent.click(button);
			await expect(button).toBeInTheDocument();
		});
		await step('Secondary action', async () => {
			const canvas = within(canvasElement);
			const button = canvas.getByRole('button', { name: 'Subtle Button' });
			await userEvent.click(button);
			await expect(button).toBeInTheDocument();
			await expect(getButtonDepth(button)).toBe(getCelDepth(button, 'sm'));
			await expect(getButtonShadowColor(button)).toBe('rgba(0, 0, 0, 0)');
			await expect(getComputedStyle(button).getPropertyValue('--button-shadow-depth-limit').trim()).toBe(getCelDepth(button, 'sm'));
		});
		await step('Toolbar action', async () => {
			const canvas = within(canvasElement);
			const button = canvas.getByRole('button', { name: 'Ghost Button' });
			await userEvent.click(button);
			await expect(button).toBeInTheDocument();
			expect(getComputedStyle(button).backgroundImage).toBe('none');
			await expect(getComputedStyle(button).getPropertyValue('--button-hover-depth').trim()).toBe(getCelDepth(button, 'sm'));
		});
		await step('Text action', async () => {
			const canvas = within(canvasElement);
			const button = canvas.getByRole('button', { name: 'Link Button' });
			await userEvent.tab();
			await expect(button).toHaveFocus();
			await waitFor(() => expect(getComputedStyle(button, '::after').scale).toBe('1'));
			expect(getComputedStyle(button, '::after').borderBottomWidth).toBe('1px');
			await userEvent.click(button);
			await expect(button).toBeInTheDocument();
		});
	}),
};

export const Sizes: Story = {
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Choose a button size for a dense row, a regular form, or a prominent call to action.' } },
	},
	render: () => (
		<div className="flex flex-wrap items-center gap-4">
			<Button size="sm">Small</Button>
			<Button>Default</Button>
			<Button size="lg">Large Button</Button>
			<Button size="xl">Extra Large</Button>
		</div>
	),
	play: guardPlay(async ({ canvasElement, step }) => {
		await step('Compact row action', async () => {
			const canvas = within(canvasElement);
			const button = canvas.getByRole('button', { name: 'Small' });
			await userEvent.click(button);
			await expect(button).toBeInTheDocument();
		});
		await step('Large action', async () => {
			const canvas = within(canvasElement);
			const button = canvas.getByRole('button', { name: 'Large Button' });
			await userEvent.click(button);
			await expect(button).toBeInTheDocument();
		});
		await step('Prominent call to action', async () => {
			const canvas = within(canvasElement);
			const button = canvas.getByRole('button', { name: 'Extra Large' });
			await userEvent.click(button);
			await expect(button).toBeInTheDocument();
		});
	}),
};

export const WithIcons: Story = {
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Use leading or trailing icons with text. Give icon-only actions an accessible name.' } },
	},
	render: () => (
		<div className="flex flex-wrap items-center gap-4">
			<Button size="icon" variant="subtle" aria-label="Close">
				✕
			</Button>
			<Button>
				<EnvelopeIcon className="size-4" />
				Email Login
			</Button>
			<Button>
				Next Step
				<ArrowRightIcon className="size-4" />
			</Button>
			<Button>
				<PlusIcon className="size-4" />
				Add Item
				<ArrowRightIcon className="size-4" />
			</Button>
		</div>
	),
	play: guardPlay(async ({ canvasElement, step }) => {
		await step('Named icon-only action', async () => {
			const canvas = within(canvasElement);
			const button = canvas.getByRole('button', { name: 'Close' });
			await userEvent.click(button);
			await expect(button).toBeInTheDocument();
		});
		await step('Leading icon', async () => {
			const canvas = within(canvasElement);
			const button = canvas.getByRole('button', { name: 'Email Login' });
			await userEvent.click(button);
			await expect(button).toBeInTheDocument();
		});
		await step('Trailing icon', async () => {
			const canvas = within(canvasElement);
			const button = canvas.getByRole('button', { name: 'Next Step' });
			await userEvent.click(button);
			await expect(button).toBeInTheDocument();
		});
		await step('Both icons', async () => {
			const canvas = within(canvasElement);
			const button = canvas.getByRole('button', { name: 'Add Item' });
			await userEvent.click(button);
			await expect(button).toBeInTheDocument();
		});
	}),
};

export const Disabled: Story = {
	parameters: { docs: { description: { story: 'Disable an unavailable action while keeping its label readable.' } } },
	args: {
		children: (
			<>
				<Spinner size="sm" />
				Disabled
			</>
		),
		disabled: true,
	},
	play: guardPlay(async ({ canvasElement }) => {
		const button = within(canvasElement).getByRole('button', { name: 'Disabled' });
		await expect(getButtonDepth(button)).toBe(getCelDepth(button, 'sm'));
		await expect(getButtonShadowColor(button)).toBe('rgba(0, 0, 0, 0)');
	}),
};

export const AsyncAction: Story = {
	beforeEach: () => {
		if (!('__vitest_browser__' in globalThis)) return;
		const matchMedia = globalThis.matchMedia;
		const motionQuery = matchMedia.call(globalThis, 'not all');
		Object.defineProperty(motionQuery, 'matches', { configurable: true, value: true });
		globalThis.matchMedia = (query: string) =>
			query === '(prefers-reduced-motion: reduce)' ? motionQuery : matchMedia.call(globalThis, query);
		return () => {
			globalThis.matchMedia = matchMedia;
		};
	},
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story:
					'Compare slow, quick, and cached saves. Pending actions disable the button; the spinner appears only when a save takes longer.',
			},
		},
	},
	render: () => {
		const actionCount = useRef(0);
		return (
			<div className="flex flex-wrap items-center gap-4">
				<Button action={() => new Promise<void>((resolve) => setTimeout(resolve, 600))}>Save changes</Button>
				<Button action={() => new Promise<void>((resolve) => setTimeout(resolve, 50))}>Quick save</Button>
				<Button
					action={() => {
						actionCount.current += 1;
						return new Promise<void>((resolve) => setTimeout(resolve, actionCount.current === 1 ? 600 : 50));
					}}
				>
					Save with cache
				</Button>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement, step }) => {
		const canvas = within(canvasElement);
		await step('Show feedback for a slow save', async () => {
			await expectDelayedSpinner(canvas.getByRole('button', { name: 'Save changes' }));
		});
		await step('Keep quick saves free of spinner flashes', async () => {
			const button = canvas.getByRole('button', { name: 'Quick save' });
			await expectNoSpinnerDuringQuickAction(button);
			await expectNoSpinnerDuringQuickAction(button);
		});
		await step('Keep quick saves free of spinner flashes with motion enabled', async () => {
			if (!('__vitest_browser__' in globalThis)) return;
			const motionQuery = globalThis.matchMedia('(prefers-reduced-motion: reduce)');
			Object.defineProperty(motionQuery, 'matches', { value: false });
			motionQuery.dispatchEvent(new MediaQueryListEvent('change', { matches: false }));
			await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
			const button = canvas.getByRole('button', { name: 'Quick save' });
			await expectNoSpinnerDuringQuickAction(button);
			await expectNoSpinnerDuringQuickAction(button);
		});
		await step('Reset the delay after a slow save', async () => {
			const button = canvas.getByRole('button', { name: 'Save with cache' });
			await expectDelayedSpinner(button);
			await expectNoSpinnerDuringQuickAction(button);
		});
	}),
};

export const Counter: Story = {
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Run a synchronous action that updates local state immediately.' } },
	},
	render: () => {
		const [count, setCount] = useState(0);
		return <Button action={() => setCount((currentCount) => currentCount + 1)}>Count {count}</Button>;
	},
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const button = canvas.getByRole('button', { name: 'Count 0' });
		await userEvent.click(button);
		await waitFor(() => expect(button).toBeEnabled());
		await expect(canvas.getByRole('button', { name: 'Count 1' })).not.toHaveAttribute('aria-busy');
		await expect(button).not.toHaveAttribute('data-pending');
		await waitFor(() => expect(button.querySelector('[data-slot="button-spinner"]')).not.toBeInTheDocument());
	}),
};

export const FormAction: Story = {
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Submit buttons inherit pending feedback from a React form action, including the delay for quick submissions.',
			},
		},
	},
	render: () => (
		<div className="flex flex-wrap gap-4">
			<form action={() => new Promise<void>((resolve) => setTimeout(resolve, 600))}>
				<Button type="submit">Submit form</Button>
			</form>
			<form action={() => new Promise<void>((resolve) => setTimeout(resolve, 50))}>
				<Button type="submit">Quick submit</Button>
			</form>
		</div>
	),
	play: guardPlay(async ({ canvasElement, step }) => {
		const canvas = within(canvasElement);
		await step('Show pending feedback for a slow submission', async () => {
			await expectDelayedSpinner(canvas.getByRole('button', { name: 'Submit form' }));
		});
		await step('Keep quick submissions free of spinner flashes', async () => {
			await expectNoSpinnerDuringQuickAction(canvas.getByRole('button', { name: 'Quick submit' }));
		});
	}),
};

class ActionErrorBoundary extends Component<{ readonly children: ReactNode }, { readonly error: Error | null }> {
	state: { readonly error: Error | null } = { error: null };

	static getDerivedStateFromError(error: Error) {
		return { error };
	}

	render() {
		if (this.state.error) {
			return <p role="alert">{this.state.error.message}</p>;
		}
		return this.props.children;
	}
}

export const RejectedAction: Story = {
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'A rejected action reaches the nearest React error boundary, which displays an error in place of the action.',
			},
		},
	},
	render: () => (
		<ActionErrorBoundary>
			<Button
				action={async () => {
					await new Promise<void>((resolve) => setTimeout(resolve, 25));
					throw new Error("The workspace couldn't be saved.");
				}}
			>
				Save changes
			</Button>
		</ActionErrorBoundary>
	),
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole('button', { name: 'Save changes' }));
		await expect(await canvas.findByRole('alert')).toHaveTextContent("The workspace couldn't be saved.");
	}),
};
