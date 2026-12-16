import { CaretUpDownIcon } from '@phosphor-icons/react';
import { ReactNode, useState } from 'react';
import { action } from 'storybook/actions';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { Button } from '@/components/ui/button';
import { guardPlay } from '@/lib/storybook-interactions';
import { cn } from '@/lib/utilities';

import { Combobox } from './combobox';

import type { Meta, StoryObj } from '@storybook/react-vite';

type FruitComboboxStoryProperties = {
	initialValue: string | null;
	placeholder: string;
};

type LanguageComboboxStoryProperties = {
	initialValue: Language | null;
	ariaLabel: string;
	triggerClassName: string;
	placeholder?: string;
	searchPlaceholder: string;
};

type GroupedComboboxStoryProperties = {
	initialValue: ServerLocation | null;
	placeholder: string;
};

type MultipleComboboxStoryProperties = {
	initialValue: WorkspaceAppItem[];
	placeholder: string;
};

type FieldComboboxStoryProperties = {
	initialValue: DatabaseItem | null;
	label: string;
	description?: string;
	placeholder: string;
};

type DisabledComboboxStoryProperties = {
	fruitInitialValue: string;
	fruitPlaceholder: string;
	languageInitialValue: Language;
	languageAriaLabel: string;
	languageSearchPlaceholder: string;
};

type DisabledItemDatabase = DatabaseItem & {
	disabled?: boolean;
	reason?: string;
};

type DisabledItemsComboboxStoryProperties = {
	initialValue: DisabledItemDatabase | null;
	placeholder: string;
	items: DisabledItemDatabase[];
};

type ErrorComboboxStoryProperties = {
	initialValue: DatabaseItem | null;
	label: string;
	error: string;
	placeholder: string;
};

type SizesComboboxStoryProperties = {
	smInitialValue: string | null;
	baseInitialValue: string | null;
	smPlaceholder: string;
	basePlaceholder: string;
};

type SizesSearchableStoryProperties = {
	smInitialValue: Language | null;
	baseInitialValue: Language | null;
	smAriaLabel: string;
	baseAriaLabel: string;
	smTriggerClassName: string;
	baseTriggerClassName: string;
	searchPlaceholder: string;
};

type CustomTriggerComboboxStoryProperties = {
	initialValue: Language | null;
	ariaLabel: string;
	searchPlaceholder: string;
	emptyLabel: string;
};

function Text({
	children,
	variant,
	size,
	className,
	as: Component = 'span',
}: {
	readonly children: ReactNode;
	readonly variant?: 'secondary';
	readonly size?: 'xs';
	readonly className?: string;
	readonly as?: 'span' | 'div';
}) {
	return (
		<Component
			className={cn(
				'text-sm font-bold text-black dark:text-white',
				variant === 'secondary' && 'font-normal text-muted-foreground',
				size === 'xs' && 'text-xs',
				className,
			)}
		>
			{children}
		</Component>
	);
}
Text.displayName = 'Text';

const meta = {
	title: 'Inputs/Combobox',
	component: Combobox,
	parameters: {
		docs: {
			description: {
				component:
					'Combobox combines search with single or multiple selection. Pass items and compose a TriggerInput or TriggerValue with Content, Empty, List, and Item. Manage selection with value and action.',
			},
		},
		layout: 'centered',
	},
	tags: ['autodocs'],
} satisfies Meta<typeof Combobox>;

export default meta;

const fruits = [
	'Apple',
	'Apricot',
	'Avocado',
	'Banana',
	'Blackberry',
	'Blueberry',
	'Cantaloupe',
	'Cherry',
	'Coconut',
	'Cranberry',
	'Date',
	'Dragon Fruit',
	'Fig',
	'Grape',
	'Grapefruit',
	'Guava',
	'Honeydew',
	'Kiwi',
	'Lemon',
	'Lime',
	'Lychee',
	'Mango',
	'Nectarine',
	'Orange',
	'Papaya',
	'Passion Fruit',
	'Peach',
	'Pear',
	'Persimmon',
	'Pineapple',
	'Plum',
	'Pomegranate',
	'Raspberry',
	'Starfruit',
	'Strawberry',
	'Tangerine',
	'Watermelon',
];

type Language = {
	value: string;
	label: string;
	emoji: string;
};

const languages: Language[] = [
	{ value: 'en', label: 'English', emoji: '🇬🇧' },
	{ value: 'fr', label: 'French', emoji: '🇫🇷' },
	{ value: 'de', label: 'German', emoji: '🇩🇪' },
	{ value: 'es', label: 'Spanish', emoji: '🇪🇸' },
	{ value: 'it', label: 'Italian', emoji: '🇮🇹' },
	{ value: 'pt', label: 'Portuguese', emoji: '🇵🇹' },
	{ value: 'nl', label: 'Dutch', emoji: '🇳🇱' },
	{ value: 'pl', label: 'Polish', emoji: '🇵🇱' },
	{ value: 'ru', label: 'Russian', emoji: '🇷🇺' },
	{ value: 'ja', label: 'Japanese', emoji: '🇯🇵' },
	{ value: 'zh', label: 'Chinese', emoji: '🇨🇳' },
	{ value: 'ko', label: 'Korean', emoji: '🇰🇷' },
	{ value: 'ar', label: 'Arabic', emoji: '🇸🇦' },
	{ value: 'hi', label: 'Hindi', emoji: '🇮🇳' },
	{ value: 'tr', label: 'Turkish', emoji: '🇹🇷' },
	{ value: 'vi', label: 'Vietnamese', emoji: '🇻🇳' },
	{ value: 'th', label: 'Thai', emoji: '🇹🇭' },
	{ value: 'sv', label: 'Swedish', emoji: '🇸🇪' },
	{ value: 'no', label: 'Norwegian', emoji: '🇳🇴' },
	{ value: 'da', label: 'Danish', emoji: '🇩🇰' },
	{ value: 'fi', label: 'Finnish', emoji: '🇫🇮' },
	{ value: 'el', label: 'Greek', emoji: '🇬🇷' },
	{ value: 'cs', label: 'Czech', emoji: '🇨🇿' },
	{ value: 'ro', label: 'Romanian', emoji: '🇷🇴' },
	{ value: 'hu', label: 'Hungarian', emoji: '🇭🇺' },
	{ value: 'uk', label: 'Ukrainian', emoji: '🇺🇦' },
	{ value: 'id', label: 'Indonesian', emoji: '🇮🇩' },
	{ value: 'ms', label: 'Malay', emoji: '🇲🇾' },
	{ value: 'he', label: 'Hebrew', emoji: '🇮🇱' },
	{ value: 'fa', label: 'Persian', emoji: '🇮🇷' },
];

type ServerLocation = {
	label: string;
	value: string;
};

type ServerLocationGroup = {
	value: string;
	items: ServerLocation[];
};

const servers: ServerLocationGroup[] = [
	{
		value: 'Asia',
		items: [
			{ label: 'Japan', value: 'japan' },
			{ label: 'China', value: 'china' },
			{ label: 'Singapore', value: 'singapore' },
			{ label: 'South Korea', value: 'south-korea' },
			{ label: 'India', value: 'india' },
			{ label: 'Hong Kong', value: 'hong-kong' },
			{ label: 'Taiwan', value: 'taiwan' },
			{ label: 'Thailand', value: 'thailand' },
		],
	},
	{
		value: 'Europe',
		items: [
			{ label: 'Germany', value: 'germany' },
			{ label: 'France', value: 'france' },
			{ label: 'Italy', value: 'italy' },
			{ label: 'United Kingdom', value: 'uk' },
			{ label: 'Netherlands', value: 'netherlands' },
			{ label: 'Spain', value: 'spain' },
			{ label: 'Poland', value: 'poland' },
			{ label: 'Sweden', value: 'sweden' },
		],
	},
	{
		value: 'North America',
		items: [
			{ label: 'United States (East)', value: 'us-east' },
			{ label: 'United States (West)', value: 'us-west' },
			{ label: 'Canada', value: 'canada' },
			{ label: 'Mexico', value: 'mexico' },
		],
	},
	{
		value: 'South America',
		items: [
			{ label: 'Brazil', value: 'brazil' },
			{ label: 'Argentina', value: 'argentina' },
			{ label: 'Chile', value: 'chile' },
		],
	},
	{
		value: 'Oceania',
		items: [
			{ label: 'Australia', value: 'australia' },
			{ label: 'New Zealand', value: 'new-zealand' },
		],
	},
];

type DatabaseItem = {
	value: string;
	label: string;
};

const databases: DatabaseItem[] = [
	{ value: 'postgres', label: 'PostgreSQL' },
	{ value: 'mysql', label: 'MySQL' },
	{ value: 'mariadb', label: 'MariaDB' },
	{ value: 'mongodb', label: 'MongoDB' },
	{ value: 'redis', label: 'Redis' },
	{ value: 'sqlite', label: 'SQLite' },
	{ value: 'cassandra', label: 'Apache Cassandra' },
	{ value: 'dynamodb', label: 'Amazon DynamoDB' },
	{ value: 'couchdb', label: 'CouchDB' },
	{ value: 'neo4j', label: 'Neo4j' },
	{ value: 'elasticsearch', label: 'Elasticsearch' },
	{ value: 'cockroachdb', label: 'CockroachDB' },
	{ value: 'timescaledb', label: 'TimescaleDB' },
	{ value: 'clickhouse', label: 'ClickHouse' },
	{ value: 'firestore', label: 'Google Firestore' },
	{ value: 'supabase', label: 'Supabase' },
	{ value: 'planetscale', label: 'PlanetScale' },
	{ value: 'fauna', label: 'Fauna' },
	{ value: 'surrealdb', label: 'SurrealDB' },
	{ value: 'turso', label: 'Turso' },
];

type WorkspaceAppItem = {
	value: string;
	label: string;
	vendor: string;
};

const workspaceApps: WorkspaceAppItem[] = [
	{ value: 'notion', label: 'Notion', vendor: 'Notion' },
	{ value: 'linear', label: 'Linear', vendor: 'Linear' },
	{ value: 'figma', label: 'Figma', vendor: 'Figma' },
	{ value: 'slack', label: 'Slack', vendor: 'Slack' },
	{ value: 'discord', label: 'Discord', vendor: 'Discord' },
	{ value: 'miro', label: 'Miro', vendor: 'Miro' },
	{ value: 'loom', label: 'Loom', vendor: 'Atlassian' },
	{ value: 'raycast', label: 'Raycast', vendor: 'Raycast' },
	{ value: 'framer', label: 'Framer', vendor: 'Framer' },
	{ value: 'jira', label: 'Jira', vendor: 'Atlassian' },
	{ value: 'github', label: 'GitHub', vendor: 'GitHub' },
	{ value: 'gitlab', label: 'GitLab', vendor: 'GitLab' },
	{ value: 'airtable', label: 'Airtable', vendor: 'Airtable' },
	{ value: 'zapier', label: 'Zapier', vendor: 'Zapier' },
	{ value: 'dropbox', label: 'Dropbox', vendor: 'Dropbox' },
	{ value: 'todoist', label: 'Todoist', vendor: 'Doist' },
	{ value: 'canva', label: 'Canva', vendor: 'Canva' },
	{ value: 'clickup', label: 'ClickUp', vendor: 'ClickUp' },
	{ value: 'trello', label: 'Trello', vendor: 'Atlassian' },
	{ value: 'zoom', label: 'Zoom', vendor: 'Zoom' },
];

export const Default: StoryObj<FruitComboboxStoryProperties> = {
	parameters: { docs: { description: { story: 'Filter a list by typing into the trigger.' } } },
	args: {
		initialValue: 'Apple',
		placeholder: 'Please select',
	},
	render: (args: FruitComboboxStoryProperties) => {
		const [value, setValue] = useState<string | null>(args.initialValue);

		return (
			<div className="w-75">
				<Combobox
					value={value}
					action={(nextValue) => {
						setValue(nextValue);
						action('combobox-default-change')(nextValue);
					}}
					items={fruits}
				>
					<Combobox.TriggerInput placeholder={args.placeholder} />
					<Combobox.Content>
						<Combobox.Empty />
						<Combobox.List>
							{(item: string) => (
								<Combobox.Item key={item} value={item}>
									{item}
								</Combobox.Item>
							)}
						</Combobox.List>
					</Combobox.Content>
				</Combobox>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement }: { canvasElement: HTMLElement }) => {
		const canvas = within(canvasElement);
		const combobox = canvas.getByRole('combobox');
		const body = within(document.body);
		await userEvent.click(combobox);
		await userEvent.clear(combobox);
		await userEvent.type(combobox, 'Ban');
		await expect(await body.findByRole('option', { name: 'Banana' })).toBeInTheDocument();
		await expect(body.queryByRole('option', { name: 'Apple' })).toBeNull();
	}),
};

export const ScrollingOptions: StoryObj = {
	parameters: {
		controls: { disable: true },
		docs: { description: { story: 'Browse a long list in a bounded popup and narrow it with search.' } },
	},
	render: () => (
		<div className="w-75">
			<Combobox items={Array.from({ length: 40 }, (_, index) => `Option ${index + 1}`)}>
				<Combobox.TriggerInput aria-label="Scrolling options" placeholder="Search options" />
				<Combobox.Content className="max-h-48">
					<Combobox.Empty />
					<Combobox.List>
						{(item: string) => (
							<Combobox.Item key={item} value={item}>
								{item}
							</Combobox.Item>
						)}
					</Combobox.List>
				</Combobox.Content>
			</Combobox>
		</div>
	),
	play: guardPlay(async ({ canvasElement }) => {
		const input = within(canvasElement).getByRole('combobox', { name: 'Scrolling options' });
		await userEvent.click(input);
		const list = await within(document.body).findByRole('listbox');
		await waitFor(() => expect(list).toHaveAttribute('data-edge-fade-bottom'));
		list.scrollTop = list.scrollHeight / 2;
		await waitFor(() => expect(list).toHaveAttribute('data-edge-fade-top'));
		list.scrollTop = list.scrollHeight;
		await waitFor(() => expect(list).not.toHaveAttribute('data-edge-fade-bottom'));
		await userEvent.type(input, 'Option 40');
		await waitFor(() => {
			expect(list).not.toHaveAttribute('data-edge-fade-top');
			expect(list).not.toHaveAttribute('data-edge-fade-bottom');
		});
		await userEvent.clear(input);
		await waitFor(() => expect(list).toHaveAttribute('data-edge-fade-bottom'));
		await userEvent.keyboard('{Escape}');
		await userEvent.click(input);
		const reopenedList = await within(document.body).findByRole('listbox');
		await waitFor(() => expect(reopenedList).toHaveAttribute('data-edge-fade-bottom'));
	}),
};

export const SearchableInside: StoryObj<LanguageComboboxStoryProperties> = {
	parameters: { docs: { description: { story: 'Search inside the popup, select a language, and reopen it to choose another.' } } },
	args: {
		initialValue: null,
		ariaLabel: 'Select a language',
		triggerClassName: 'w-[200px]',
		placeholder: 'Select a language',
		searchPlaceholder: 'Search languages',
	},
	render: (args: LanguageComboboxStoryProperties) => {
		const [value, setValue] = useState<Language | null>(args.initialValue);

		return (
			<div className="size-75">
				<Combobox
					aria-label={args.ariaLabel}
					value={value}
					action={(nextValue) => {
						setValue(nextValue);
						action('combobox-searchable-select-change')(nextValue);
					}}
					items={languages}
				>
					<Combobox.TriggerValue className={args.triggerClassName} placeholder={args.placeholder} />
					<Combobox.Content>
						<Combobox.Input placeholder={args.searchPlaceholder} />
						<Combobox.Empty />
						<Combobox.List>
							{(item: Language) => (
								<Combobox.Item key={item.value} value={item}>
									{item.emoji} {item.label}
								</Combobox.Item>
							)}
						</Combobox.List>
					</Combobox.Content>
				</Combobox>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement, step }) => {
		await step('Choose a language', async () => {
			const canvas = within(canvasElement);
			const combobox = canvas.getByRole('combobox', { name: /select a language/i });
			const body = within(document.body);
			await userEvent.click(combobox);

			const searchInput = await body.findByPlaceholderText('Search languages');
			await userEvent.type(searchInput, 'fr');
			await expect(searchInput).toHaveValue('fr');
			await expect(await body.findByRole('option', { name: /French/ })).toBeInTheDocument();
			await expect(body.queryByRole('option', { name: /English/ })).toBeNull();
			await userEvent.click(body.getByRole('option', { name: /French/ }));
			await waitFor(() => expect(body.queryByRole('listbox')).not.toBeInTheDocument());
			await expect(combobox).toHaveTextContent('French');
		});
		await step('Filter languages', async () => {
			const canvas = within(canvasElement);
			const combobox = canvas.getByRole('combobox', { name: /select a language/i });
			const body = within(document.body);
			await userEvent.click(combobox);

			const searchInput = await body.findByPlaceholderText('Search languages');
			await userEvent.type(searchInput, 'ja');
			await expect(searchInput).toHaveValue('ja');
			await expect(await body.findByRole('option', { name: /Japanese/ })).toBeInTheDocument();
			await expect(body.queryByRole('option', { name: /French/ })).toBeNull();
			await userEvent.keyboard('{Escape}');
			await waitFor(() => expect(searchInput).not.toBeInTheDocument());
		});
		await step('Close and reopen the search popup', async () => {
			const trigger = within(canvasElement).getByRole('combobox', { name: 'Select a language' });
			const body = within(document.body);
			await userEvent.click(trigger);
			const input = await body.findByPlaceholderText('Search languages');
			const popup = input.closest<HTMLElement>('.neo-popup-motion');
			if (!popup) throw new globalThis.Error('Expected the search field inside the combobox popup.');
			await waitFor(() => expect(getComputedStyle(popup).opacity).toBe('1'));

			await userEvent.keyboard('{Escape}');
			await waitFor(() => expect(popup).toHaveAttribute('data-ending-style'));
			expect(getComputedStyle(popup).display).not.toBe('none');
			expect(getComputedStyle(popup).pointerEvents).toBe('none');
			await waitFor(() => expect(popup).not.toBeInTheDocument());
			await expect(trigger).toHaveFocus();

			await userEvent.click(trigger);
			const reopenedInput = await body.findByPlaceholderText('Search languages');
			await waitFor(() => expect(reopenedInput).toHaveFocus());
			await userEvent.keyboard('{Escape}');
			await waitFor(() => expect(reopenedInput).not.toBeInTheDocument());
		});
	}),
};

export const Grouped: StoryObj<GroupedComboboxStoryProperties> = {
	parameters: { docs: { description: { story: 'Organize server locations into named groups.' } } },
	args: {
		initialValue: null,
		placeholder: 'Select server',
	},
	render: (args: GroupedComboboxStoryProperties) => {
		const [value, setValue] = useState<ServerLocation | null>(args.initialValue);

		return (
			<div className="size-75">
				<Combobox
					value={value}
					action={(nextValue) => {
						setValue(nextValue);
						action('combobox-grouped-change')(nextValue);
					}}
					items={servers}
				>
					<Combobox.TriggerInput className="w-50" placeholder={args.placeholder} />
					<Combobox.Content>
						<Combobox.Empty />
						<Combobox.List>
							{(group: ServerLocationGroup) => (
								<Combobox.Group key={group.value} items={group.items}>
									<Combobox.GroupLabel>{group.value}</Combobox.GroupLabel>
									<Combobox.Collection>
										{(item: ServerLocation) => (
											<Combobox.Item key={item.value} value={item}>
												{item.label}
											</Combobox.Item>
										)}
									</Combobox.Collection>
								</Combobox.Group>
							)}
						</Combobox.List>
					</Combobox.Content>
				</Combobox>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement }: { canvasElement: HTMLElement }) => {
		const canvas = within(canvasElement);
		const combobox = canvas.getByRole('combobox');
		const body = within(document.body);
		await userEvent.click(combobox);
		await expect(await body.findByText('Asia')).toBeInTheDocument();
		await expect(await body.findByText('Europe')).toBeInTheDocument();
		await userEvent.type(combobox, 'ger');
		await expect(await body.findByRole('option', { name: 'Germany' })).toBeInTheDocument();
		await userEvent.keyboard('{ArrowDown}{Enter}');
		await waitFor(() => expect(combobox).toHaveValue('Germany'));
	}),
};

export const Multiple: StoryObj<MultipleComboboxStoryProperties> = {
	parameters: { docs: { description: { story: 'Select several workspace apps and remove them through chips.' } } },
	args: {
		initialValue: [],
		placeholder: 'Select apps',
	},
	render: (args: MultipleComboboxStoryProperties) => {
		const [value, setValue] = useState<WorkspaceAppItem[]>(args.initialValue);

		return (
			<div className="w-100">
				<Combobox
					value={value}
					action={(nextValue) => {
						setValue(nextValue);
						action('combobox-multiple-change')(nextValue);
					}}
					items={workspaceApps}
					isItemEqualToValue={(app: WorkspaceAppItem, selected: WorkspaceAppItem) => app.value === selected.value}
					multiple
				>
					<Combobox.TriggerMultipleWithInput
						className="w-full"
						placeholder={args.placeholder}
						inputProps={{ 'aria-label': 'Search workspace apps' }}
						endAdornment={<span className="px-1 text-xs text-muted-foreground">⌘K</span>}
						renderItem={(selected: WorkspaceAppItem) => <Combobox.Chip key={selected.value}>{selected.label}</Combobox.Chip>}
						inputSide="right"
					/>
					<Combobox.Content className="max-h-50 overflow-y-auto">
						<Combobox.Empty />
						<Combobox.List>
							{(item: WorkspaceAppItem) => (
								<Combobox.Item key={item.value} value={item}>
									<div className="flex gap-2">
										<Text>{item.label}</Text>
										<Text variant="secondary">{item.vendor}</Text>
									</div>
								</Combobox.Item>
							)}
						</Combobox.List>
					</Combobox.Content>
				</Combobox>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement }: { canvasElement: HTMLElement }) => {
		const canvas = within(canvasElement);
		const combobox = canvas.getByRole('combobox', { name: 'Search workspace apps' });
		const adornment = canvas.getByText('⌘K');
		await expect(adornment).toBeInTheDocument();
		await expect(adornment.parentElement?.parentElement).toBe(combobox.parentElement);
		const body = within(document.body);
		await userEvent.click(combobox);
		await userEvent.type(combobox, 'Not');
		await expect(await body.findByRole('option', { name: /Notion/ })).toBeInTheDocument();
		await expect(body.queryByRole('option', { name: /Slack/ })).toBeNull();
	}),
};

export const MultipleWrappingInput: StoryObj<MultipleComboboxStoryProperties> = {
	parameters: { docs: { description: { story: 'Keep adding apps when selected chips wrap across several rows.' } } },
	args: {
		initialValue: workspaceApps.slice(0, 4),
		placeholder: 'Add apps',
	},
	render: (args: MultipleComboboxStoryProperties) => {
		const [value, setValue] = useState<WorkspaceAppItem[]>(args.initialValue);

		return (
			<div className="w-75">
				<Combobox
					value={value}
					action={setValue}
					items={workspaceApps}
					isItemEqualToValue={(app: WorkspaceAppItem, selected: WorkspaceAppItem) => app.value === selected.value}
					multiple
				>
					<Combobox.TriggerMultipleWithInput
						className="w-full"
						placeholder={args.placeholder}
						inputProps={{ 'aria-label': 'Search more workspace apps' }}
						endAdornment={<span className="px-1 text-xs text-muted-foreground">⌘K</span>}
						renderItem={(selected: WorkspaceAppItem) => <Combobox.Chip key={selected.value}>{selected.label}</Combobox.Chip>}
						inputSide="right"
					/>
					<Combobox.Content className="max-h-50 overflow-y-auto">
						<Combobox.Empty />
						<Combobox.List>
							{(item: WorkspaceAppItem) => (
								<Combobox.Item key={item.value} value={item}>
									<Text>{item.label}</Text>
								</Combobox.Item>
							)}
						</Combobox.List>
					</Combobox.Content>
				</Combobox>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement }: { canvasElement: HTMLElement }) => {
		const canvas = within(canvasElement);
		const combobox = canvas.getByRole('combobox', { name: 'Search more workspace apps' });
		const firstChip = canvas.getByText('Notion');
		const adornment = canvas.getByText('⌘K');
		const trigger = combobox.parentElement?.parentElement;

		await userEvent.type(combobox, 'An unusually long workspace application name');
		await waitFor(() => {
			const inputBounds = combobox.getBoundingClientRect();
			const chipBounds = firstChip.getBoundingClientRect();
			const adornmentBounds = adornment.getBoundingClientRect();
			expect(inputBounds.top).toBeGreaterThan(chipBounds.top);
			expect(Math.abs(inputBounds.top + inputBounds.height / 2 - (adornmentBounds.top + adornmentBounds.height / 2))).toBeLessThan(2);
			expect(trigger?.scrollWidth).toBeLessThanOrEqual(trigger?.clientWidth ?? 0);
		});
	}),
};

export const WithField: StoryObj<FieldComboboxStoryProperties> = {
	parameters: { docs: { description: { story: 'Add a visible label and help text to a database choice.' } } },
	args: {
		initialValue: null,
		label: 'Database',
		description: 'Select your preferred database',
		placeholder: 'Select database',
	},
	render: (args: FieldComboboxStoryProperties) => {
		const [value, setValue] = useState<DatabaseItem | null>(args.initialValue);

		return (
			<div className="w-80">
				<Combobox
					items={databases}
					value={value}
					action={(nextValue) => {
						setValue(nextValue);
						action('combobox-with-field-change')(nextValue);
					}}
					label={args.label}
					description={args.description}
				>
					<Combobox.TriggerInput placeholder={args.placeholder} />
					<Combobox.Content>
						<Combobox.Empty />
						<Combobox.List>
							{(item: DatabaseItem) => (
								<Combobox.Item key={item.value} value={item}>
									{item.label}
								</Combobox.Item>
							)}
						</Combobox.List>
					</Combobox.Content>
				</Combobox>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement }: { canvasElement: HTMLElement }) => {
		const canvas = within(canvasElement);
		const combobox = canvas.getByPlaceholderText('Select database');
		const body = within(document.body);
		await expect(canvas.getByText('Select your preferred database')).toBeInTheDocument();
		await userEvent.click(combobox);
		await userEvent.type(combobox, 'Post');
		await expect(await body.findByRole('option', { name: 'PostgreSQL' })).toBeInTheDocument();
		await userEvent.keyboard('{ArrowDown}{Enter}');
		await waitFor(() => expect(combobox).toHaveValue('PostgreSQL'));
	}),
};

export const Disabled: StoryObj<DisabledComboboxStoryProperties> = {
	parameters: { docs: { description: { story: 'Compare unavailable editable and button triggers.' } } },
	args: {
		fruitInitialValue: 'Apple',
		fruitPlaceholder: 'Select fruit',
		languageInitialValue: languages[0],
		languageAriaLabel: 'Disabled language selection',
		languageSearchPlaceholder: 'Search',
	},
	render: (args: DisabledComboboxStoryProperties) => {
		return (
			<div className="flex w-125 flex-wrap items-start gap-4">
				<Combobox value={args.fruitInitialValue} items={fruits} disabled>
					<Combobox.TriggerInput className="w-50" placeholder={args.fruitPlaceholder} />
					<Combobox.Content>
						<Combobox.Empty />
						<Combobox.List>
							{(item: string) => (
								<Combobox.Item key={item} value={item}>
									{item}
								</Combobox.Item>
							)}
						</Combobox.List>
					</Combobox.Content>
				</Combobox>

				<Combobox aria-label={args.languageAriaLabel} value={args.languageInitialValue} items={languages} disabled>
					<Combobox.TriggerValue className="w-50" />
					<Combobox.Content>
						<Combobox.Input placeholder={args.languageSearchPlaceholder} />
						<Combobox.Empty />
						<Combobox.List>
							{(item: Language) => (
								<Combobox.Item key={item.value} value={item}>
									{item.emoji} {item.label}
								</Combobox.Item>
							)}
						</Combobox.List>
					</Combobox.Content>
				</Combobox>
			</div>
		);
	},
};

export const DisabledItems: StoryObj<DisabledItemsComboboxStoryProperties> = {
	parameters: { docs: { description: { story: 'Explain why some database options cannot be selected.' } } },
	args: {
		initialValue: null,
		placeholder: 'Select database',
		items: [
			{ value: 'postgres', label: 'PostgreSQL' },
			{ value: 'mysql', label: 'MySQL' },
			{ value: 'mariadb', label: 'MariaDB', disabled: true, reason: 'Beta' },
			{ value: 'mongodb', label: 'MongoDB' },
			{ value: 'cassandra', label: 'Apache Cassandra', disabled: true, reason: 'Coming soon' },
			{ value: 'redis', label: 'Redis' },
			{ value: 'firebase-rt', label: 'Firebase Realtime Database' },
		],
	},
	render: (args: DisabledItemsComboboxStoryProperties) => {
		const [value, setValue] = useState<DisabledItemDatabase | null>(args.initialValue);

		return (
			<div className="h-75 w-80">
				<Combobox
					value={value}
					action={(nextValue) => {
						setValue(nextValue);
						action('combobox-disabled-items-change')(nextValue);
					}}
					items={args.items}
				>
					<Combobox.TriggerInput placeholder={args.placeholder} />
					<Combobox.Content>
						<Combobox.Empty />
						<Combobox.List>
							{(item: DisabledItemDatabase) => (
								<Combobox.Item key={item.value} value={item} disabled={item.disabled}>
									<span>
										{item.label}
										{item.reason && (
											<Text variant="secondary" size="xs" as="span">
												{' — '}
												{item.reason}
											</Text>
										)}
									</span>
								</Combobox.Item>
							)}
						</Combobox.List>
					</Combobox.Content>
				</Combobox>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement }: { canvasElement: HTMLElement }) => {
		const canvas = within(canvasElement);
		const combobox = canvas.getByPlaceholderText('Select database');
		const body = within(document.body);
		await userEvent.click(combobox);

		const disabledOption = await body.findByRole('option', { name: /MariaDB/ });
		await expect(disabledOption).toHaveAttribute('aria-disabled', 'true');
		await userEvent.hover(disabledOption);
		expect(getComputedStyle(disabledOption).backgroundImage).toBe('none');
		await expect(combobox).toHaveValue('');

		await userEvent.clear(combobox);
		await userEvent.type(combobox, 'Red');
		await expect(await body.findByRole('option', { name: /Redis/ })).toBeInTheDocument();
		await userEvent.keyboard('{ArrowDown}{Enter}');
		await waitFor(() => expect(combobox).toHaveValue('Redis'));
	}),
};

export const Error: StoryObj<ErrorComboboxStoryProperties> = {
	parameters: { docs: { description: { story: 'Show a validation error on an unanswered database field.' } } },
	args: {
		initialValue: null,
		label: 'Database',
		error: 'Please select a database',
		placeholder: 'Select database',
	},
	render: (args: ErrorComboboxStoryProperties) => {
		const [value, setValue] = useState<DatabaseItem | null>(args.initialValue);

		return (
			<div className="w-80">
				<Combobox
					items={databases}
					value={value}
					action={(nextValue) => {
						setValue(nextValue);
						action('combobox-error-change')(nextValue);
					}}
					label={args.label}
					error={args.error}
				>
					<Combobox.TriggerInput placeholder={args.placeholder} />
					<Combobox.Content>
						<Combobox.Empty />
						<Combobox.List>
							{(item: DatabaseItem) => (
								<Combobox.Item key={item.value} value={item}>
									{item.label}
								</Combobox.Item>
							)}
						</Combobox.List>
					</Combobox.Content>
				</Combobox>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement }: { canvasElement: HTMLElement }) => {
		const canvas = within(canvasElement);
		const combobox = canvas.getByPlaceholderText('Select database');
		const body = within(document.body);
		await expect(combobox).toHaveAttribute('aria-invalid', 'true');
		await userEvent.click(combobox);
		await userEvent.type(combobox, 'My');
		await expect(await body.findByRole('option', { name: 'MySQL' })).toBeInTheDocument();
		await userEvent.keyboard('{ArrowDown}{Enter}');
		await waitFor(() => expect(combobox).toHaveValue('MySQL'));
	}),
};

export const Sizes: StoryObj<SizesComboboxStoryProperties> = {
	parameters: { docs: { description: { story: 'Compare compact and standard editable triggers.' } } },
	args: {
		smInitialValue: null,
		baseInitialValue: null,
		smPlaceholder: 'Small (sm)',
		basePlaceholder: 'Base (default)',
	},
	render: (args: SizesComboboxStoryProperties) => {
		const [smValue, setSmValue] = useState<string | null>(args.smInitialValue);
		const [baseValue, setBaseValue] = useState<string | null>(args.baseInitialValue);

		return (
			<div className="flex w-125 flex-wrap items-center gap-4">
				<Combobox
					size="sm"
					value={smValue}
					action={(nextValue) => {
						setSmValue(nextValue);
						action('combobox-size-sm-change')(nextValue);
					}}
					items={fruits.slice(0, 8)}
				>
					<Combobox.TriggerInput placeholder={args.smPlaceholder} />
					<Combobox.Content>
						<Combobox.Empty />
						<Combobox.List>
							{(item: string) => (
								<Combobox.Item key={item} value={item}>
									{item}
								</Combobox.Item>
							)}
						</Combobox.List>
					</Combobox.Content>
				</Combobox>
				<Combobox
					size="base"
					value={baseValue}
					action={(nextValue) => {
						setBaseValue(nextValue);
						action('combobox-size-base-change')(nextValue);
					}}
					items={fruits.slice(0, 8)}
				>
					<Combobox.TriggerInput placeholder={args.basePlaceholder} />
					<Combobox.Content>
						<Combobox.Empty />
						<Combobox.List>
							{(item: string) => (
								<Combobox.Item key={item} value={item}>
									{item}
								</Combobox.Item>
							)}
						</Combobox.List>
					</Combobox.Content>
				</Combobox>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement }: { canvasElement: HTMLElement }) => {
		const canvas = within(canvasElement);
		const comboboxes = canvas.getAllByRole('combobox');
		const body = within(document.body);
		await userEvent.click(comboboxes[0]);
		await expect(await body.findByRole('option', { name: 'Banana' })).toBeInTheDocument();
	}),
};

export const SizesSearchableInside: StoryObj<SizesSearchableStoryProperties> = {
	parameters: { docs: { description: { story: 'Compare compact and standard button triggers with search inside the popup.' } } },
	args: {
		smInitialValue: languages[0],
		baseInitialValue: languages[1],
		smAriaLabel: 'Small language selection',
		baseAriaLabel: 'Base language selection',
		smTriggerClassName: 'w-[160px]',
		baseTriggerClassName: 'w-[180px]',
		searchPlaceholder: 'Search',
	},
	render: (args: SizesSearchableStoryProperties) => {
		const [smValue, setSmValue] = useState<Language | null>(args.smInitialValue);
		const [baseValue, setBaseValue] = useState<Language | null>(args.baseInitialValue);

		return (
			<div className="flex h-75 w-125 flex-wrap items-center gap-4">
				<Combobox
					aria-label={args.smAriaLabel}
					size="sm"
					value={smValue}
					action={(nextValue) => {
						setSmValue(nextValue);
						action('combobox-size-searchable-sm-change')(nextValue);
					}}
					items={languages}
				>
					<Combobox.TriggerValue className={args.smTriggerClassName} />
					<Combobox.Content>
						<Combobox.Input placeholder={args.searchPlaceholder} />
						<Combobox.Empty />
						<Combobox.List>
							{(item: Language) => (
								<Combobox.Item key={item.value} value={item}>
									{item.emoji} {item.label}
								</Combobox.Item>
							)}
						</Combobox.List>
					</Combobox.Content>
				</Combobox>
				<Combobox
					aria-label={args.baseAriaLabel}
					size="base"
					value={baseValue}
					action={(nextValue) => {
						setBaseValue(nextValue);
						action('combobox-size-searchable-base-change')(nextValue);
					}}
					items={languages}
				>
					<Combobox.TriggerValue className={args.baseTriggerClassName} />
					<Combobox.Content>
						<Combobox.Input placeholder={args.searchPlaceholder} />
						<Combobox.Empty />
						<Combobox.List>
							{(item: Language) => (
								<Combobox.Item key={item.value} value={item}>
									{item.emoji} {item.label}
								</Combobox.Item>
							)}
						</Combobox.List>
					</Combobox.Content>
				</Combobox>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement }: { canvasElement: HTMLElement }) => {
		const canvas = within(canvasElement);
		const combobox = canvas.getByRole('combobox', { name: /small language selection/i });
		const body = within(document.body);
		await userEvent.click(combobox);
		await expect(await body.findByRole('option', { name: /French/ })).toBeInTheDocument();
	}),
};

export const CustomTrigger: StoryObj<CustomTriggerComboboxStoryProperties> = {
	parameters: {
		docs: { description: { story: 'Use render to replace the trigger with a custom button while keeping selection behavior.' } },
	},
	args: {
		initialValue: languages[0],
		ariaLabel: 'Custom language selection',
		searchPlaceholder: 'Search languages',
		emptyLabel: 'Select a language',
	},
	render: (args: CustomTriggerComboboxStoryProperties) => {
		const [value, setValue] = useState<Language | null>(args.initialValue);

		return (
			<div className="size-75">
				<Combobox
					aria-label={args.ariaLabel}
					value={value}
					action={(nextValue) => {
						setValue(nextValue);
						action('combobox-custom-trigger-change')(nextValue);
					}}
					items={languages}
				>
					<Combobox.Trigger
						render={
							<Button
								variant="ghost"
								size="default"
								className={cn('justify-between overflow-hidden transition-[width] duration-(--duration-control) ease-spring')}
							/>
						}
					>
						<Combobox.Value>
							<span className="truncate">{value ? `${value.emoji} ${value.label}` : args.emptyLabel}</span>
						</Combobox.Value>
						<CaretUpDownIcon size={14} className="shrink-0 text-black/60 dark:text-white/60" />
					</Combobox.Trigger>
					<Combobox.Content>
						<Combobox.Input placeholder={args.searchPlaceholder} />
						<Combobox.Empty />
						<Combobox.List>
							{(item: Language) => (
								<Combobox.Item key={item.value} value={item}>
									{item.emoji} {item.label}
								</Combobox.Item>
							)}
						</Combobox.List>
					</Combobox.Content>
				</Combobox>
			</div>
		);
	},
	play: guardPlay(async ({ canvasElement }: { canvasElement: HTMLElement }) => {
		const canvas = within(canvasElement);
		const combobox = canvas.getByRole('combobox', { name: /custom language selection/i });
		const body = within(document.body);
		await userEvent.click(combobox);
		await expect(await body.findByRole('option', { name: /French/ })).toBeInTheDocument();
	}),
};
