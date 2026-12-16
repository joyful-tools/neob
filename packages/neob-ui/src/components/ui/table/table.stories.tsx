import { expect, waitFor } from 'storybook/test';

import { guardPlay } from '@/lib/storybook-interactions';

import { Table } from './table';

import type { Meta } from '@storybook/react-vite';

type TableStoryProperties = {
	invoices: typeof INVOICES;
	showFooter?: boolean;
	total?: string;
};

const meta = {
	title: 'Data Display/Table',
	component: Table,
	parameters: {
		docs: {
			description: {
				component:
					'Table presents structured records. Compose Header, Body, Row, Head, and Cell; use Footer for summaries. Wide content can scroll inside the built-in container.',
			},
		},
		layout: 'centered',
	},
	tags: ['autodocs'],
} satisfies Meta<typeof Table>;

export default meta;

const INVOICES = [
	{ id: 'INV001', status: 'Paid', method: 'Credit Card', amount: '$250.00' },
	{ id: 'INV002', status: 'Pending', method: 'PayPal', amount: '$150.00' },
	{ id: 'INV003', status: 'Unpaid', method: 'Bank Transfer', amount: '$350.00' },
	{ id: 'INV004', status: 'Paid', method: 'Credit Card', amount: '$450.00' },
];

export const Default: import('@storybook/react-vite').StoryObj<TableStoryProperties> = {
	parameters: { docs: { description: { story: 'Read invoice records with consistent column alignment.' } } },
	args: {
		invoices: INVOICES,
		showFooter: false,
	},
	render: (args) => {
		return (
			<div className="w-125">
				<Table>
					<Table.Header>
						<Table.Row>
							<Table.Head>Invoice</Table.Head>
							<Table.Head>Status</Table.Head>
							<Table.Head>Method</Table.Head>
							<Table.Head className="text-right">Amount</Table.Head>
						</Table.Row>
					</Table.Header>
					<Table.Body>
						{args.invoices.map((invoice) => (
							<Table.Row key={invoice.id}>
								<Table.Cell className="font-mono">{invoice.id}</Table.Cell>
								<Table.Cell>{invoice.status}</Table.Cell>
								<Table.Cell>{invoice.method}</Table.Cell>
								<Table.Cell className="text-right font-bold">{invoice.amount}</Table.Cell>
							</Table.Row>
						))}
					</Table.Body>
				</Table>
			</div>
		);
	},
};

export const WithFooter: import('@storybook/react-vite').StoryObj<TableStoryProperties> = {
	parameters: { docs: { description: { story: 'Add an aggregate total below invoice rows.' } } },
	args: {
		invoices: INVOICES,
		showFooter: true,
		total: '$1,200.00',
	},
	render: (args) => {
		return (
			<div className="w-125">
				<Table>
					<Table.Header>
						<Table.Row>
							<Table.Head>Invoice</Table.Head>
							<Table.Head>Status</Table.Head>
							<Table.Head>Method</Table.Head>
							<Table.Head className="text-right">Amount</Table.Head>
						</Table.Row>
					</Table.Header>
					<Table.Body>
						{args.invoices.map((invoice) => (
							<Table.Row key={invoice.id}>
								<Table.Cell className="font-mono">{invoice.id}</Table.Cell>
								<Table.Cell>{invoice.status}</Table.Cell>
								<Table.Cell>{invoice.method}</Table.Cell>
								<Table.Cell className="text-right">{invoice.amount}</Table.Cell>
							</Table.Row>
						))}
					</Table.Body>
					{args.showFooter && (
						<Table.Footer>
							<Table.Row>
								<Table.Cell colSpan={3}>Total</Table.Cell>
								<Table.Cell className="text-right font-black">{args.total}</Table.Cell>
							</Table.Row>
						</Table.Footer>
					)}
				</Table>
			</div>
		);
	},
};

export const HorizontalOverflow: import('@storybook/react-vite').StoryObj<typeof Table> = {
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Keep all columns available in a narrow viewport through horizontal scrolling.' } },
	},
	render: () => (
		<div className="w-64">
			<Table className="min-w-200">
				<Table.Header>
					<Table.Row>
						{['Invoice', 'Status', 'Method', 'Amount'].map((label) => (
							<Table.Head key={label}>{label}</Table.Head>
						))}
					</Table.Row>
				</Table.Header>
				<Table.Body>
					{INVOICES.map((invoice) => (
						<Table.Row key={invoice.id}>
							<Table.Cell>{invoice.id}</Table.Cell>
							<Table.Cell>{invoice.status}</Table.Cell>
							<Table.Cell>{invoice.method}</Table.Cell>
							<Table.Cell>{invoice.amount}</Table.Cell>
						</Table.Row>
					))}
				</Table.Body>
			</Table>
		</div>
	),
	play: guardPlay(async ({ canvasElement }) => {
		const viewport = canvasElement.querySelector('.overflow-auto');
		if (!viewport) throw new Error('Table viewport not found');
		await waitFor(() => {
			expect(viewport).not.toHaveAttribute('data-edge-fade-left');
			expect(viewport).toHaveAttribute('data-edge-fade-right');
		});
		viewport.scrollLeft = 100;
		await waitFor(() => expect(viewport).toHaveAttribute('data-edge-fade-left'));
		viewport.scrollLeft = viewport.scrollWidth;
		await waitFor(() => expect(viewport).not.toHaveAttribute('data-edge-fade-right'));
	}),
};
