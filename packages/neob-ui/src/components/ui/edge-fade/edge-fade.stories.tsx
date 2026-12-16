import { useCallback, useRef, useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { Button } from '@/components/ui/button';
import { guardPlay } from '@/lib/storybook-interactions';

import { EdgeFade, useEdgeFade } from './index';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Layout/Edge Fade',
	component: EdgeFade,
	tags: ['autodocs'],
	parameters: {
		docs: {
			description: {
				component:
					'EdgeFade adds scroll-aware fades to a bounded viewport. Choose x, y, or both axes; use render for an existing element or useEdgeFade for a viewport you already own.',
			},
		},
		layout: 'centered',
	},
} satisfies Meta<typeof EdgeFade>;

export default meta;
type Story = StoryObj<typeof meta>;
const releaseViewport = fn();

export const Default: Story = {
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story: 'Compare a scrollable section with content that only slightly overflows. Fades reflect the remaining scroll distance.',
			},
		},
	},
	render: () => (
		<div className="flex flex-wrap gap-8">
			<section className="space-y-3">
				<h3 className="font-bold">Scrollable notes</h3>
				<EdgeFade className="h-40 w-64" role="region" aria-label="Scroll progress">
					<div className="h-120 bg-cyan p-4 text-black">Scroll slowly near either edge to see the fade grow and shrink.</div>
				</EdgeFade>
			</section>
			<section className="space-y-3">
				<h3 className="font-bold">Nearly fitting content</h3>
				<EdgeFade className="h-40 w-64" role="region" aria-label="Small overflow">
					<div style={{ height: 162 }} className="bg-gold p-4 text-black">
						Even a small overflow gets a small fade.
					</div>
				</EdgeFade>
			</section>
		</div>
	),
	play: guardPlay(async ({ canvasElement, step }) => {
		await step('Follow scroll distance', async () => {
			const viewport = within(canvasElement).getByRole('region', { name: 'Scroll progress' });
			await waitFor(() => {
				expect(getComputedStyle(viewport).getPropertyValue('--edge-fade-top')).toContain('0px');
				expect(getComputedStyle(viewport).getPropertyValue('--edge-fade-bottom')).toContain('16px');
			});
			expect(getComputedStyle(viewport).transitionDuration).toBe('0s');

			for (const position of [1, 4, 8, 12, 32, 8, 0]) {
				viewport.scrollTop = position;
				await waitFor(() => {
					expect(getComputedStyle(viewport).getPropertyValue('--edge-fade-top')).toContain(`${Math.min(position, 16)}px`);
				});
			}

			viewport.scrollTop = viewport.scrollHeight - viewport.clientHeight - 6;
			await waitFor(() => {
				expect(getComputedStyle(viewport).getPropertyValue('--edge-fade-top')).toContain('16px');
				expect(getComputedStyle(viewport).getPropertyValue('--edge-fade-bottom')).toContain('6px');
			});
			viewport.scrollTop = viewport.scrollHeight;
			await waitFor(() => {
				expect(viewport).not.toHaveAttribute('data-edge-fade-bottom');
				expect(getComputedStyle(viewport).getPropertyValue('--edge-fade-bottom')).toContain('0px');
			});
		});
		await step('Handle a small overflow', async () => {
			const viewport = within(canvasElement).getByRole('region', { name: 'Small overflow' });
			await waitFor(() => expect(getComputedStyle(viewport).getPropertyValue('--edge-fade-bottom')).toContain('2px'));
			viewport.scrollTop = 1;
			await waitFor(() => {
				expect(getComputedStyle(viewport).getPropertyValue('--edge-fade-top')).toContain('1px');
				expect(getComputedStyle(viewport).getPropertyValue('--edge-fade-bottom')).toContain('1px');
			});
			viewport.scrollTop = 2;
			await waitFor(() => {
				expect(getComputedStyle(viewport).getPropertyValue('--edge-fade-top')).toContain('2px');
				expect(viewport).not.toHaveAttribute('data-edge-fade-bottom');
			});
		});
	}),
};

function ResizableContent() {
	const [height, setHeight] = useState(320);
	const [enabled, setEnabled] = useState(true);
	const viewportRef = useRef<HTMLDivElement>(null);

	return (
		<div className="flex flex-col gap-4">
			<div className="flex gap-2">
				<Button action={() => setHeight((value) => (value === 320 ? 80 : 320))}>Resize content</Button>
				<Button action={() => setEnabled((value) => !value)}>Toggle fade</Button>
				<Button action={() => viewportRef.current?.scrollTo({ top: 80 })}>Scroll via ref</Button>
			</div>
			<EdgeFade ref={viewportRef} enabled={enabled} role="region" aria-label="Resizable content" tabIndex={0} className="h-40 w-64">
				<div style={{ height }} className="bg-cyan p-4 text-black">
					Resize the content to update the fades.
				</div>
			</EdgeFade>
		</div>
	);
}
ResizableContent.displayName = 'ResizableContent';

export const ContentAndViewportChanges: Story = {
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Change content size, enable fading, and scroll through a ref to see the viewport respond.' } },
	},
	render: () => <ResizableContent />,
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const viewport = canvas.getByRole('region', { name: 'Resizable content' });
		await waitFor(() => expect(viewport).toHaveAttribute('data-edge-fade-bottom'));
		await userEvent.click(canvas.getByRole('button', { name: 'Scroll via ref' }));
		await waitFor(() => expect(viewport).toHaveAttribute('data-edge-fade-top'));
		await userEvent.click(canvas.getByRole('button', { name: 'Toggle fade' }));
		await waitFor(() => {
			expect(viewport).not.toHaveAttribute('data-edge-fade-top');
			expect(viewport).not.toHaveAttribute('data-edge-fade-bottom');
			expect(getComputedStyle(viewport).maskImage).toBe('none');
			expect(viewport.style.getPropertyValue('--edge-fade-top')).toBe('');
		});
		await userEvent.click(canvas.getByRole('button', { name: 'Toggle fade' }));
		await waitFor(() => expect(viewport).toHaveAttribute('data-edge-fade-top'));
		await userEvent.click(canvas.getByRole('button', { name: 'Resize content' }));
		await waitFor(() => {
			expect(viewport).not.toHaveAttribute('data-edge-fade-top');
			expect(viewport).not.toHaveAttribute('data-edge-fade-bottom');
		});
		await userEvent.click(canvas.getByRole('button', { name: 'Resize content' }));
		await waitFor(() => expect(viewport).toHaveAttribute('data-edge-fade-bottom'));
		viewport.style.height = '400px';
		await waitFor(() => expect(viewport).not.toHaveAttribute('data-edge-fade-bottom'));
	}),
};

export const RightToLeft: Story = {
	parameters: { controls: { disable: true }, docs: { description: { story: 'Use horizontal fades with right-to-left scrolling.' } } },
	render: () => (
		<EdgeFade axis="x" dir="rtl" role="region" aria-label="RTL content" className="w-64">
			<div className="w-200 bg-gold p-4 text-black">Right to left scrolling</div>
		</EdgeFade>
	),
	play: guardPlay(async ({ canvasElement }) => {
		const viewport = within(canvasElement).getByRole('region', { name: 'RTL content' });
		await waitFor(() => {
			expect(viewport).toHaveAttribute('data-edge-fade-left');
			expect(viewport).not.toHaveAttribute('data-edge-fade-right');
		});
		viewport.scrollLeft = -4;
		await waitFor(() => {
			expect(viewport).toHaveAttribute('data-edge-fade-right');
			expect(getComputedStyle(viewport).getPropertyValue('--edge-fade-right')).toContain('4px');
		});
		viewport.scrollLeft = -viewport.scrollWidth;
		await waitFor(() => expect(viewport).not.toHaveAttribute('data-edge-fade-left'));
	}),
};

export const BothAxes: Story = {
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Indicate hidden content in a viewport that scrolls horizontally and vertically.' } },
	},
	render: () => (
		<EdgeFade axis="both" className="h-40 w-64" role="region" aria-label="Two dimensional content">
			<div className="h-120 w-200 bg-gold p-4 text-black">Scroll in either direction.</div>
		</EdgeFade>
	),
	play: guardPlay(async ({ canvasElement }) => {
		const viewport = within(canvasElement).getByRole('region', { name: 'Two dimensional content' });
		await waitFor(() => {
			expect(viewport).toHaveAttribute('data-edge-fade-bottom');
			expect(viewport).toHaveAttribute('data-edge-fade-right');
			expect(viewport).not.toHaveAttribute('data-edge-fade-top');
			expect(viewport).not.toHaveAttribute('data-edge-fade-left');
		});
		expect(getComputedStyle(viewport).getPropertyValue('--edge-fade-size')).toBe('16px');
		expect(getComputedStyle(viewport).maskComposite).toContain('intersect');
		viewport.scrollTop = 4;
		viewport.scrollLeft = 12;
		await waitFor(() => {
			expect(getComputedStyle(viewport).getPropertyValue('--edge-fade-top')).toContain('4px');
			expect(getComputedStyle(viewport).getPropertyValue('--edge-fade-left')).toContain('12px');
		});
		viewport.scrollTop = 80;
		viewport.scrollLeft = 80;
		await waitFor(() => {
			for (const edge of ['top', 'bottom', 'left', 'right']) {
				expect(viewport).toHaveAttribute(`data-edge-fade-${edge}`);
				expect(getComputedStyle(viewport).getPropertyValue(`--edge-fade-${edge}`)).toContain('16px');
			}
		});
		viewport.scrollTop = viewport.scrollHeight;
		viewport.scrollLeft = viewport.scrollWidth;
		await waitFor(() => {
			expect(viewport).toHaveAttribute('data-edge-fade-top');
			expect(viewport).toHaveAttribute('data-edge-fade-left');
			expect(viewport).not.toHaveAttribute('data-edge-fade-bottom');
			expect(viewport).not.toHaveAttribute('data-edge-fade-right');
		});
	}),
};

export const ExistingElement: Story = {
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Use a section as the viewport while keeping its ref and scroll handler.' } },
	},
	render: () => {
		const viewportRef = useRef<HTMLElement>(null);
		const [scrolled, setScrolled] = useState(false);
		return (
			<div className="flex flex-col gap-4">
				<Button action={() => viewportRef.current?.scrollTo({ top: 80 })}>Scroll custom viewport</Button>
				<EdgeFade
					ref={viewportRef}
					render={<section className="h-40 w-64" onScroll={() => setScrolled(true)} />}
					role="region"
					aria-label="Existing viewport"
				>
					<div className="h-80 bg-cyan p-4 text-black">The section itself scrolls and fades.</div>
				</EdgeFade>
				<p>{scrolled ? 'Scroll event received' : 'Waiting for scroll'}</p>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const viewport = canvas.getByRole('region', { name: 'Existing viewport' });
		expect(viewport.tagName).toBe('SECTION');
		expect(viewport.children).toHaveLength(1);
		await waitFor(() => expect(viewport).toHaveAttribute('data-edge-fade-bottom'));
		await userEvent.click(canvas.getByRole('button', { name: 'Scroll custom viewport' }));
		await waitFor(() => expect(viewport).toHaveAttribute('data-edge-fade-top'));
		await expect(canvas.getByText('Scroll event received')).toBeInTheDocument();
	}),
};

export const CustomViewportHook: Story = {
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Attach fades to an existing viewport through the hook and clean up when it is removed.' } },
	},
	render: () => {
		const [visible, setVisible] = useState(true);
		const viewportRef = useCallback((node: HTMLDivElement | null) => {
			if (!node) return;
			return releaseViewport;
		}, []);
		const edgeFadeRef = useEdgeFade({ ref: viewportRef });
		return (
			<div className="flex flex-col gap-4">
				<Button action={() => setVisible((value) => !value)}>{visible ? 'Hide activity' : 'Show activity'}</Button>
				{visible && (
					<div ref={edgeFadeRef} className="h-40 w-64 edge-fade-y overflow-y-auto" tabIndex={0} role="region" aria-label="Hook viewport">
						<div className="h-80 bg-cyan p-4 text-black">
							<h3 className="font-bold">Workspace activity</h3>
							<p>Project created</p>
							<p>Team member invited</p>
							<p>First deployment completed</p>
						</div>
					</div>
				)}
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const viewport = canvas.getByRole('region', { name: 'Hook viewport' });
		await waitFor(() => expect(viewport).toHaveAttribute('data-edge-fade-bottom'));
		await userEvent.click(canvas.getByRole('button', { name: 'Hide activity' }));
		await expect(canvas.queryByRole('region', { name: 'Hook viewport' })).not.toBeInTheDocument();
		await expect(releaseViewport).toHaveBeenCalled();
	}),
};
