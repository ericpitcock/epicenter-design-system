import { EpTable, EpTableHead, EpTableSortableHeader, useSorting } from '@ericpitcock/epicenter-components-vue'
import { surfaceOverflow } from '@sb/helpers/decorators.js'
import { ref } from 'vue'

import customProperties from '../../epicenter-styles/dist/custom-properties.json'

/**
 * Every custom property a component exposes, counted by what it changes.
 *
 * To set one, use a plain selector matching the component's own element: no
 * `:deep()`, no `!important`, no out-specifying. It has to be the element itself, not
 * an ancestor, because components declare their defaults on their root class and a
 * declaration on the element beats an inherited one. See NAMING.md.
 *
 * The list is read from dist/custom-properties.json, so this story cannot drift out
 * of step with the stylesheet.
 */
export default {
  title: 'Style/Custom Properties',
  parameters: {
    docs: {
      description: {
        component:
          'The custom properties each component exposes, read straight from ' +
          '`dist/custom-properties.json`.'
      }
    }
  }
}

// What each property changes, by the group the styles build files it under.
const groups = [
  { key: 'surface', label: 'Surface' },
  { key: 'border', label: 'Border' },
  { key: 'text', label: 'Text' },
  { key: 'spacing', label: 'Spacing' },
  { key: 'box', label: 'Size' },
  { key: 'layout', label: 'Layout' },
  { key: 'effect', label: 'Effects' },
]

const columns = [
  { key: 'block', label: 'Block', sortable: true },
  { key: 'class', label: 'Root class', sortable: true },
  ...groups.map(group => ({
    ...group,
    sortable: true,
    formatter: count => count || '–',
  })),
  { key: 'total', label: 'Total', sortable: true },
]

// The build lists every stylesheet, including ones with nothing to set, such as
// the index.
const rows = customProperties.components
  .filter(({ properties }) => properties.length)
  .map(({ block, class: rootClass, properties }) => ({
    id: block,
    block,
    class: rootClass,
    ...Object.fromEntries(groups.map(({ key }) => [
      key,
      properties.filter(property => property.group === key).length,
    ])),
    total: properties.length,
  }))

// The table is its own scroll area, the size of the window. That keeps the header
// in view and the surface behind all of it, however wide it gets.
const scrollArea = {
  '--ep-table-container-width': '100vw',
  '--ep-table-container-height': '100vh',
  '--ep-table-cell-white-space': 'nowrap',
}

// Named after the title, so Storybook shows it without a folder of its own.
export const CustomProperties = {
  decorators: [surfaceOverflow],
  render: () => ({
    components: { EpTable, EpTableHead, EpTableSortableHeader },
    setup() {
      return {
        columns,
        scrollArea,
        ...useSorting(ref(columns), ref(rows), 'block'),
      }
    },
    template: `
      <ep-table
        :columns="columns"
        :data="sortedData"
        :style="scrollArea"
        bordered
        sticky-header
        striped
      >
        <template #thead="{ visibleColumns }">
          <ep-table-head :columns="visibleColumns">
            <template #header="{ column }">
              <ep-table-sortable-header
                :column="column"
                :sort-column="sortColumn"
                :sort-order="sortOrder"
                @sort="onSortChange"
              />
            </template>
          </ep-table-head>
        </template>
        <template #cell-class="{ row }">
          <code>{{ row.class }}</code>
        </template>
      </ep-table>
    `
  })
}
