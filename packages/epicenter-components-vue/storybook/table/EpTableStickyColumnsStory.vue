<!-- eslint-disable vue/no-template-shadow -->
<script setup>
  import { EpButton, EpTable, EpTableHead, EpTableSortableHeader, useFixedHeader, useSorting } from '@ericpitcock/epicenter-components-vue'
  import MoreVertical from '@ericpitcock/epicenter-icons-vue/MoreVertical'
  import { columns, fakeTableData } from '@sb/data/tableData'
  import { computed, ref } from 'vue'

  const {
    customHeader = false,
    end = [],
    pinHeader = false,
    start = [],
  } = defineProps({
    customHeader: Boolean,
    end: { type: Array, default: undefined },
    pinHeader: Boolean,
    start: { type: Array, default: undefined },
  })

  defineOptions({ inheritAttrs: false })

  const pick = (keys, sticky) => keys.map(key => ({
    ...columns.find(column => column.key === key),
    sticky,
  }))

  // Sticky columns have to sit together at their edge, so they are moved there.
  const tableColumns = computed(() => [
    ...pick(start, 'start'),
    ...columns.filter(({ key }) => ![...start, ...end].includes(key)),
    ...pick(end, 'end'),
  ])
  const tableData = ref(fakeTableData(60))

  const {
    sortedData,
    onSortChange,
    sortColumn,
    sortOrder,
  } = useSorting(tableColumns, tableData, 'intensity', 'desc')

  const {
    fixedHeader,
    cellWidths,
    tableComponent,
    tableHead,
  } = useFixedHeader()
</script>

<template>
  <div class="sticky-columns-story">
    <ep-table
      ref="tableComponent"
      v-bind="$attrs"
      :class="['sticky-columns-table', { 'sticky-columns-table--boxed': !pinHeader }]"
      :columns="tableColumns"
      :data="sortedData"
      :sticky-header="!pinHeader"
      :fixed-header="pinHeader && fixedHeader"
    >
      <template #thead="{ visibleColumns, showActionsMenu, stickyCell }">
        <thead v-if="customHeader">
          <tr>
            <th
              v-for="column in visibleColumns"
              :key="column.key"
              scope="col"
              v-bind="stickyCell(column)"
            >
              <div>
                <span class="label">{{ column.label }}</span>
              </div>
            </th>
          </tr>
        </thead>
        <ep-table-head
          v-else
          ref="tableHead"
          :columns="visibleColumns"
          :show-actions-menu="showActionsMenu"
        >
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
      <template
        v-if="pinHeader"
        #thead-fixed="{ visibleColumns, showActionsMenu }"
      >
        <ep-table-head
          :columns="visibleColumns"
          :cell-widths="cellWidths"
          :show-actions-menu="showActionsMenu"
        >
          <template #header="{ column, cellWidths: slotCellWidths, columnIndex }">
            <ep-table-sortable-header
              :column="column"
              :column-index="columnIndex"
              :cell-widths="slotCellWidths"
              :sort-column="sortColumn"
              :sort-order="sortOrder"
              @sort="onSortChange"
            />
          </template>
        </ep-table-head>
      </template>
      <template #actions-menu>
        <ep-button
          size="small"
          aria-label="Actions"
          class="ep-button-var--ghost"
        >
          <template #icon-left>
            <more-vertical />
          </template>
        </ep-button>
      </template>
    </ep-table>
  </div>
</template>

<style scoped>
  .sticky-columns-story {
    width: 100%;
    /* A definite width, so the table container scrolls rather than growing to
       fit the table. See EpTableFixedStory. */
    max-width: 100dvw;
    min-width: 0;
  }

  .sticky-columns-table {
    --ep-table-width: 100%;
    --ep-table-cell-white-space: nowrap;
  }

  .sticky-columns-table--boxed {
    --ep-table-container-height: 60rem;
  }
</style>
