import { PlusIcon, UploadSimpleIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import { action } from 'storybook/actions';
import { expect, fireEvent, within } from 'storybook/test';

import { Button } from '@/components/ui/button';
import { guardPlay } from '@/lib/storybook-interactions';

import { DropZone, type DropZoneResult } from './drop-zone';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Inputs/Drop Zone',
	component: DropZone,
	parameters: {
		docs: {
			description: {
				component:
					'DropZone accepts dropped or selected files and reports acceptedFiles and rejectedFiles through action. Configure accept and size limits; use openFilePicker from the render callback for a browse button.',
			},
		},
		layout: 'centered',
	},
	tags: ['autodocs'],
} satisfies Meta<typeof DropZone>;

export default meta;
type Story = StoryObj<typeof meta>;

class MockFileList implements FileList {
	readonly [index: number]: File;
	readonly length: number;
	private readonly files: File[];

	constructor(files: File[]) {
		this.files = files;
		this.length = files.length;
		for (const [i, file] of files.entries()) {
			Object.defineProperty(this, i, {
				value: file,
				writable: false,
				configurable: false,
				enumerable: true,
			});
		}
	}

	item(index: number): File | null {
		return this[index] || null;
	}

	[Symbol.iterator](): ArrayIterator<File> {
		return this.files[Symbol.iterator]();
	}
}

function createMockDataTransfer(files: File[]): DataTransfer {
	const dataTransfer = new DataTransfer();

	Object.defineProperty(dataTransfer, 'files', {
		value: new MockFileList(files),
		configurable: true,
	});

	const items = files.map((file) => ({
		kind: 'file',
		type: file.type,
		getAsFile: () => file,
	}));

	const itemsObj: Record<string, unknown> = {
		length: items.length,
		add: () => {},
		clear: () => {},
		remove: () => {},
	};
	for (const [i, item] of items.entries()) {
		itemsObj[i] = item;
	}

	Object.defineProperty(dataTransfer, 'items', {
		value: itemsObj,
		configurable: true,
	});

	Object.defineProperty(dataTransfer, 'types', {
		value: ['Files'],
		configurable: true,
	});

	return dataTransfer;
}

export const Default: Story = {
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Choose or drop images and inspect the accepted and rejected file names.' } },
	},
	render: () => {
		const [results, setResults] = useState<DropZoneResult | null>(null);

		return (
			<div className="flex w-112.5 flex-col gap-4">
				<DropZone
					accept={['image/*']}
					action={(res) => {
						setResults(res);
						action('onFileDrop')(res);
					}}
				>
					{({ openFilePicker }) => (
						<div className="flex flex-col items-center justify-center rounded-2xl border-4 border-dashed border-edge bg-white p-12 text-black select-none dark:border-edge dark:bg-zinc dark:text-white">
							<UploadSimpleIcon className="mb-2 size-10 text-cyan" />
							<span className="mb-4 text-center font-sans text-sm font-bold">Drag images here to upload or</span>
							<Button type="button" color="gold" size="sm" action={openFilePicker}>
								<PlusIcon className="size-4" />
								<span>Select File</span>
							</Button>
						</div>
					)}
				</DropZone>

				{results && (
					<div className="overflow-hidden rounded-xl border-2 border-edge bg-muted/20 font-mono text-xs">
						<div className="max-h-40 overflow-auto p-3">
							<div>Accepted: {results.acceptedFiles.map((f) => f.name).join(', ') || 'none'}</div>
							<div className="text-red-dark dark:text-red">
								Rejected: {results.rejectedFiles.map((f) => `${f.file.name} (${f.code})`).join(', ') || 'none'}
							</div>
						</div>
					</div>
				)}
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		const dropzone = canvas.getByTestId('dropzone-container');
		expect(dropzone).toBeInTheDocument();

		const file = new File(['dummy content'], 'test-image.png', { type: 'image/png' });
		const dataTransfer = createMockDataTransfer([file]);

		fireEvent.dragEnter(dropzone, {
			dataTransfer,
		});
		await new Promise((resolve) => setTimeout(resolve, 100));

		const bodyCanvas = within(canvasElement.ownerDocument.body);
		const dropOverlay = bodyCanvas.queryByText('Drop files here');
		expect(dropOverlay).toBeInTheDocument();

		fireEvent.drop(dropOverlay!, {
			dataTransfer,
		});

		await new Promise((resolve) => setTimeout(resolve, 300));

		const output = canvas.getByText(/Accepted: test-image.png/i);
		expect(output).toBeInTheDocument();

		const rejectedOutput = canvas.getByText(/Rejected: none/i);
		expect(rejectedOutput).toBeInTheDocument();

		const input = canvasElement.querySelector('input[type="file"]');
		if (input instanceof HTMLInputElement) {
			const repeatFile = new File(['content'], 'repeat.txt', { type: 'text/plain' });
			fireEvent.change(input, { target: { files: new MockFileList([repeatFile]) } });
			await expect(input).toHaveValue('');
		}
	}),
};

export const InvalidFileRejection: Story = {
	parameters: { controls: { disable: true }, docs: { description: { story: 'Validate file type and size before starting an upload.' } } },
	render: () => {
		const [results, setResults] = useState<DropZoneResult | null>(null);

		return (
			<div className="flex w-112.5 flex-col gap-4">
				<DropZone
					accept={['.png']}
					minSize={100}
					maxSize={1000}
					action={(res) => {
						setResults(res);
					}}
				>
					{({ openFilePicker }) => (
						<div className="flex flex-col items-center justify-center rounded-2xl border-4 border-dashed border-edge bg-white p-12 text-black select-none dark:bg-zinc dark:text-white">
							<UploadSimpleIcon className="mb-2 size-10 text-cyan" />
							<span className="mb-4 text-center font-sans text-sm font-bold">Drag file here (Requires PNG, size: 100B - 1KB)</span>
							<Button type="button" color="gold" size="sm" action={openFilePicker}>
								<PlusIcon className="size-4" />
								<span>Select File</span>
							</Button>
						</div>
					)}
				</DropZone>

				{results && (
					<div className="overflow-hidden rounded-xl border-2 border-edge bg-muted/20 font-mono text-xs">
						<div className="max-h-40 overflow-auto p-3">
							<div>Accepted: {results.acceptedFiles.map((f) => f.name).join(', ') || 'none'}</div>
							<div className="text-red-dark dark:text-red">
								Rejected: {results.rejectedFiles.map((f) => `${f.file.name} (${f.code})`).join(', ') || 'none'}
							</div>
						</div>
					</div>
				)}
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const dropzone = canvas.getByTestId('dropzone-container');

		const invalidTypeFile = new File(['small'], 'doc.txt', { type: 'text/plain' });
		const dataTransferInvalid = createMockDataTransfer([invalidTypeFile]);

		fireEvent.dragEnter(dropzone, {
			dataTransfer: dataTransferInvalid,
		});
		await new Promise((resolve) => setTimeout(resolve, 100));
		let overlay = within(canvasElement.ownerDocument.body).getByText('Drop files here');
		fireEvent.drop(overlay, {
			dataTransfer: dataTransferInvalid,
		});
		await new Promise((resolve) => setTimeout(resolve, 300));
		expect(canvas.getByText(/Rejected: doc.txt \(file-invalid-type\)/i)).toBeInTheDocument();

		const tooSmallFile = new File(['small'], 'pic.png', { type: 'image/png' });
		const dataTransferTooSmall = createMockDataTransfer([tooSmallFile]);

		fireEvent.dragEnter(dropzone, {
			dataTransfer: dataTransferTooSmall,
		});
		await new Promise((resolve) => setTimeout(resolve, 100));
		overlay = within(canvasElement.ownerDocument.body).getByText('Drop files here');
		fireEvent.drop(overlay, {
			dataTransfer: dataTransferTooSmall,
		});
		await new Promise((resolve) => setTimeout(resolve, 300));
		expect(canvas.getByText(/Rejected: pic.png \(file-too-small\)/i)).toBeInTheDocument();
	}),
};

export const FullPageDropZone: Story = {
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Accept images dropped anywhere on the page while keeping a visible file picker.' } },
	},
	render: () => {
		const [results, setResults] = useState<DropZoneResult | null>(null);

		return (
			<div className="flex w-112.5 flex-col gap-4">
				<DropZone
					fullscreen={true}
					accept={['image/*']}
					action={(res) => {
						setResults(res);
						action('onFileDrop')(res);
					}}
				>
					{({ openFilePicker }) => (
						<div className="flex flex-col items-center justify-center rounded-2xl border-4 border-dashed border-edge bg-white p-12 text-black select-none dark:border-edge dark:bg-zinc dark:text-white">
							<UploadSimpleIcon className="mb-2 size-10 text-cyan" />
							<span className="mb-4 text-center font-sans text-sm font-bold">Drag files anywhere on the page</span>
							<Button type="button" color="gold" size="sm" action={openFilePicker}>
								<PlusIcon className="size-4" />
								<span>Select File</span>
							</Button>
						</div>
					)}
				</DropZone>

				{results && (
					<div className="overflow-hidden rounded-xl border-2 border-edge bg-muted/20 font-mono text-xs">
						<div className="max-h-40 overflow-auto p-3">
							<div>Accepted: {results.acceptedFiles.map((f) => f.name).join(', ') || 'none'}</div>
							<div className="text-red-dark dark:text-red">
								Rejected: {results.rejectedFiles.map((f) => `${f.file.name} (${f.code})`).join(', ') || 'none'}
							</div>
						</div>
					</div>
				)}
			</div>
		);
	},
};
