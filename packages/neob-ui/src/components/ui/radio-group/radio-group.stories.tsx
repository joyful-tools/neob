import { RadioGroup } from './radio-group';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
	title: 'Inputs/Radio Group',
	component: RadioGroup,
	parameters: {
		docs: {
			description: {
				component:
					'RadioGroup selects one mutually exclusive value from visible options. Compose Item with visible labels and name the group. Prefer Select for a compact fixed list, or Checkbox for independent choices.',
			},
		},
	},
	tags: ['autodocs'],
} satisfies Meta<typeof RadioGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const BillingCycle: Story = {
	parameters: { docs: { description: { story: 'Choose one billing cycle from two visible options.' } } },
	render: () => (
		<RadioGroup defaultValue="monthly" aria-label="Billing cycle">
			<label className="flex items-center gap-2">
				<RadioGroup.Item value="monthly" /> Monthly
			</label>
			<label className="flex items-center gap-2">
				<RadioGroup.Item value="yearly" /> Yearly
			</label>
		</RadioGroup>
	),
};
