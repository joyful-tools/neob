import { useRef } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { LoadingBars } from '@/components/ui/loading-bars';
import { Meter } from '@/components/ui/meter';
import { Pill } from '@/components/ui/pill';
import { RadioGroup } from '@/components/ui/radio-group';
import { Select } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Tabs } from '@/components/ui/tabs';
import { Toggle } from '@/components/ui/toggle';
import { guardPlay } from '@/lib/storybook-interactions';

import { colorChannels, contrast, createFinishSampler, luminance } from '../../../../.storybook/color-contrast';

import type { PillProperties } from '@/components/ui/pill';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties } from 'react';

const pillColors = ['default', 'cyan', 'gold', 'red', 'green', 'blue', 'purple', 'pink', 'yellow', 'zinc', 'white'] satisfies NonNullable<
	PillProperties['color']
>[];

type ThemeOverrides = Partial<Record<`--${string}`, string>>;

interface ColorThemeProperties {
	readonly accent?: string;
	readonly gradients: boolean;
	readonly grain: boolean;
	readonly lightTheme?: ThemeOverrides;
	readonly darkTheme?: ThemeOverrides;
}

function ColorTheme({ accent, gradients, grain, lightTheme, darkTheme, darkMode }: ColorThemeProperties & { readonly darkMode: boolean }) {
	const themeScopeRef = useRef<HTMLDivElement>(null);
	const themeStyle: CSSProperties & ThemeOverrides = {
		'--neob-accent': accent || undefined,
		...(darkMode ? darkTheme : lightTheme),
		...(!gradients && { '--neob-surface-gradient': 'none', '--neob-action-gradient': 'none' }),
		...(!grain && { '--neob-grain': 'none' }),
	};
	return (
		<div ref={themeScopeRef} data-testid="theme-scope" className="neo-theme-root min-h-dvh p-6" style={themeStyle}>
			<section aria-label="Theme components" className="mx-auto max-w-3xl">
				<Card data-testid="theme-card">
					<Card.Content className="space-y-6 pt-6">
						<div className="flex flex-wrap gap-3">
							<Button>Save</Button>
							<Button variant="subtle">Cancel</Button>
							<Button variant="ghost">Reset</Button>
							<Button variant="danger">Delete</Button>
							<Button variant="link">Learn more</Button>
						</div>
						<Tabs defaultValue="general">
							<Tabs.List aria-label="Sections">
								<Tabs.Trigger value="general">General</Tabs.Trigger>
								<Tabs.Trigger value="members">Members</Tabs.Trigger>
							</Tabs.List>
						</Tabs>
						<div className="grid gap-4 sm:grid-cols-2">
							<Input label="Name" placeholder="Enter a name" />
							<Select label="Visibility" defaultValue="team" container={themeScopeRef} items={{ team: 'Team only', public: 'Public' }} />
						</div>
						<div className="flex flex-wrap items-center gap-5">
							<Checkbox label="Selected" defaultChecked />
							<Checkbox label="Invalid" error="This option is unavailable." defaultChecked />
							<Switch label="Enabled" defaultChecked />
							<Toggle defaultPressed>Pinned</Toggle>
							<RadioGroup defaultValue="one" aria-label="Choice">
								<RadioGroup.Item value="one" aria-label="One" />
							</RadioGroup>
						</div>
						<ButtonGroup defaultValue="all" aria-label="Filter">
							<ButtonGroup.Button value="all">All</ButtonGroup.Button>
							<ButtonGroup.Button value="active">Active</ButtonGroup.Button>
						</ButtonGroup>
						<Meter value={60} aria-label="Progress" />
						<div className="flex items-center gap-5">
							<Slider label="Volume" defaultValue={40} data-testid="theme-slider" />
							<LoadingBars />
						</div>
						<div className="flex flex-wrap gap-2">
							{pillColors.map((color) => (
								<Pill key={color} color={color} data-testid={`pill-${color}`}>
									{color}
								</Pill>
							))}
						</div>
					</Card.Content>
				</Card>
			</section>
		</div>
	);
}
ColorTheme.displayName = 'ColorTheme';

const meta = {
	tags: ['autodocs'],
	parameters: {
		docs: {
			description: {
				component:
					'Set --neob-accent for branding or override semantic CSS roles inside a neo-theme-root boundary. Compare components in the toolbar’s light and dark themes, with optional gradient and grain treatments.',
			},
		},
	},
	title: 'Foundations/Color Theme',
	args: { accent: '', gradients: true, grain: true, lightTheme: {}, darkTheme: {} },
	argTypes: {
		accent: {
			name: 'Accent override',
			control: 'color',
			description: 'Sets --neob-accent. Leave unset to use the library default.',
		},
		gradients: { control: 'boolean' },
		grain: { control: 'boolean' },
		lightTheme: {
			name: 'Light theme overrides',
			control: 'object',
			description:
				'CSS variables for light mode, for example { "--control": "oklch(95% 0.02 85)", "--control-foreground": "oklch(23% 0.01 85)" }.',
		},
		darkTheme: {
			name: 'Dark theme overrides',
			control: 'object',
			description: 'CSS variables for dark mode. All semantic roles and --palette-* colors can be overridden.',
		},
	},
	render: (args, context) => <ColorTheme {...args} darkMode={context.globals.theme === 'dark'} />,
} satisfies Meta<ColorThemeProperties>;

export default meta;
type Story = StoryObj<typeof meta>;

function resolveColor(probe: HTMLElement, token: string) {
	probe.style.color = `var(--${token})`;
	return getComputedStyle(probe).color;
}

function oklchHue(color: string) {
	return Number.parseFloat(color.split(' ')[2]);
}

function solidShadowColor(sample: CanvasRenderingContext2D, shadow: string) {
	const colors = shadow.match(/(?:oklch|oklab|rgba?|color)\([^)]*\)/g) ?? [];
	const color = colors.find((value) => colorChannels(sample, value)[3] > 0);
	if (!color) throw new Error('Solid control shadow is missing');
	return color;
}

function checkContrast(sample: CanvasRenderingContext2D, probe: HTMLElement, mode: string, ink: string, surface: string, minimum: number) {
	expect(contrast(sample, resolveColor(probe, ink), resolveColor(probe, surface)), `${mode}: ${ink} on ${surface}`).toBeGreaterThanOrEqual(
		minimum,
	);
}

function finishThemeTransitions(scope: HTMLElement) {
	for (const animation of scope.getAnimations({ subtree: true })) {
		if (animation instanceof CSSTransition) animation.finish();
	}
}

const verifyContrast: Story['play'] = guardPlay(async ({ canvasElement, args, step }) => {
	const canvas = within(canvasElement);
	await userEvent.tab();
	const firstButton = canvas.getByRole('button', { name: 'Save' });
	await expect(firstButton).toHaveFocus();
	expect(firstButton.matches(':focus-visible')).toBe(true);
	const scope = canvas.getByTestId('theme-scope');
	const showFinish = args.gradients && args.grain && globalThis.matchMedia('screen and (forced-colors: none)').matches;
	const sampleFinish = showFinish ? await createFinishSampler(scope) : undefined;
	const ownerDocument = canvasElement.ownerDocument;
	const root = ownerDocument.documentElement;
	const initialDark = root.classList.contains('dark');
	const sample = ownerDocument.createElement('canvas').getContext('2d', { willReadFrequently: true });
	if (!sample) throw new Error('Cannot sample rendered theme colors');
	const expectColor = (actual: string, expected: string) => {
		if (actual === expected) return;
		const channels = colorChannels(sample, actual);
		for (const [index, channel] of colorChannels(sample, expected).entries())
			expect(Math.abs(channels[index] - channel)).toBeLessThanOrEqual(1);
	};
	const probes: HTMLElement[] = [];
	const initialAccent = scope.style.getPropertyValue('--neob-accent');
	const seeds = [
		'oklch(38% 0.008 260)',
		'oklch(75% 0.12 195)',
		'oklch(68% 0.15 245)',
		'oklch(72% 0.15 30)',
		'#ffff00',
		'#00ff00',
		'#0000ff',
		'#ff00ff',
		'#808080',
		'#000000',
		'#ffffff',
	];
	try {
		for (const mode of ['light', 'dark']) {
			root.classList.toggle('dark', mode === 'dark');
			finishThemeTransitions(scope);
			for (const region of canvas.getAllByRole('region')) {
				const controls = within(region);
				const probe = ownerDocument.createElement('span');
				region.append(probe);
				probes.push(probe);
				const button = controls.getByRole('button', { name: 'Save' });
				const deleteButton = controls.getByRole('button', { name: 'Delete' });
				const tabList = controls.getByRole('tablist');
				await userEvent.click(controls.getByRole('button', { name: 'Cancel' }));
				await userEvent.tab({ shift: true });
				await expect(button).toHaveFocus();
				const checkbox = controls.getByRole('checkbox', { name: 'Selected' });
				const invalidCheckbox = controls.getByRole('checkbox', { name: 'Invalid' });
				const fields = [controls.getByRole('textbox', { name: 'Name' }), controls.getByRole('combobox', { name: 'Visibility' })];
				const radio = controls.getByRole('radio', { name: 'One' });
				const toggle = controls.getByRole('button', { name: 'Pinned' });
				const switchControl = controls.getByRole('switch', { name: 'Enabled' });
				const switchTrack = switchControl.firstElementChild?.firstElementChild;
				const switchTrackSurface = switchControl.firstElementChild;
				const switchThumb = switchControl.lastElementChild;
				if (!(switchTrack instanceof HTMLElement) || !(switchTrackSurface instanceof HTMLElement) || !(switchThumb instanceof HTMLElement))
					throw new TypeError('Switch parts are missing');
				const groupedButton = controls.getByRole('radio', { name: 'All' });
				const tab = controls.getByRole('tab', { selected: true });
				const inactiveTab = controls.getByRole('tab', { selected: false });
				const indicator = within(tabList).getByRole('presentation', { hidden: true });
				if (!(indicator instanceof HTMLElement)) throw new TypeError('Selected tab indicator is missing');
				const tabLabel = tab.textContent;
				if (!tabLabel) throw new Error('Selected tab label is missing');
				const meter = controls.getByRole('meter', { name: 'Progress' });
				const track = meter.firstElementChild;
				const fill = track?.firstElementChild;
				if (!(track instanceof HTMLElement) || !(fill instanceof HTMLElement)) throw new TypeError('Progress indicator is missing');
				await step(`${mode}: share the control outline and allow a track-only override`, () => {
					const sliderOutline = controls.getByTestId('theme-slider').querySelector('.border-track-edge');
					const loadingBars = controls.getByRole('status').querySelectorAll('[aria-hidden="true"]');
					if (!sliderOutline || loadingBars.length === 0) throw new Error('Slider outline or loading bars are missing');
					const outlinedElements = [track, sliderOutline, ...loadingBars];
					const controlBorder = getComputedStyle(button).borderTopColor;
					for (const element of outlinedElements) expectColor(getComputedStyle(element).borderTopColor, controlBorder);
					const initialTrackEdge = scope.style.getPropertyValue('--track-edge');
					try {
						scope.style.setProperty('--track-edge', 'oklch(60% 0.09 162)');
						const override = resolveColor(probe, 'track-edge');
						expect(override).not.toBe(controlBorder);
						for (const element of outlinedElements) expectColor(getComputedStyle(element).borderTopColor, override);
						expectColor(getComputedStyle(button).borderTopColor, controlBorder);
					} finally {
						if (initialTrackEdge) scope.style.setProperty('--track-edge', initialTrackEdge);
						else scope.style.removeProperty('--track-edge');
					}
				});
				const seedColors = new Set<string>();
				const green = resolveColor(probe, 'palette-green');
				const danger = resolveColor(probe, 'destructive');
				if (sampleFinish) {
					const card = controls.getByTestId('theme-card');
					const pill = controls.getByTestId('pill-red');
					const surface = getComputedStyle(scope).backgroundImage;
					const action = getComputedStyle(button).backgroundImage;
					expectColor(getComputedStyle(card).backgroundColor, resolveColor(probe, 'card'));
					expectColor(getComputedStyle(deleteButton).backgroundColor, resolveColor(probe, 'button-danger-face'));
					expectColor(getComputedStyle(deleteButton).color, resolveColor(probe, 'button-danger-foreground'));
					expect(action).not.toBe(surface);
					expect(getComputedStyle(card).backgroundRepeat).toBe('no-repeat, repeat');
					for (const element of [card, tabList, ...fields, switchThumb, track])
						expect(getComputedStyle(element).backgroundImage).toBe(surface);
					for (const element of [deleteButton, checkbox, radio, toggle, groupedButton, indicator, switchTrack, fill, pill])
						expect(getComputedStyle(element).backgroundImage).toBe(action);
					const link = controls.getByRole('button', { name: 'Learn more' });
					const linkStyle = getComputedStyle(link);
					const underline = getComputedStyle(link, '::after');
					expect(linkStyle.backgroundImage).toBe('none');
					expect(underline.borderBottomColor).toBe(linkStyle.color);
					expect(Number.parseFloat(underline.width)).toBeCloseTo(link.getBoundingClientRect().width, 1);
					expect(Number.parseFloat(underline.bottom)).toBeCloseTo((link.clientHeight - Number.parseFloat(linkStyle.lineHeight)) / 2);
					const caption = resolveColor(probe, 'muted-foreground');
					expect(sampleFinish(scope, caption), `${mode}: page caption`).toBeGreaterThanOrEqual(4.5);
					expect(sampleFinish(card, caption), `${mode}: card caption`).toBeGreaterThanOrEqual(4.5);
					expect(sampleFinish(tabList, danger), `${mode}: destructive on muted`).toBeGreaterThanOrEqual(4.5);
					expect(sampleFinish(deleteButton, getComputedStyle(deleteButton).color), `${mode}: danger action`).toBeGreaterThanOrEqual(4.5);
				}
				for (const seed of seeds) {
					scope.style.setProperty('--neob-accent', seed);
					finishThemeTransitions(scope);
					const face = resolveColor(probe, 'primary-container');
					const ink = resolveColor(probe, 'primary-container-foreground');
					const edge = resolveColor(probe, 'primary-container-edge');
					seedColors.add(face);
					expect(resolveColor(probe, 'palette-green')).toBe(green);
					expect(resolveColor(probe, 'destructive')).toBe(danger);
					if (mode === 'light') {
						expect(luminance(sample, resolveColor(probe, 'ring')), 'light: focus ring stays near-black').toBeLessThan(0.02);
					} else {
						expectColor(resolveColor(probe, 'ring'), resolveColor(probe, 'primary'));
					}
					for (const surface of ['background', 'card', 'field', 'popover', 'muted', 'primary-soft']) {
						for (const text of ['foreground', 'muted-foreground', 'primary', 'destructive'])
							checkContrast(sample, probe, mode, text, surface, 4.5);
						for (const outline of ['border', 'ring', 'ring-invalid']) checkContrast(sample, probe, mode, outline, surface, 3);
					}
					checkContrast(sample, probe, mode, 'control-foreground', 'control', 4.5);
					if (mode === 'light') checkContrast(sample, probe, mode, 'edge', 'control', 3);
					checkContrast(sample, probe, mode, 'primary-foreground', 'primary', 4.5);
					checkContrast(sample, probe, mode, 'primary-container-foreground', 'primary-container', 4.5);
					checkContrast(sample, probe, mode, 'primary-container', 'card', 3);
					checkContrast(sample, probe, mode, 'primary-container', 'background', 3);
					if (mode === 'dark') {
						checkContrast(sample, probe, mode, 'primary-container-edge', 'primary-container', 3);
						checkContrast(sample, probe, mode, 'shadow-ink', 'primary-container', 3);
					}
					checkContrast(sample, probe, mode, 'button-danger-foreground', 'button-danger-face', 4.5);
					checkContrast(sample, probe, mode, 'button-edge', 'button-danger-face', 3);
					checkContrast(sample, probe, mode, 'destructive-foreground', 'destructive', 4.5);
					await waitFor(
						() => {
							for (const element of [button, checkbox, radio, toggle, groupedButton]) {
								const style = getComputedStyle(element);
								expectColor(style.backgroundColor, face);
								expectColor(style.borderBottomColor, edge);
							}
							expectColor(getComputedStyle(indicator).backgroundColor, face);
							expectColor(getComputedStyle(indicator).borderBottomColor, edge);
							for (const element of [button, checkbox, radio, toggle, groupedButton, within(indicator).getByText(tabLabel)])
								expectColor(getComputedStyle(element).color, ink);
							expect(getComputedStyle(button, '::before').boxShadow).toContain(resolveColor(probe, 'ring'));
							expect(getComputedStyle(button, '::before').opacity).toBe('1');
							expectColor(getComputedStyle(switchTrack).backgroundColor, face);
							expectColor(getComputedStyle(switchTrackSurface).backgroundColor, resolveColor(probe, 'muted'));
							expectColor(getComputedStyle(switchThumb).backgroundColor, resolveColor(probe, 'control'));
							for (const icon of switchThumb.children) expectColor(getComputedStyle(icon).color, resolveColor(probe, 'control-foreground'));
							const fillStyle = getComputedStyle(fill);
							expectColor(fillStyle.backgroundColor, getComputedStyle(button).backgroundColor);
							const trackStyle = getComputedStyle(track);
							expectColor(trackStyle.borderColor, resolveColor(probe, 'track-edge'));
							expectColor(trackStyle.borderColor, getComputedStyle(button).borderColor);
							const fillContrast = sampleFinish
								? sampleFinish(track, fillStyle.backgroundColor)
								: contrast(sample, fillStyle.backgroundColor, trackStyle.backgroundColor);
							const outlineSurface = mode === 'dark' ? fill : track;
							const outlineContrast = sampleFinish
								? sampleFinish(outlineSurface, trackStyle.borderColor)
								: contrast(sample, trackStyle.borderColor, getComputedStyle(outlineSurface).backgroundColor);
							expect(fillContrast, `${mode}: progress fill against ${seed} track`).toBeGreaterThanOrEqual(3);
							expect(
								outlineContrast,
								`${mode}: progress outline against ${seed} ${mode === 'dark' ? 'fill' : 'track'}`,
							).toBeGreaterThanOrEqual(3);
							for (const field of fields) {
								const style = getComputedStyle(field);
								expectColor(style.backgroundColor, resolveColor(probe, 'field'));
								expectColor(style.color, resolveColor(probe, 'field-foreground'));
								expectColor(style.borderBottomColor, resolveColor(probe, 'edge'));
								if (mode === 'light')
									expect(
										contrast(sample, style.borderBottomColor, style.backgroundColor),
										'Field boundary contrast',
									).toBeGreaterThanOrEqual(3);
							}
							expectColor(getComputedStyle(inactiveTab).color, resolveColor(probe, 'foreground'));
							expectColor(getComputedStyle(invalidCheckbox).borderBottomColor, danger);
							expectColor(solidShadowColor(sample, getComputedStyle(invalidCheckbox).boxShadow), danger);
						},
						{ timeout: 3000 },
					);
					if (sampleFinish) expect(sampleFinish(button, ink), `${mode}: action on ${seed}`).toBeGreaterThanOrEqual(4.5);
					for (const pillColor of pillColors) {
						const style = getComputedStyle(controls.getByTestId(`pill-${pillColor}`));
						expect(style.borderBottomWidth).toBe('1px');
						expect(contrast(sample, style.color, style.backgroundColor), `${pillColor} pill text`).toBeGreaterThanOrEqual(4.5);
						if (mode === 'light' || (pillColor !== 'default' && pillColor !== 'zinc'))
							expect(contrast(sample, style.borderBottomColor, style.backgroundColor), `${pillColor} pill outline`).toBeGreaterThanOrEqual(
								3,
							);
						if (pillColor !== 'default' && pillColor !== 'zinc' && pillColor !== 'white') {
							expect(oklchHue(style.backgroundColor), `${pillColor} pill hue`).toBeCloseTo(
								oklchHue(resolveColor(probe, `palette-${pillColor}`)),
							);
						}
					}
				}
				expect(seedColors.size).toBeGreaterThanOrEqual(7);
				for (const checked of [false, true]) {
					await userEvent.click(invalidCheckbox);
					await expect(invalidCheckbox).toHaveAttribute('aria-checked', String(checked));
					await waitFor(() => {
						const style = getComputedStyle(invalidCheckbox);
						expectColor(style.borderTopColor, danger);
						expectColor(style.borderBottomColor, danger);
						expectColor(solidShadowColor(sample, style.boxShadow), danger);
					});
				}
			}
		}
	} finally {
		root.classList.toggle('dark', initialDark);
		if (initialAccent) scope.style.setProperty('--neob-accent', initialAccent);
		else scope.style.removeProperty('--neob-accent');
		for (const probe of probes) probe.remove();
	}
});

export const Default: Story = {
	parameters: { docs: { description: { story: 'Explore the default palette and the components that use each role.' } } },
	play: verifyContrast,
};

export const AccentOverride: Story = {
	parameters: { docs: { description: { story: 'Change one accent source and inspect the derived primary roles.' } } },
	args: { accent: 'oklch(62% 0.14 155)' },
	play: guardPlay(async ({ canvasElement }) => {
		if (!('__vitest_browser__' in globalThis)) return;
		const canvas = within(canvasElement);
		const scope = canvas.getByTestId('theme-scope');
		const card = canvas.getByTestId('theme-card');
		const button = canvas.getByRole('button', { name: 'Save' });
		const base = getComputedStyle(button).backgroundColor;
		const { cdp } = await import('vite-plus/test/browser');
		const session = cdp();
		try {
			scope.style.setProperty('--neob-grain', 'none');
			expect(getComputedStyle(card).backgroundImage).toContain('linear-gradient(');
			expect(getComputedStyle(button).backgroundImage).not.toContain('url(');
			scope.style.setProperty('--neob-action-gradient', 'none');
			expect(getComputedStyle(button).backgroundImage).toMatch(/^none(, none)?$/);
			expect(getComputedStyle(button).backgroundColor).toBe(base);
			scope.style.removeProperty('--neob-grain');
			expect(getComputedStyle(button).backgroundImage).toContain('url(');
			expect(getComputedStyle(button).backgroundImage).not.toContain('gradient(');
			scope.style.removeProperty('--neob-action-gradient');
			await session.send('Emulation.setEmulatedMedia', { features: [{ name: 'forced-colors', value: 'active' }] });
			for (const element of [scope, card, button]) expect(getComputedStyle(element).backgroundImage).toBe('none');
			const track = canvas.getByRole('meter').firstElementChild;
			const fill = track?.firstElementChild;
			if (!track || !fill) throw new Error('Progress indicator is missing');
			finishThemeTransitions(scope);
			expect(getComputedStyle(fill).backgroundColor).not.toBe(getComputedStyle(track).backgroundColor);
		} finally {
			scope.style.removeProperty('--neob-grain');
			scope.style.removeProperty('--neob-action-gradient');
			await session.send('Emulation.setEmulatedMedia', { features: [] });
		}
	}),
};

export const FullThemeOverride: Story = {
	parameters: {
		docs: { description: { story: 'Override light and dark surface, control, edge, shadow, and radius roles for a scoped theme.' } },
	},
	args: {
		accent: 'oklch(62% 0.14 245)',
		lightTheme: {
			'--neob-radius': '0.75rem',
			'--background': 'oklch(99% 0.004 85)',
			'--foreground': 'oklch(20% 0.01 85)',
			'--card': 'oklch(100% 0 0)',
			'--field': 'oklch(99% 0.004 85)',
			'--muted': 'oklch(96% 0.008 85)',
			'--control': 'oklch(97.5% 0.015 85)',
			'--control-foreground': 'oklch(18% 0.01 85)',
			'--edge': 'oklch(24% 0.01 85)',
			'--shadow-ink': 'var(--edge)',
		},
		darkTheme: {
			'--neob-radius': '0.75rem',
			'--background': 'oklch(14% 0 0)',
			'--foreground': 'oklch(97% 0.004 85)',
			'--card': 'oklch(20% 0 0)',
			'--field': 'oklch(17% 0 0)',
			'--muted': 'oklch(28% 0 0)',
			'--control': 'oklch(88% 0.015 85)',
			'--control-foreground': 'oklch(18% 0.01 85)',
			'--edge': 'oklch(6% 0 0)',
			'--shadow-ink': 'var(--edge)',
		},
	},
	play: guardPlay(async ({ canvasElement, args }) => {
		const canvas = within(canvasElement);
		const scope = canvas.getByTestId('theme-scope');
		const select = canvas.getByRole('combobox', { name: 'Visibility' });
		await userEvent.click(select);
		const popup = await within(scope).findByRole('listbox');
		const popupSurface = popup.parentElement;
		if (!popupSurface) throw new Error('Select popup surface is missing');
		expect(getComputedStyle(popup).getPropertyValue('--neob-accent').trim()).toBe(args.accent);
		expect(getComputedStyle(popupSurface).backgroundImage).toBe(getComputedStyle(select).backgroundImage);
		expect(getComputedStyle(select).borderTopLeftRadius).toBe('12px');
		expect(getComputedStyle(popupSurface).borderTopLeftRadius).toBe(getComputedStyle(select).borderTopLeftRadius);
		await userEvent.click(within(popup).getByRole('option', { name: 'Public' }));
		await expect(select).toHaveTextContent('Public');
	}),
};
