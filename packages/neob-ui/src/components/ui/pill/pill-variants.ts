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
				cyan: 'bg-cyan text-cyan-darkest',
				gold: 'bg-gold text-gold-darkest',
				red: 'bg-red text-red-darkest',
				green: 'bg-green text-green-darkest',
				blue: 'bg-blue text-blue-darkest',
				purple: 'bg-purple text-purple-darkest',
				pink: 'bg-pink text-pink-darkest',
				yellow: 'bg-yellow text-yellow-darkest',
				zinc: 'bg-control text-control-foreground',
				white: 'border-button-edge bg-white text-black',
			},
		},
		defaultVariants: {
			size: 'sm',
			rounded: 'full',
			color: 'default',
		},
	},
);
