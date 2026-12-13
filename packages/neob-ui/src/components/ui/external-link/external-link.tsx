import { ArrowSquareOutIcon } from '@phosphor-icons/react';
import { type AnchorHTMLAttributes, type ReactNode, type Ref } from 'react';

import { cn } from '@/lib/utilities';

export interface ExternalLinkProperties extends AnchorHTMLAttributes<HTMLAnchorElement> {
	readonly ref?: Ref<HTMLAnchorElement>;
	readonly children: ReactNode;
	readonly openInNewTab?: boolean;
	readonly showIcon?: boolean;
}

/**
 * ExternalLink is an anchor link that defaults to opening in a new tab,
 * applying an underline slide animation and rendering a sliding icon on hover/focus.
 */
export function ExternalLink({ children, openInNewTab = true, showIcon = true, className, ref, ...properties }: ExternalLinkProperties) {
	return (
		<a
			ref={ref}
			target={openInNewTab ? '_blank' : undefined}
			rel={openInNewTab ? 'noopener noreferrer' : undefined}
			className={cn(
				'group neo-focus-ring relative inline-flex max-w-full items-center underline-slide font-semibold text-black outline-hidden active:[--underline-slide-thickness:2px] dark:text-white',
				className,
			)}
			{...properties}
		>
			<span className="min-w-0 wrap-anywhere">{children}</span>
			{showIcon && (
				<span className="ml-1 inline-flex w-4 shrink-0 -translate-x-1 items-center opacity-0 transition-[translate,opacity] duration-150 ease-out group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100">
					<ArrowSquareOutIcon className="size-3.5 shrink-0" weight="bold" data-testid="icon" />
				</span>
			)}
		</a>
	);
}
ExternalLink.displayName = 'ExternalLink';
