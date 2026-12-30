# EpTableHead



## Props
| Name | Description | Type | Default |
|------|-------------|------|---------|
| `cellWidths` | - | `Array` | `-` |
| `columns` | - | `Array` | `-` |
| `fixedHeader` | - | `boolean` | `-` |
| `showActionsMenu` | - | `boolean` | `-` |

## Slots
| Name | Description |
|------|-------------|
| `header` | Custom header content for sortable columns. Receives column, cellWidths, and columnIndex as scoped props. |


::: info
This component does not use events.
:::

## Component Code

```vue
<script setup lang="ts">
  import { inject } from 'vue'

  import type { TableColumn } from '../../types'

  import { noStickyColumns, stickyColumnsKey } from './useStickyColumns'

  interface Props {
    cellWidths?: Record<string, string>[]
    columns: TableColumn[]
    fixedHeader?: boolean
    showActionsMenu?: boolean
  }

  const {
    columns,
    cellWidths = [],
    showActionsMenu = false,
  } = defineProps<Props>()

  defineOptions({ name: 'EpTableHead' })

  const {
    stickyCell,
    stickyActionsCell,
  } = inject(stickyColumnsKey, noStickyColumns)
</script>

<template>
  <thead ref="thead">
    <tr>
      <template
        v-for="(column, columnIndex) in columns"
        :key="`head-${column.key}`"
      >
        <!-- @slot Custom header content for sortable columns. Receives column, cellWidths, and columnIndex as scoped props. -->
        <slot
          v-if="$slots.header && column.sortable"
          name="header"
          v-bind="{ column, cellWidths, columnIndex }"
        />
        <th
          v-else
          :class="stickyCell(column).class"
          :style="[cellWidths[columnIndex], stickyCell(column).style]"
        >
          <div>
            <span class="label">{{ column.label }}</span>
          </div>
        </th>
      </template>
      <th
        v-if="showActionsMenu"
        :class="['ep-table__actions-menu', stickyActionsCell().class]"
        :style="[cellWidths[columns.length], stickyActionsCell().style]"
      >
        <div>
          <span class="label">
            &nbsp;
          </span>
        </div>
      </th>
    </tr>
  </thead>
</template>
```