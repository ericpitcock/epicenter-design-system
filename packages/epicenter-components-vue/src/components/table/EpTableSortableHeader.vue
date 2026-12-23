<script setup lang="ts">
  import ArrowDown01 from '@ericpitcock/epicenter-icons-vue/ArrowDown01'
  import ArrowUp01 from '@ericpitcock/epicenter-icons-vue/ArrowUp01'
  import { computed, inject } from 'vue'

  import type { TableColumn, SortOrder } from '../../types'

  import { noStickyColumns, stickyColumnsKey } from './useStickyColumns'

  interface Props {
    cellWidths?: Record<string, string>[]
    column: TableColumn
    columnIndex?: number | null
    sortColumn: string
    sortOrder: SortOrder
  }

  const {
    sortColumn,
    column,
    cellWidths = [],
    columnIndex = null,
  } = defineProps<Props>()

  const emit = defineEmits<{
    sort: [key: string]
  }>()

  defineOptions({ name: 'EpTableSortableHeader' })

  const { stickyCell } = inject(stickyColumnsKey, noStickyColumns)

  const headerClass = computed(() => {
    return [
      'ep-table-sortable-header',
      { 'ep-table-sortable-header--active': sortColumn === column.key }
    ]
  })

  const isSorted = computed(() => {
    return column.sortable && sortColumn === column.key
  })
</script>

<template>
  <th
    :class="stickyCell(column).class"
    :style="[
      columnIndex != null ? cellWidths[columnIndex] : undefined,
      stickyCell(column).style,
    ]"
    @click="emit('sort', column.key)"
  >
    <div :class="headerClass">
      {{ column.label }}
      <ArrowUp01 v-if="isSorted && sortOrder === 'asc'" />
      <ArrowDown01 v-if="isSorted && sortOrder === 'desc'" />
    </div>
  </th>
</template>