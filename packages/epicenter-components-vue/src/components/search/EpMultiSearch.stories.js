import { EpBasicTable, EpEmptyState, EpFlex, EpMultiSearch, useSearch } from '@ericpitcock/epicenter-components-vue'
import { cssPropArgTypes, withCssProps } from '@sb/helpers/cssProperties.js'
import { paddedSurface } from '@sb/helpers/decorators.js'
import { ref } from 'vue'

export default {
  title: 'Components/Search/Multisearch',
  component: EpMultiSearch,
  decorators: [withCssProps('multi-search'), paddedSurface],
  argTypes: {
    placeholder: { name: 'Placeholder', control: { type: 'text' } },
    addPlaceholder: { name: 'Add Placeholder', control: { type: 'text' } },
    label: { name: 'Label', control: { type: 'text' } },
    size: {
      name: 'Size',
      options: ['default', 'large', 'xlarge'],
      control: { type: 'radio' },
    },
    hideIcon: { name: 'Hide Icon', control: { type: 'boolean' } },
    disabled: { name: 'Disabled', control: { type: 'boolean' } },
    autofocus: { name: 'Autofocus', control: { type: 'boolean' } },
    modelValue: { table: { disable: true } },
    queries: { table: { disable: true } },
    ...cssPropArgTypes('multi-search'),
  },
}

const columns = [
  { key: 'id', label: 'ID' },
  { key: 'type', label: 'Type' },
  { key: 'severity', label: 'Severity' },
  { key: 'source', label: 'Source' },
  { key: 'message', label: 'Message' },
]

const alerts = [
  { id: 1, type: 'Brute Force', severity: 'High', source: '192.168.1.10', message: 'Multiple failed login attempts' },
  { id: 2, type: 'Malware', severity: 'Critical', source: '10.0.0.5', message: 'Malware detected in process execution' },
  { id: 3, type: 'Phishing', severity: 'Medium', source: '203.0.113.12', message: 'Suspicious email activity detected' },
  { id: 4, type: 'DDoS', severity: 'High', source: '172.16.34.8', message: 'Unusual traffic spike detected' },
  { id: 5, type: 'Policy Violation', severity: 'Low', source: '10.5.23.17', message: 'Unauthorized software installed' },
  { id: 6, type: 'Phishing', severity: 'High', source: '192.168.1.10', message: 'Fake login page detected' },
  { id: 7, type: 'Brute Force', severity: 'Critical', source: '203.0.113.12', message: 'Multiple failed SSH login attempts' },
  { id: 8, type: 'Malware', severity: 'Medium', source: '172.16.34.8', message: 'Suspicious file execution detected' },
  { id: 9, type: 'Unauthorized Access', severity: 'High', source: '192.168.1.10', message: 'Admin login outside normal hours' },
  { id: 10, type: 'DDoS', severity: 'Critical', source: '10.0.0.5', message: 'High-volume traffic from single IP' },
  { id: 11, type: 'Phishing', severity: 'Low', source: '203.0.113.12', message: 'Email link to unknown domain' },
  { id: 12, type: 'Policy Violation', severity: 'Medium', source: '10.5.23.17', message: 'Restricted file download' },
]

export const Multisearch = args => ({
  components: { EpBasicTable, EpEmptyState, EpFlex, EpMultiSearch },
  setup() {
    const { onSearchUpdate, searchedData } = useSearch(ref(alerts))
    return { args, columns, onSearchUpdate, searchedData }
  },
  template: `
    <ep-flex class="flex-col gap-30" style="width: 80rem; max-width: 100%;">
      <ep-multi-search
        v-bind="args"
        @search="onSearchUpdate"
      />
      <ep-basic-table
        v-if="searchedData.length"
        :columns="columns"
        :data="searchedData"
      />
      <ep-empty-state v-else>
        <p>No matching alerts</p>
      </ep-empty-state>
    </ep-flex>
  `,
})

Multisearch.args = {
  placeholder: 'Search alerts…',
  addPlaceholder: 'Add to your search',
  label: 'Search alerts',
  size: 'xlarge',
  hideIcon: false,
  disabled: false,
}
