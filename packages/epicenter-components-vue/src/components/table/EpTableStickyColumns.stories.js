import { EpTable } from '@ericpitcock/epicenter-components-vue'
import { surfaceOverflow } from '@sb/helpers/decorators.js'

import EpTableStickyColumnsStory from '../../../storybook/table/EpTableStickyColumnsStory.vue'

export default {
  title: 'Components/Table/Sticky Columns',
  component: EpTable,
  decorators: [surfaceOverflow],
  argTypes: Object.fromEntries([
    'columns',
    'data',
    'hiddenColumns',
    'fixedHeader',
    'stickyHeader',
    'start',
    'end',
    'pinHeader',
    'customHeader',
    'row-click',
    'container-scroll',
    'thead',
    'thead-fixed',
    'actions-menu',
    'cell-${column.key}',
  ].map(name => [name, { table: { disable: true } }])),
}

const render = args => ({
  components: { EpTableStickyColumnsStory },
  setup: () => ({ args }),
  template: '<ep-table-sticky-columns-story v-bind="args" />',
})

const args = {
  bordered: true,
  compact: false,
  hiddenColumns: ['id'],
  selectable: true,
  showActionsMenu: false,
  stickyActionsMenu: false,
  striped: true,
}

export const Start = {
  render,
  args: { ...args, start: ['start_date', 'location'] },
}

export const End = {
  render,
  args: { ...args, end: ['distance'], showActionsMenu: true },
}

export const BothEdges = {
  render,
  args: {
    ...args,
    start: ['start_date', 'location'],
    end: ['distance'],
    showActionsMenu: true,
  },
}

export const ActionsMenu = {
  render,
  args: { ...args, showActionsMenu: true, stickyActionsMenu: true },
}

export const CustomHeader = {
  render,
  args: { ...args, customHeader: true, start: ['start_date', 'location'] },
}

export const WithFixedHeader = {
  render,
  args: {
    ...args,
    pinHeader: true,
    start: ['start_date', 'location'],
    end: ['distance'],
    showActionsMenu: true,
  },
}
