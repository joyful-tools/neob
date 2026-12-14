import { cva } from 'class-variance-authority';

export const pillVariants = cva(
	`
		inline-flex shrink-0 items-center justify-center border-2 border-edge
		leading-none font-medium select-none
	`,
	{
		variants: {
			size: {
				xs: 'h-5 gap-0.5 px-1.5 text-[10px]',
				sm: 'h-7 gap-1.5 px-2.5 text-xs',
				md: 'h-8 gap-1.5 px-3 text-sm',
				lg: 'h-9 gap-2 px-3.5 text-base',
			},
			rounded: {
				full: 'rounded-full',
				md: 'rounded-md',
				sm: 'rounded-sm',
			},
			color: {
				default: 'bg-control text-control-foreground',
				cyan: 'bg-cyan neo-action text-cyan-darkest',
				gold: 'bg-gold neo-action text-gold-darkest',
				red: 'bg-red neo-action text-red-darkest',
				green: 'bg-green neo-action text-green-darkest',
				blue: 'bg-blue neo-action text-blue-darkest',
				purple: 'bg-purple neo-action text-purple-darkest',
				pink: 'bg-pink neo-action text-pink-darkest',
				yellow: 'bg-yellow neo-action text-yellow-darkest',
				zinc: 'bg-control text-control-foreground',
				white: 'border-button-edge bg-white neo-surface text-black',
			},
		},
		defaultVariants: {
			size: 'sm',
			rounded: 'full',
			color: 'default',
		},
	},
);
