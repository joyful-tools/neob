import { XCircleIcon } from '@phosphor-icons/react';
import { AnimatePresence, motion } from 'motion/react';
import { useState, useEffect, useRef } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	tags: ['autodocs'],
	title: 'Experiments/Stack Overlay',
	parameters: {
		docs: {
			story: { inline: false, height: '480px' },
			description: {
				component:
					'A local experimental composition for a scroll-driven invitation. The panel becomes fixed near the center of a release guide and dims the background. The hook and demo live in this story file.',
			},
		},
		layout: 'fullscreen',
	},
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function useStackOverlay() {
	const [dismissed, setDismissed] = useState(false);

	const overlayRef = useRef<HTMLDivElement>(null);
	const dimmerRef = useRef<HTMLDivElement>(null);

	const prevScrollYRef = useRef(0);
	const prevScrollDirectionRef = useRef<'up' | 'down'>('down');
	const currentOverlayTopRef = useRef(0);
	const overlayHeightRef = useRef(384);
	const percentageRef = useRef(0);

	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			if (!dismissed && e.key === 'Escape') {
				e.preventDefault();
				e.stopPropagation();
				setDismissed(true);
			}
		};
		globalThis.addEventListener('keydown', handleKeyDown, { capture: true });
		return () => globalThis.removeEventListener('keydown', handleKeyDown, { capture: true });
	}, [dismissed]);

	useEffect(() => {
		if (dismissed) return;

		const overlay = overlayRef.current;
		if (!overlay) return;

		const updateLayout = () => {
			const currentScrollY = window.scrollY;
			const innerHeight = window.innerHeight;
			const overlayHeight = overlayHeightRef.current;
			const minOverlayTop = innerHeight * 1.618;
			const overlayWhitespace = (innerHeight - overlayHeight) / 2;

			const direction = currentScrollY > prevScrollYRef.current ? 'down' : 'up';

			if (direction === 'up' && prevScrollDirectionRef.current === 'down') {
				currentOverlayTopRef.current = Math.max(currentOverlayTopRef.current, currentScrollY + overlayWhitespace);
			} else if (
				direction === 'down' &&
				prevScrollDirectionRef.current === 'up' &&
				currentOverlayTopRef.current - overlayWhitespace > currentScrollY + innerHeight
			) {
				currentOverlayTopRef.current = currentScrollY + innerHeight + overlayWhitespace;
			}

			prevScrollYRef.current = currentScrollY;
			prevScrollDirectionRef.current = direction;

			const overlayTop = Math.max(minOverlayTop, currentOverlayTopRef.current);
			const isFixed = currentScrollY > overlayTop - overlayWhitespace;
			const percentage = Math.max(0, Math.min(1, (currentScrollY + innerHeight - overlayTop) / ((innerHeight + overlayHeight) / 2)));
			percentageRef.current = percentage;

			overlay.style.position = isFixed ? 'fixed' : 'absolute';
			overlay.style.top = isFixed ? `${overlayWhitespace}px` : `${overlayTop}px`;

			const dimmer = dimmerRef.current;
			if (dimmer) {
				dimmer.style.opacity = (percentage * 0.4).toString();
				dimmer.style.pointerEvents = percentage > 0 ? 'auto' : 'none';
			}
		};

		const resizeObserver = new ResizeObserver((entries) => {
			for (const entry of entries) {
				if (entry.target instanceof HTMLElement) {
					overlayHeightRef.current = entry.target.offsetHeight;
					updateLayout();
				}
			}
		});
		resizeObserver.observe(overlay);

		const handleScroll = () => {
			updateLayout();
		};

		const handleResize = () => {
			updateLayout();
		};

		window.addEventListener('scroll', handleScroll, { passive: true });
		window.addEventListener('resize', handleResize);

		updateLayout();

		return () => {
			window.removeEventListener('scroll', handleScroll);
			window.removeEventListener('resize', handleResize);
			resizeObserver.disconnect();
		};
	}, [dismissed]);

	const handleDimmerClick = () => {
		if (percentageRef.current === 1) {
			setDismissed(true);
		}
	};

	return {
		dismissed,
		setDismissed,
		overlayRef,
		dimmerRef,
		handleDimmerClick,
	};
}

function StackOverlayDemo() {
	const { dismissed, setDismissed, overlayRef, dimmerRef, handleDimmerClick } = useStackOverlay();

	const initialMinOverlayTop = globalThis.window === undefined ? 0 : window.innerHeight * 1.618;

	return (
		<div className="relative min-h-[350vh]">
			<article className="mx-auto flex max-w-2xl flex-col gap-8 p-6 font-sans text-foreground">
				<header>
					<p className="text-sm text-muted-foreground">Project handbook</p>
					<h1 className="font-display text-3xl font-bold">Preparing a release</h1>
					<p className="mt-4 leading-relaxed">
						Use this guide to take a project from the first preview to a shared production release. Scroll to see the team invitation enter
						the page.
					</p>
				</header>
				{[
					{
						title: 'Choose the scope',
						text: 'Write down the changes in this release and the people who need to review them. Keep follow-up work in a separate milestone so reviewers can focus on the current proposal.',
					},
					{
						title: 'Prepare a preview',
						text: 'Create a preview build with realistic sample data. Check the main workflows at a narrow and wide viewport, and make sure the loading and error states explain what is happening.',
					},
					{
						title: 'Ask for review',
						text: 'Share the preview with your team. Give each reviewer a clear task, such as checking keyboard navigation, verifying a form, or reading through the new copy.',
					},
					{
						title: 'Resolve feedback',
						text: 'Collect review comments in the project and link each change to its discussion. Recheck the affected workflow after a fix so the final preview reflects what will ship.',
					},
					{
						title: 'Check configuration',
						text: 'Review the production environment and access settings with a maintainer. Confirm that the release uses the intended branch and that everyone knows how to reach the deployment history.',
					},
					{
						title: 'Publish the release',
						text: 'Deploy the reviewed version and verify that the project opens correctly. Keep the previous version available while the team checks the production workflows.',
					},
					{
						title: 'Share what changed',
						text: 'Publish a short release note describing the improvements and any steps people need to take. Link back to the project so the team can report feedback in one place.',
					},
				].map(({ title, text }) => (
					<section key={title}>
						<h2 className="mb-3 font-display text-xl font-bold">{title}</h2>
						<p className="leading-relaxed">{text}</p>
					</section>
				))}
			</article>

			<AnimatePresence>
				{!dismissed && (
					<>
						<motion.div
							ref={dimmerRef}
							initial={{ opacity: 0 }}
							exit={{ opacity: 0 }}
							transition={{ duration: 0.12 }}
							className="fixed inset-0 z-10 cursor-pointer bg-black"
							style={{ opacity: 0 }}
							onClick={handleDimmerClick}
						/>
						<motion.div
							ref={overlayRef}
							initial={{ opacity: 0, scale: 1.08 }}
							animate={{ opacity: 1, scale: 1 }}
							exit={{ opacity: 0, scale: 1.08 }}
							transition={{ type: 'spring', stiffness: 550, damping: 28 }}
							className="absolute left-1/2 z-10 flex h-96 max-h-[90vh] w-64 -translate-x-1/2 flex-col rounded-xl border-4 border-edge bg-card text-card-foreground shadow-cel-lg"
							style={{
								top: `${initialMinOverlayTop}px`,
							}}
						>
							<div className="absolute top-2 right-2">
								<button
									type="button"
									className="neo-focus-ring cursor-pointer p-1 transition-transform hover:scale-105 active:scale-95"
									aria-label="Close overlay"
									onClick={() => setDismissed(true)}
								>
									<XCircleIcon size={24} weight="bold" />
								</button>
							</div>
							<div className="flex flex-1 flex-col items-center justify-center p-6 text-center font-bold">
								<div className="mb-2 text-xl">Invite your team</div>
								<div className="text-sm font-normal text-muted-foreground">
									Reviewers can inspect previews and leave feedback before the release. Dismiss this reminder to keep reading.
								</div>
							</div>
						</motion.div>
					</>
				)}
			</AnimatePresence>
		</div>
	);
}
StackOverlayDemo.displayName = 'StackOverlayDemo';

export const Default: Story = {
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Scroll down to bring the overlay into view, then dismiss it with its close action or Escape.' } },
	},
	render: () => <StackOverlayDemo />,
};
