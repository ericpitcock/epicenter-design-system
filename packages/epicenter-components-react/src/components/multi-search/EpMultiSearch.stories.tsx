import { EpMultiSearch, type EpMultiSearchProps, matchesSearchTerms, type SearchTerms } from '@ericpitcock/epicenter-components-react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { paddedSurface } from '../../../storybook/helpers/decorators'

const meta: Meta<EpMultiSearchProps> = {
  title: 'Components/MultiSearch',
  component: EpMultiSearch,
  decorators: [paddedSurface],
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    size: {
      options: ['default', 'large', 'xlarge'],
      control: { type: 'radio' },
    },
    iconLeft: { table: { disable: true } },
    queries: { table: { disable: true } },
    value: { table: { disable: true } },
  },
}

export default meta
type Story = StoryObj<EpMultiSearchProps>

const alerts = [
  'High: Multiple failed login attempts',
  'Critical: Malware detected in process execution',
  'Medium: Suspicious email activity detected',
  'High: Unusual traffic spike detected',
  'Low: Unauthorized software installed',
  'Critical: Multiple failed SSH login attempts',
]

const MultiSearchDemo = (args: EpMultiSearchProps) => {
  const [terms, setTerms] = useState<SearchTerms>([])

  return (
    <div style={{ width: '600px' }}>
      <EpMultiSearch {...args} onSearch={setTerms} />
      <ul style={{ marginTop: '3rem' }}>
        {alerts.filter(alert => matchesSearchTerms(alert, terms)).map(alert => (
          <li key={alert}>{alert}</li>
        ))}
      </ul>
    </div>
  )
}

export const MultiSearch: Story = {
  render: args => <MultiSearchDemo {...args} />,
  args: {
    placeholder: 'Search alerts…',
    addPlaceholder: 'Add to your search',
    label: 'Search alerts',
    size: 'xlarge',
    hideIcon: false,
    disabled: false,
  },
}
