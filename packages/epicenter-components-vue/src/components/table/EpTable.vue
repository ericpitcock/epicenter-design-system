<script setup lang="ts">
  import { computed, provide, useTemplateRef } from 'vue'

  import type { TableColumn, TableRow } from '../../types'

  import EpTableCell from './EpTableCell.vue'
  import { stickyColumnsKey, useStickyColumns } from './useStickyColumns'

  interface Props {
    bordered?: boolean
    columns: TableColumn[]
    compact?: boolean
    data: TableRow[]
    fixedHeader?: boolean
    hiddenColumns?: string[]
    selectable?: boolean
    showActionsMenu?: boolean
    /** Keeps the actions menu in view. Implied by any `sticky: 'end'` column. */
    stickyActionsMenu?: boolean
    stickyHeader?: boolean
    striped?: boolean
  }

  const {
    columns,
    bordered = false,
    compact = false,
    fixedHeader = false,
    hiddenColumns = [],
    selectable = false,
    showActionsMenu = false,
    stickyActionsMenu = false,
    stickyHeader = false,
    striped = false,
  } = defineProps<Props>()

  const emit = defineEmits<{
    'row-click': [row: TableRow]
    'container-scroll': [scrollLeft: number]
  }>()

  defineOptions({ name: 'EpTable' })

  const visibleColumns = computed(() => {
    return columns.filter(column => !hiddenColumns.includes(column.key))
  })

  const tableContainer = useTemplateRef<HTMLDivElement>('tableContainer')
  const tableElement = useTemplateRef<HTMLTableElement>('tableElement')

  const { stickyCell, stickyActionsCell } = useStickyColumns({
    columns: visibleColumns,
    container: tableContainer,
    showActionsMenu: () => showActionsMenu,
    stickyActionsMenu: () => stickyActionsMenu,
    table: tableElement,
  })

  // EpTableHead and EpTableSortableHeader are rendered by the consumer, into
  // the header slots, so they pick this up by injection. A custom header binds
  // the same helper from the slot props.
  provide(stickyColumnsKey, { stickyCell, stickyActionsCell })

  const classes = computed(() => {
    return {
      'ep-table--bordered': bordered,
      'ep-table--compact': compact,
      'ep-table--selectable': selectable,
      'ep-table--sticky': stickyHeader,
      'ep-table--striped': striped,
    }
  })

  const onRowClick = (row: TableRow): void => {
    if (!selectable) return
    emit('row-click', row)
  }

  // Informational for consumers only: useFixedHeader binds the pinned header to
  // this container's scroll itself rather than being driven by this event.
  const onScroll = (): void => {
    if (!fixedHeader || !tableContainer.value) return
    emit('container-scroll', tableContainer.value.scrollLeft)
  }
</script>

<template>
  <div
    ref="tableContainer"
    class="ep-table-container"
    @scroll="onScroll"
  >
    <!--
      Marks the top edge of the header for useFixedHeader's IntersectionObserver.
      A zero-height marker rather than the header itself: an observer can only
      report the header leaving the viewport, which happens a full header-height
      after its top reaches the line. Sticky on the inline axis so scrolling the
      table sideways cannot carry it out of view and read as "scrolled away".
    -->
    <div
      ref="tablePinSentinel"
      class="ep-table__pin-sentinel"
      aria-hidden="true"
    />
    <table
      ref="tableElement"
      :class="['ep-table', classes]"
    >
      <!-- @slot Table header slot. Use this to define your table headers with columns and sorting. -->
      <slot
        name="thead"
        v-bind="{ visibleColumns, showActionsMenu, stickyCell, stickyActionsCell }"
      />
      <tbody>
        <tr
          v-for="row in data"
          :key="(row.id as PropertyKey)"
          @click="onRowClick(row)"
        >
          <template
            v-for="column in visibleColumns"
            :key="`body-${column.key}`"
          >
            <td
              :class="stickyCell(column).class"
              :style="stickyCell(column).style"
            >
              <!-- @slot Custom cell content for a specific column. The slot name is dynamically generated as `cell-${column.key}`. -->
              <slot
                v-if="$slots[`cell-${column.key}`]"
                :name="`cell-${column.key}`"
                v-bind="{ row, column }"
              />
              <ep-table-cell
                v-else
                :row="row"
                :column="column"
              />
            </td>
          </template>
          <td
            v-if="showActionsMenu"
            :class="['ep-table__actions-menu', stickyActionsCell().class]"
            :style="stickyActionsCell().style"
          >
            <!-- @slot Actions menu for each row. Receives the current row data. -->
            <slot
              name="actions-menu"
              v-bind="{ row }"
            />
          </td>
        </tr>
      </tbody>
    </table>
    <!--
      The pinned header is `position: fixed`, so the container's `overflow` does
      not clip it — scrolled right, it would hang off the container's leading
      edge. This wrapper is the fixed, clipping box, sized over the container by
      useFixedHeader; the table inside is what translates, so the element being
      animated owns no positional properties of its own.

      `aria-hidden` but NOT `inert`: while pinned this is the only header on
      screen, so it has to stay clickable — sorting from it is the point. That
      is safe as long as the header slot holds no focusable elements, which is
      the one thing `aria-hidden` must never hide. Table semantics are unharmed
      either way: the real header never leaves the DOM, so screen readers still
      announce column headers per cell from it.
    -->
    <div
      v-show="fixedHeader"
      ref="tableFixedViewport"
      class="ep-table-fixed-viewport"
      aria-hidden="true"
    >
      <table
        ref="tableFixed"
        class="ep-table ep-table--fixed-header"
      >
        <!-- @slot Fixed header slot for when using fixed header mode. Syncs with the main table header. -->
        <slot
          name="thead-fixed"
          v-bind="{ visibleColumns, showActionsMenu, stickyCell, stickyActionsCell }"
        />
      </table>
    </div>
  </div>
</template>
