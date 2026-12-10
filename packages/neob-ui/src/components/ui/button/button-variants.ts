import { cva } from 'class-variance-authority';

const standardButtonStyles = `
	button-physical rounded-lg border-2 border-edge text-sm font-bold
`;

const raisedButtonStyles = `
	[--button-rest-shadow-color:var(--shadow-cel-color-default)]
`;

const subtleButtonStyles = `
	[--button-rest-shadow-color:transparent]
	[--button-hover-shadow-color:var(--shadow-cel-color-default)]
	[--button-shadow-depth-limit:var(--shadow-cel-depth-sm)]
`;

const ghostButtonStyles = `
	border-transparent [--button-hover-depth:var(--shadow-cel-depth-sm)] [--button-rest-shadow-color:transparent] [--button-hover-shadow-color:transparent]
	hover:border-edge active:border-edge aria-expanded:border-edge data-pressed:border-edge
`;

export const buttonVariants = cva(
	`
		neo-focus-ring
		relative isolate inline-flex cursor-pointer items-center justify-center
		gap-2 whitespace-nowrap outline-hidden select-none
		disabled:pointer-events-none disabled:opacity-disabled data-pending:opacity-100
	`,
	{
		variants: {
			variant: {
				default: `
					${standardButtonStyles}
					${raisedButtonStyles}
					border-button-edge bg-button-face text-button-face-foreground
				`,
				danger: `
					${standardButtonStyles}
					${raisedButtonStyles}
					border-button-edge bg-button-danger-face text-button-danger-foreground
				`,
				subtle: `
					${standardButtonStyles}
					${subtleButtonStyles}
					bg-control text-control-foreground
				`,
				ghost: `
					${standardButtonStyles}
					${ghostButtonStyles}
				`,
				link: `
					underline-slide font-semibold text-primary active:[--underline-slide-thickness:2px]
				`,
				// Dark variants for use on dark backgrounds (player pages)
				'dark-default': `
					${standardButtonStyles}
					${raisedButtonStyles}
					border-button-dark-edge bg-zinc text-white
				`,
				'dark-subtle': `
					${standardButtonStyles}
					${subtleButtonStyles}
					border-button-dark-edge bg-black text-white
				`,
				'dark-ghost': `
					${standardButtonStyles}
					${ghostButtonStyles}
					text-white
				`,
			},
			color: {
				cyan: 'bg-cyan text-black',
				gold: 'bg-gold text-black',
				zinc: 'bg-zinc text-white',
				coral: 'bg-coral text-black',
				blue: 'bg-blue text-black',
				purple: 'bg-purple text-black',
				pink: 'bg-pink text-black',
				yellow: 'bg-yellow text-black',
				red: 'bg-red text-black',
				green: 'bg-green text-black',
			},
			size: {
				default: 'h-10 px-4 py-2',
				sm: 'h-8 rounded-md px-3 py-1 text-xs',
				lg: 'h-12 rounded-xl px-8 py-3 text-base',
				xl: 'h-14 rounded-xl px-8 py-4 text-xl font-black uppercase',
				icon: 'size-10 p-0',
			},
		},
		compoundVariants: [
			{
				variant: ['default', 'subtle', 'danger', 'dark-default', 'dark-subtle'],
				color: ['cyan', 'gold', 'coral', 'blue', 'purple', 'pink', 'yellow', 'red', 'green'],
				class: 'border-button-edge',
			},
			{
				variant: ['default', 'subtle', 'danger', 'dark-default', 'dark-subtle'],
				color: 'zinc',
				class: 'border-button-dark-edge',
			},
			// Link variant should have no padding/height - it's inline text
			{
				variant: 'link',
				class: 'h-auto p-0',
			},
		],
		defaultVariants: {
			variant: 'default',
			size: 'default',
		},
	},
);
