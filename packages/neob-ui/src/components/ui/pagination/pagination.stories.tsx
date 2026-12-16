import { MotionGlobalConfig } from 'motion/react';
import { Suspense, useState } from 'react';
import { action } from 'storybook/actions';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { guardPlay } from '@/lib/storybook-interactions';

import { Pagination } from './pagination';

import type { Meta, StoryObj } from '@storybook/react-vite';

type PaginationStoryProperties = {
	initialPage: number;
	initialPerPage: number;
	totalCount: number;
	controls?: 'full' | 'simple';
	pageSelector?: 'input' | 'dropdown';
};

const meta = {
	title: 'Navigation/Pagination',
	component: Pagination,
	parameters: {
		docs: {
			description: {
				component:
					'Pagination coordinates the current page and result count. Compose Info, PageSize, and Controls; use action to update page state and set perPage to match the result query.',
			},
		},
		layout: 'padded',
	},
	tags: ['autodocs'],
	beforeEach: () => {
		const skipAnimations = MotionGlobalConfig.skipAnimations;
		MotionGlobalConfig.skipAnimations = false;
		return () => {
			MotionGlobalConfig.skipAnimations = skipAnimations;
		};
	},
} satisfies Meta<typeof Pagination>;

export default meta;
type Story = StoryObj<PaginationStoryProperties>;

function getLoadingOpacity(button: HTMLElement, slot: 'content' | 'spinner') {
	const element = slot === 'content' ? button.firstElementChild : button.querySelector('[data-slot="button-spinner"]');
	return element instanceof HTMLElement ? Number(getComputedStyle(element).opacity) : 0;
}

function getOuterShadow(element: HTMLElement) {
	return getComputedStyle(element)
		.boxShadow.split(/, (?=[a-z]+\()/)
		.filter((shadow) => !shadow.endsWith(' inset'))
		.join(', ');
}

export const Default: Story = {
	parameters: { docs: { description: { story: 'Navigate results, jump to a page, or change the number of results per page.' } } },
	args: {
		initialPage: 1,
		initialPerPage: 25,
		totalCount: 325,
		controls: 'full',
		pageSelector: 'input',
	},
	render: (args) => {
		const [page, setPage] = useState(args.initialPage);
		const [perPage, setPerPage] = useState(args.initialPerPage);

		return (
			<div className="w-full max-w-3xl rounded-xl border border-edge/10 bg-card p-4">
				<Pagination
					page={page}
					action={(nextPage) => {
						setPage(nextPage);
						action('pagination-page-change')(nextPage);
					}}
					perPage={perPage}
					totalCount={args.totalCount}
				>
					<Pagination.Info />
					<Pagination.Separator />
					<Pagination.PageSize
						value={perPage}
						action={(nextPerPage) => {
							setPerPage(nextPerPage);
							action('pagination-page-size-change')(nextPerPage);
						}}
					/>
					<Pagination.Controls controls={args.controls} pageSelector={args.pageSelector} />
				</Pagination>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement, step }) => {
		const canvas = within(canvasElement);
		await step('Keep neutral buttons and a continuous raised edge in both themes', async () => {
			const root = canvasElement.ownerDocument.documentElement;
			const initialDark = root.classList.contains('dark');
			const navigation = canvas.getByRole('navigation');
			const pageField = canvas.getByRole('spinbutton', { name: 'Page number' }).parentElement;
			if (!pageField) throw new Error('Page number field is missing');
			const probe = canvasElement.ownerDocument.createElement('span');
			probe.style.backgroundColor = 'var(--field)';
			probe.style.color = 'var(--field-foreground)';
			probe.hidden = true;
			navigation.append(probe);
			try {
				for (const dark of [false, true]) {
					root.classList.toggle('dark', dark);
					await waitFor(() => {
						for (const button of within(navigation).getAllByRole('button')) {
							expect(getComputedStyle(button).backgroundColor).toBe(getComputedStyle(probe).backgroundColor);
							expect(getComputedStyle(button).color).toBe(getComputedStyle(probe).color);
							expect(getComputedStyle(button).opacity).toBe('1');
						}
						expect(getOuterShadow(pageField)).toBe(getOuterShadow(canvas.getByRole('button', { name: 'Previous page' })));
					});
				}
			} finally {
				root.classList.toggle('dark', initialDark);
				probe.remove();
			}
		});

		await userEvent.click(canvas.getByRole('button', { name: /next page/i }));
		await expect(canvasElement).toHaveTextContent(/26-50/);
		await expect(canvasElement).toHaveTextContent(/325/);

		const pageInput = canvas.getByRole('spinbutton', { name: 'Page number' });

		await userEvent.clear(pageInput);
		await userEvent.type(pageInput, '99');
		await userEvent.keyboard('{Enter}');
		await waitFor(() => {
			expect(canvasElement).toHaveTextContent(/301-325/);
			expect(pageInput).toHaveValue(13);
		});

		await userEvent.clear(pageInput);
		await userEvent.tab();
		await waitFor(() => {
			expect(canvasElement).toHaveTextContent(/1-25/);
			expect(pageInput).toHaveValue(1);
		});

		await userEvent.click(canvas.getByRole('combobox', { name: 'Page size' }));
		const body = within(document.body);
		await userEvent.click(await body.findByRole('option', { name: '100' }));
		await waitFor(() => {
			expect(canvasElement).toHaveTextContent(/1-100/);
		});
	}),
};

export const SimpleControls: Story = {
	parameters: { docs: { description: { story: 'Use previous and next actions for a compact result navigator.' } } },
	args: {
		initialPage: 1,
		initialPerPage: 10,
		totalCount: 50,
		controls: 'simple',
	},
	render: (args) => {
		const [page, setPage] = useState(args.initialPage);

		return (
			<div className="w-full max-w-xl rounded-xl border border-edge/10 bg-card p-4">
				<Pagination
					page={page}
					action={(nextPage) => {
						setPage(nextPage);
						action('pagination-simple-page-change')(nextPage);
					}}
					perPage={args.initialPerPage}
					totalCount={args.totalCount}
				>
					<Pagination.Info />
					<Pagination.Separator />
					<Pagination.Controls controls={args.controls} />
				</Pagination>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement }: { canvasElement: HTMLElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole('button', { name: /next page/i }));
		await expect(canvasElement).toHaveTextContent(/11-20/);
		await expect(canvasElement).toHaveTextContent(/50/);
	}),
};

export const DropdownSelector: Story = {
	parameters: { docs: { description: { story: 'Choose a page from a dropdown and customize accessible labels.' } } },
	name: 'Dropdown Page Selector',
	args: {
		initialPage: 1,
		initialPerPage: 10,
		totalCount: 80,
		controls: 'full',
		pageSelector: 'dropdown',
	},
	render: (args) => {
		const [page, setPage] = useState(args.initialPage);

		return (
			<div className="w-full max-w-xl rounded-xl border border-edge/10 bg-card p-4">
				<Pagination
					page={page}
					action={(nextPage) => {
						setPage(nextPage);
						action('pagination-dropdown-page-change')(nextPage);
					}}
					perPage={args.initialPerPage}
					totalCount={args.totalCount}
					labels={{
						navigation: 'Results pages',
						firstPage: 'Jump to first page',
						previousPage: 'Go to previous page',
						nextPage: 'Go to next page',
						lastPage: 'Jump to last page',
						pageNumber: 'Choose page',
						pageSize: 'Results per page',
					}}
				>
					<Pagination.Info />
					<Pagination.Separator />
					<Pagination.Controls controls={args.controls} pageSelector={args.pageSelector} />
				</Pagination>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement }: { canvasElement: HTMLElement }) => {
		const canvas = within(canvasElement);
		const body = within(document.body);
		await expect(canvas.getByRole('navigation', { name: 'Results pages' })).toBeInTheDocument();
		await expect(canvas.getByRole('button', { name: 'Jump to first page' })).toBeDisabled();

		await userEvent.click(canvas.getByRole('combobox', { name: 'Choose page' }));
		await userEvent.click(await body.findByRole('option', { name: '6' }));
		await waitFor(() => {
			expect(canvasElement).toHaveTextContent(/51-60/);
			const trigger = canvas.getByRole('combobox', { name: 'Choose page' });
			expect(trigger).toHaveTextContent('6');
		});

		await userEvent.click(canvas.getByRole('button', { name: 'Jump to last page' }));
		await waitFor(() => {
			expect(canvasElement).toHaveTextContent(/71-80/);
			expect(canvas.getByRole('button', { name: 'Go to next page' })).toBeDisabled();
		});
	}),
};

export const ResultBoundaries: StoryObj = {
	parameters: {
		controls: { disable: true },
		docs: {
			description: {
				story:
					'Compare a query with no results and one that fits on a single page. Navigation is unavailable in both cases, while the result count explains why.',
			},
		},
	},
	render: () => (
		<div className="space-y-8">
			{[
				{ label: 'No matching results', totalCount: 0 },
				{ label: 'One page of results', totalCount: 10 },
			].map(({ label, totalCount }) => (
				<section key={label} aria-label={label} className="w-full max-w-xl space-y-3">
					<h3 className="font-bold">{label}</h3>
					<Pagination page={1} action={() => {}} perPage={25} totalCount={totalCount} labels={{ navigation: label }}>
						<Pagination.Info />
						<Pagination.Separator />
						<Pagination.Controls />
					</Pagination>
				</section>
			))}
		</div>
	),
	play: guardPlay(async ({ canvasElement, step }) => {
		await step('Empty query', async () => {
			const region = within(canvasElement).getByRole('region', { name: 'No matching results' });
			const canvas = within(region);
			await expect(canvas.getByRole('button', { name: 'First page' })).toBeDisabled();
			await expect(canvas.getByRole('button', { name: 'Previous page' })).toBeDisabled();
			await expect(canvas.getByRole('button', { name: 'Next page' })).toBeDisabled();
			await expect(canvas.getByRole('button', { name: 'Last page' })).toBeDisabled();
			await expect(canvas.getByRole('spinbutton', { name: 'Page number' })).toBeDisabled();
		});
		await step('Single page', async () => {
			const region = within(canvasElement).getByRole('region', { name: 'One page of results' });
			const canvas = within(region);
			await expect(canvas.getByRole('button', { name: 'First page' })).toBeDisabled();
			await expect(canvas.getByRole('button', { name: 'Previous page' })).toBeDisabled();
			await expect(canvas.getByRole('button', { name: 'Next page' })).toBeDisabled();
			await expect(canvas.getByRole('button', { name: 'Last page' })).toBeDisabled();
			await expect(canvas.getByRole('spinbutton', { name: 'Page number' })).toBeDisabled();
			await expect(region).toHaveTextContent(/1-10/);
		});
	}),
};

interface PageResource {
	read: () => void;
}

function createPageResource(delay = 150): PageResource {
	let ready = false;
	let promise: Promise<void> | undefined;

	return {
		read: () => {
			if (ready) return;
			promise ??= new Promise<void>((resolve) => {
				setTimeout(() => {
					ready = true;
					resolve();
				}, delay);
			});
			throw promise;
		},
	};
}

function SuspendedPage({ page, resource }: { readonly page: number; readonly resource: PageResource }) {
	if (page === 2) resource.read();
	return <p>Page {page} content</p>;
}
SuspendedPage.displayName = 'SuspendedPage';

function AsyncPageExample({
	delay,
	label,
	initialPage,
	initialPerPage,
	totalCount,
}: PaginationStoryProperties & { readonly delay: number; readonly label: string }) {
	const [page, setPage] = useState(initialPage);
	const [resource] = useState(() => createPageResource(delay));
	return (
		<section aria-label={label} className="w-full max-w-xl space-y-3">
			<h3 className="font-bold">{label}</h3>
			<Pagination page={page} action={setPage} perPage={initialPerPage} totalCount={totalCount} labels={{ navigation: label }}>
				<Pagination.Info />
				<Pagination.Controls controls="simple" />
			</Pagination>
			<Suspense fallback={<p>Loading page…</p>}>
				<SuspendedPage page={page} resource={resource} />
			</Suspense>
		</section>
	);
}
AsyncPageExample.displayName = 'AsyncPageExample';

export const AsyncPages = {
	args: { initialPage: 1, initialPerPage: 10, totalCount: 30 },
	parameters: {
		docs: {
			description: {
				story:
					'Move to page 2 to compare quick and slow loads. The previous page stays visible while the next loads, with a spinner for longer waits.',
			},
		},
	},
	render: (args: PaginationStoryProperties) => (
		<div className="flex flex-col gap-8">
			<AsyncPageExample {...args} delay={150} label="Quick page load" />
			<AsyncPageExample {...args} delay={1000} label="Slow page load" />
		</div>
	),
	play: guardPlay(async ({ canvasElement, step }) => {
		await step('Keep revealed content during a quick load', async () => {
			const canvas = within(within(canvasElement).getByRole('region', { name: 'Quick page load' }));
			const button = canvas.getByRole('button', { name: 'Next page' });
			await userEvent.click(button);
			await expect(button).toHaveAttribute('aria-busy', 'true');
			await expect(canvas.getByText('Page 1 content')).toBeVisible();
			await expect(canvas.queryByText('Loading page…')).not.toBeInTheDocument();
			await waitFor(() => expect(canvas.getByText('Page 2 content')).toBeVisible());
			await expect(button).toBeEnabled();
			await waitFor(() => expect(button.querySelector('[data-slot="button-spinner"]')).not.toBeInTheDocument());
		});
		await step('Show delayed feedback during a slow load', async () => {
			const canvas = within(within(canvasElement).getByRole('region', { name: 'Slow page load' }));
			const button = canvas.getByRole('button', { name: 'Next page' });
			await userEvent.click(button);
			await expect(button).toBeDisabled();
			await expect(button).toHaveAttribute('aria-busy', 'true');
			await waitFor(() => expect(getLoadingOpacity(button, 'spinner')).toBe(1));
			await expect(button).toBeDisabled();
			await waitFor(() => expect(getLoadingOpacity(button, 'content')).toBe(0));
			await expect(canvas.getByText('Page 1 content')).toBeVisible();
			await expect(canvas.queryByText('Loading page…')).not.toBeInTheDocument();
			await waitFor(() => expect(canvas.getByText('Page 2 content')).toBeVisible());
			await expect(button).toBeEnabled();
			await waitFor(() => expect(getLoadingOpacity(button, 'content')).toBe(1));
			await waitFor(() => expect(button.querySelector('[data-slot="button-spinner"]')).not.toBeInTheDocument());
		});
	}),
} satisfies Story;
