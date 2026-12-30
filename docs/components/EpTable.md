# EpTable



`EpTable` is built for data-rich apps, with all the features you need: sorting, filtering, pagination, search, column visibility, and more.

#### `stickyHeader` vs `fixedHeader`

Use `stickyHeader` when the table can rely on pure CSS `position: sticky`.

Reach for `fixedHeader` when it cannot. The usual case is a table that scrolls horizontally inside its container while the *page* scrolls vertically: giving the container inline overflow makes it a scrollport on both axes, so a sticky header inside it has nothing left to stick to. `fixedHeader` duplicates the header, pins the copy to the viewport, and keeps its columns locked to the body.

Pair it with the `useFixedHeader` composable, which needs no arguments — it watches the real header to decide when to pin, and binds the copy to the container's own scroll:

```js
const { fixedHeader, cellWidths, tableComponent, tableHead } = useFixedHeader()
```

The copy's horizontal offset is a CSS scroll-driven animation whose timeline is the container's scroll, so the browser interpolates it on the compositor and it cannot fall behind the body. Its range runs one pixel past the end of the scroll, with `--ep-table-fixed-offset` carrying the same extra pixel so the two cancel: the animation never reaches progress 1, which Chrome refuses to composite when the animation was created there — as it is whenever the header pins while the table sits at its right edge. Column widths are measured by a `ResizeObserver`, and nothing runs on scroll at all. Where `animation-timeline` is unsupported the composable falls back to a `requestAnimationFrame`-coalesced transform.

##### What a consumer has to provide

`fixedHeader` has real requirements, and all but the last fail *silently*.

**1. `.ep-table-container` must be the element that scrolls sideways.** This is the one that bites. The pinned copy is bound to that container's scroll, so if something else scrolls instead there is nothing for it to follow and the copy sits still while the body moves.

The container needs a **definite** inline size. `width: 100%` is not enough on its own — a percentage only resolves if every ancestor up to a definite size resolves too, and a single shrink-to-fit ancestor sizes the whole chain by the table instead. The container then grows past the viewport and some ancestor scrolls in its place. The usual culprits:

- a flex item left at the default `min-width: auto` (its automatic minimum size is its content, which overrides `width: 100%`)
- a column flex container with `align-items` other than `stretch`
- an `inline-block`, a grid item at `min-width: auto`, or a table cell

`useFixedHeader` logs a one-time warning when it detects this.

**2. The header component must expose its `<thead>` as a template ref named `thead`.** Widths are measured off the real header's cells. `EpTableHead` does this; a custom header rendered into the `thead` slot must too.

**3. Both headers must render the same cells in the same order.** Widths are copied positionally, and `.ep-table--fixed-header` is `table-layout: fixed`, so the copy honours them exactly.

**4. `--ep-table-fixed-top` is an offset from the top of the viewport,** because the copy is `position: fixed`. Passing a `scrollElement` other than `window` changes *when* the header pins, not *where* it sits.

**5. Nothing in the `thead-fixed` slot may be focusable.** The pinned copy is clickable — sorting from it is the point, and while pinned it is the only header on screen. It is also `aria-hidden`, so that a screen reader hears one set of column headers rather than two; the real header never leaves the DOM, so table semantics come from it as usual.

That pairing is only safe while the copy holds no focusable elements, since `aria-hidden` must never hide something reachable by keyboard. `EpTableHead` and `EpTableSortableHeader` satisfy this today — the sortable header is a `<th>` with a click handler, not a button. If you put a `<button>`, link or input in a header, drop `aria-hidden` from the copy and accept the duplicate announcement, because the alternative is a WCAG 4.1.2 failure.

Worth knowing: because sorting is a click handler on a `<th>` rather than a button, it is not keyboard-operable in *either* header. That is a pre-existing gap in `EpTableSortableHeader`, not something the pinned copy introduces.

##### Troubleshooting

| Symptom | Cause |
|---|---|
| Header pins, but does not move when scrolling sideways | The container is not the horizontal scroller — see requirement 1. Check `el.scrollWidth > el.clientWidth` on `.ep-table-container`. |
| Header never appears | The `thead` ref is missing, so nothing is being observed. |
| Columns misaligned | The two headers render different cells, or a custom header does not reproduce `th > div > span.label`. |
| Header appears in the wrong place | An ancestor with `transform`, `filter`, `perspective`, `backdrop-filter` or `contain: paint` makes itself the containing block for `position: fixed`. |
| Clicks on the pinned header do nothing | Something is intercepting them — check for `inert` or `pointer-events: none` on an ancestor of `.ep-table-fixed-viewport`. |

##### Known issues in Safari

Both affect Vue and React, with or without sticky columns. Measured frame by frame in a WebKit window on Safari 27.2, December 2026, with simulated scrolling. Chrome is not known to be affected.

**The header jumps as it pins and unpins.** Safari scrolls the page before the main thread hears about it, and `useFixedHeader` shows the copy from an `IntersectionObserver`. For a frame or two the real header has scrolled away and the copy is not there yet, and the reverse happens on the way back up. Once pinned, the copy holds still.

- **Tried:** revealing the copy with a `view-timeline` animation on `.ep-table-container`. It fixed the way down, but Safari sometimes hid the copy up to three frames late on the way up.
- **Recommended fix:** move the copy out of `.ep-table-container`, into a wrapper around both, and pin it with native `position: sticky`, so nothing has to be switched on or off. The copy would then need `timeline-scope` on the wrapper to keep following the container's sideways scroll. The wrapper changes the DOM of fixed-header tables, so check any that are flex or grid items.

**The pinned header can trail the body when scrolling sideways,** by up to 10px on about 5% of frames, although Safari supports scroll-driven animations. Simplifying the keyframes did not help, and writing the transform from a scroll handler was worse. A non-passive `wheel` listener on the container did keep the two together, but it makes scrolling wait on the main thread, so it was not adopted.

##### Migrating from 2.0.0-beta.6

`useFixedHeader` now takes a single options object — `{ fixedTop?, scrollElement? }` — instead of four positional arguments, and returns `{ cellWidths, fixedHeader, measure, tableComponent, tableHead }`.

| Removed | Replacement |
|---|---|
| `fixedHeaderOffset` | Nothing. An `IntersectionObserver` derives the activation point from the header's own position, so there is no offset to measure or pass. Callers that measured one can delete that code. |
| `updateAndSync` | Nothing. Drop `@container-scroll="updateAndSync"` — the composable listens to the container itself. |
| `updateCellWidths` | `measure()`, for a layout change the observers cannot see. |
| `syncTablePosition` | `measure()`. |

`initialFixedHeader` is gone too; the observer settles the pinned state within a frame of mount.

`EpTable` now wraps the duplicate header in `<div class="ep-table-fixed-viewport">`, which is the fixed, clipping box. It also renames its internal `tableBody` ref to `tableElement` and adds `tableFixedViewport`.

## Columns
Columns are defined in the `columns` prop. Each column can have the following properties:

```javascript
const columns = [
  {
    label: 'Name',
    key: 'name',
    sortable: true,
    filterable: true,
    formatter: (value) => value.toUpperCase(),
    sorter: (a, b) => a.localeCompare(b),
    class: 'text-left',
  },
  …
]
```

### `sticky`
`sticky: 'start'` keeps a column at the left edge while the table scrolls sideways, and `sticky: 'end'` keeps it at the right. EpTable measures the columns and handles the offsets, backgrounds, edge line, and fixed header.

```javascript
const columns = [
  { key: 'date', label: 'Date', sticky: 'start' },
  { key: 'location', label: 'Location' },
  { key: 'total', label: 'Total', sticky: 'end' },
]
```

- **Sticky columns sit together at their edge:** `start` columns first, `end` columns last. EpTable logs a warning otherwise, because they would not line up with a fixed header.
- **The actions menu** sticks with `stickyActionsMenu`, and always sticks when there is an `end` column, since it renders after them.
- **A custom header** binds the `stickyCell` slot prop on each `<th>`, in both the `thead` and `thead-fixed` slots. For an actions menu cell, bind `stickyActionsCell()`. `EpTableHead` and `EpTableSortableHeader` do this themselves.

```vue
<template #thead="{ visibleColumns, stickyCell }">
  <thead>
    <tr>
      <th
        v-for="column in visibleColumns"
        :key="column.key"
        v-bind="stickyCell(column)"
      >
        <div><span class="label">{{ column.label }}</span></div>
      </th>
    </tr>
  </thead>
</template>
```

Sticky cells need an opaque background. It takes the color of the level the table is on, so mark an area directly on the page with `ep-level-0`. On any other background, set `--ep-table-sticky-column-bg-color`.

`.ep-table-container` has to be the element that scrolls sideways. If an ancestor scrolls instead, the columns still stick, but the edge line never shows: set `--ep-table-sticky-column-rest-border-color` to keep it on, and give that ancestor its own `scroll-padding`.

Sticky columns take their full width at every screen size, so stick only narrow ones on small screens.

### `filterable`
If `filterable: true`, you’ll need to use `useColumnFilters` to manage column filtering functionality.

### `formatter`
`formatter` is a function that formats column values for display. For example, transforming "john doe" into "JOHN DOE" or 1234 into $1,234. This is useful when you want to sort by the raw value but display a formatted value.

```javascript
// john doe => JOHN DOE
formatter: (value) => value.toUpperCase()

// 1234 => $1,234
formatter: (value) => new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD'
}).format(value)
```
### `sorter`
The `sorter` function customizes how column values are compared during sorting. For example, if sorting by severity levels (‘critical’, ‘high’, ‘medium’, ‘low’), the default alphabetical order won’t work. Instead, a `sorter` function ensures they are sorted by their severity levels.

```javascript
sorter: (a, b) => {
  const sortMap = {
    Critical: 4,
    High: 3,
    Medium: 2,
    Low: 1
  }
  
  const aValue = sortMap[a.severity] || 0
  const bValue = sortMap[b.severity] || 0
  
  return aValue - bValue
}
```

The `sorter` function receives two values and should return a number: -1 for sorting the first value before the second, 1 for sorting it after, and 0 for treating them as equal. Note that sorter requires `sortable: true` and the integration of `useSorting` and `EpTableSortableHeader` in your table setup.

## Usage

```vue
<template>
  <ep-table
    :columns="visibleColumns"
    :data="paginatedData"
    :style="styles"
    v-bind="args"
    @row-click="onRowClick"
  >
    <template #thead="{ visibleColumns, cellWidths, showActionsMenu }">
      <ep-table-head
        :columns="visibleColumns"
        :cell-widths="cellWidths"
        :show-actions-menu="showActionsMenu"
      >
        <template #header="{ column, cellWidths }">
          <ep-table-sortable-header
            :column="column"
            :sort-column="sortColumn"
            :sort-order="sortOrder"
            @sort="onSortChange"
          />
        </template>
      </ep-table-head>
    </template>
    <template #cell-severity="{ row }">
      <ep-badge :label="row.severity" />
    </template>
    <template #actions-menu="{ row }">
      <ep-dropdown v-bind="actionMenuProps(row.id)" />
    </template>
    <template #thead-fixed="{ visibleColumns, cellWidths, showActionsMenu }">
      <ep-table-head
        :columns="visibleColumns"
        :cell-widths="cellWidths"
        :show-actions-menu="showActionsMenu"
      >
        <template #header="{ column, cellWidths }">
          <ep-table-sortable-header
            :column="column"
            :sort-column="sortColumn"
            :sort-order="sortOrder"
            @sort="onSortChange"
          />
        </template>
      </ep-table-head>
    </template>
  </ep-table>
  <ep-table-pagination
    :current-page="currentPage"
    :total-pages="totalPages"
    :show-pages="true"
    :results-per-page="pageSize"
    @page-change="onPageNavigate"
    @update:results-per-page="onPageSizeUpdate"
  />
</template>

<script setup>
  import { ref, computed } from 'vue'
  import {
    EpTable,
    EpTableHead,
    EpTableSearchInput,
    EpTablePagination,
    EpTableSortableHeader,
    EpTableCheckboxFilters,
  } from '@ericpitcock/epicenter-components-vue'
  import {
    useExclude,
    useColumnFilters,
    useDataFilters,
    useSorting,
    usePagination,
    useSearch,
  } from '@epicenter/vue-composables'

  const columns = ref([
    { key: 'name', label: 'Name', sortable: true },
    { key: 'age', label: 'Age', sortable: true },
    { key: 'severity', label: 'Severity' },
    { key: 'actions', label: 'Actions' }
  ])
  ```


    

## Props
| Name | Description | Type | Default |
|------|-------------|------|---------|
| `bordered` | - | `boolean` | `-` |
| `columns` | - | `Array` | `-` |
| `compact` | - | `boolean` | `-` |
| `data` | - | `Array` | `-` |
| `fixedHeader` | - | `boolean` | `-` |
| `hiddenColumns` | - | `Array` | `-` |
| `selectable` | - | `boolean` | `-` |
| `showActionsMenu` | - | `boolean` | `-` |
| `stickyActionsMenu` | Keeps the actions menu in view. Implied by any `sticky: 'end'` column. | `boolean` | `-` |
| `stickyHeader` | - | `boolean` | `-` |
| `striped` | - | `boolean` | `-` |

## Events
| Name    | Description                 | Payload    |
|---------|-----------------------------|------------|
| `row-click` | - | - |
| `container-scroll` | - | - |

## Slots
| Name | Description |
|------|-------------|
| `thead` | Table header slot. Use this to define your table headers with columns and sorting. |
| ``cell-${column.key}`` | Custom cell content for a specific column. The slot name is dynamically generated as `cell-${column.key}`. |
| `actions-menu` | Actions menu for each row. Receives the current row data. |
| `thead-fixed` | Fixed header slot for when using fixed header mode. Syncs with the main table header. |

## CSS Custom Properties

Set any of these with a selector that matches `.ep-table-container` itself. The published
stylesheet is wrapped in a cascade layer, so a plain selector in your own CSS wins —
no `!important`, no `:deep()`, no need to out-specify.

Target the component's own element, not an ancestor: the component declares these
defaults on its root class, and a declaration on the element beats an inherited one.

```css
.my-app .ep-table-container {
  --ep-table-actions-menu-width: /* … */;
}
```

### Box

| Property | Default | State |
|---|---|---|
| `--ep-table-actions-menu-width` | `5rem` | — |
| `--ep-table-body-width` | `auto` | — |
| `--ep-table-cell-min-width` | `0.1rem` | — |
| `--ep-table-container-height` | `auto` | — |
| `--ep-table-container-min-width` | `0` | — |
| `--ep-table-container-width` | `auto` | — |
| `--ep-table-head-width` | `auto` | — |
| `--ep-table-min-width` | `0` | — |
| `--ep-table-pin-sentinel-size` | `0.1rem` | — |
| `--ep-table-sticky-column-shadow-width` | `2rem` | — |
| `--ep-table-sticky-end-width` | `0` | — |
| `--ep-table-sticky-start-width` | `0` | — |
| `--ep-table-width` | `auto` | — |

### Border

| Property | Default | State |
|---|---|---|
| `--ep-table-border-color` | `var(--border-color)` | — |
| `--ep-table-border-style` | `solid` | — |
| `--ep-table-border-width` | `var(--border-width--hairline)` | — |
| `--ep-table-sticky-column-border-color` | `var(--border-color)` | — |
| `--ep-table-sticky-column-border-width` | `var(--border-width--hairline)` | — |
| `--ep-table-sticky-column-rest-border-color` | `transparent` | — |

### Spacing

| Property | Default | State |
|---|---|---|
| `--ep-table-cell-padding` | `1.4rem` | — |
| `--ep-table-container-padding` | `0` | — |

### Layout

| Property | Default | State |
|---|---|---|
| `--ep-table-cell-vertical-align` | `middle` | — |
| `--ep-table-container-overflow` | `auto` | — |
| `--ep-table-fixed-offset` | `0rem` | — |
| `--ep-table-fixed-top` | `0` | — |
| `--ep-table-fixed-z-index` | `10` | — |
| `--ep-table-sticky-column-offset` | `0` | — |
| `--ep-table-sticky-column-z-index` | `1` | — |
| `--ep-table-sticky-top` | `0` | — |
| `--ep-table-sticky-z-index` | `var(--z-index--sticky)` | — |

### Text

| Property | Default | State |
|---|---|---|
| `--ep-table-cell-white-space` | `normal` | — |
| `--ep-table-header-font-variation-settings` | `var(--font-weight--semi-bold)` | — |
| `--ep-table-header-text-color` | `var(--text-color--loud)` | — |
| `--ep-table-row-selected-text-color` | `var(--text--white)` | selected |

### Effect

| Property | Default | State |
|---|---|---|
| `--ep-table-fixed-box-shadow` | `0 0.2rem 1.1rem var(--box-shadow-color)` | — |
| `--ep-table-fixed-end-translate-x` | `0` | — |
| `--ep-table-fixed-start-translate-x` | `0` | — |

### Surface

| Property | Default | State |
|---|---|---|
| `--ep-table-header-bg-color` | `var(--interface-level)` | — |
| `--ep-table-row-hover-bg-color` | `color-mix(in oklab, var(--primary-color) 15%, var(--interface-level))` | hover |
| `--ep-table-row-selected-bg-color` | `var(--primary-color)` | selected |
| `--ep-table-row-stripe-bg-color` | `var(--interface-level--accent)` | — |
| `--ep-table-sticky-column-bg-color` | `var(--interface-level)` | — |
| `--ep-table-sticky-column-end-shadow-bg-image` | `linear-gradient( to left, var(--ep-table-sticky-column-shadow-bg-color), color-mix(in srgb, var(--ep-table-sticky-column-shadow-bg-color) 55%, transparent) 25%, color-mix(in srgb, var(--ep-table-sticky-column-shadow-bg-color) 20%, transparent) 55%, transparent )` | — |
| `--ep-table-sticky-column-shadow-bg-color` | `var(--box-shadow-color)` | — |
| `--ep-table-sticky-column-start-shadow-bg-image` | `linear-gradient( to right, var(--ep-table-sticky-column-shadow-bg-color), color-mix(in srgb, var(--ep-table-sticky-column-shadow-bg-color) 55%, transparent) 25%, color-mix(in srgb, var(--ep-table-sticky-column-shadow-bg-color) 20%, transparent) 55%, transparent )` | — |

## Component Code

```vue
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

```

## Styles (SCSS)

```scss
@use '../mixins/mixins' as *;

// @block table
// @root .ep-table-container
.ep-table-container {
  // Container box
  --ep-table-container-width: auto;
  --ep-table-container-height: auto;
  --ep-table-container-min-width: 0;
  --ep-table-container-overflow: auto;
  --ep-table-container-padding: 0;

  // Table box
  --ep-table-width: auto;
  --ep-table-min-width: 0;
  --ep-table-head-width: auto;
  --ep-table-body-width: auto;

  // Surface
  --ep-table-header-bg-color: var(--interface-level);

  --ep-table-row-stripe-bg-color: var(--interface-level--accent);
  // Tinted, so a striped row still shows it is hovered. Opaque, for sticky cells.
  --ep-table-row-hover-bg-color: color-mix(in oklab, var(--primary-color) 15%, var(--interface-level));
  --ep-table-row-selected-bg-color: var(--primary-color);
  // Was var(--white), which nothing declares — selected rows had no text color.
  --ep-table-row-selected-text-color: var(--text--white);

  // Border
  --ep-table-border-width: var(--border-width--hairline);
  --ep-table-border-style: solid;
  --ep-table-border-color: var(--border-color);

  // Cells
  --ep-table-cell-padding: 1.4rem;
  // Lets a cell shrink below its content width when the table is constrained.
  --ep-table-cell-min-width: 0.1rem;
  --ep-table-cell-vertical-align: middle;
  --ep-table-cell-white-space: normal;
  --ep-table-actions-menu-width: 5rem;

  // Text
  --ep-table-header-text-color: var(--text-color--loud);
  --ep-table-header-font-variation-settings: var(--font-weight--semi-bold);

  // Stacking
  --ep-table-sticky-top: 0;
  --ep-table-sticky-z-index: var(--z-index--sticky);
  --ep-table-fixed-top: 0;
  --ep-table-fixed-z-index: 10;
  --ep-table-fixed-box-shadow: 0 0.2rem 1.1rem var(--box-shadow-color);
  // How far the pinned header is translated along the inline axis. Written by
  // useFixedHeader on layout change — never while scrolling — and read by the
  // `ep-table-track-x` keyframes, which the container's scroll timeline drives.
  // It is the scroll distance PLUS ONE PIXEL, to match `animation-range-end`
  // below; see the note there for why the range overshoots the scroll.
  --ep-table-fixed-offset: 0rem;
  // The same tracking without a scroll timeline: how far a sticky column's cell
  // is pushed back against the pinned header's own offset. Written by
  // useFixedHeader's fallback, and left at zero wherever the timeline runs.
  --ep-table-fixed-start-translate-x: 0;
  --ep-table-fixed-end-translate-x: 0;
  // The pin marker's box. Small but not zero: a zero-area target is unreliable
  // for an IntersectionObserver. Not a design knob.
  --ep-table-pin-sentinel-size: 0.1rem;

  // Sticky columns. Their cells need an opaque background, or the columns
  // passing beneath show through; a striped row hands its own color down by
  // reassigning this one.
  --ep-table-sticky-column-bg-color: var(--interface-level);
  --ep-table-sticky-column-z-index: 1;
  --ep-table-sticky-column-border-width: var(--border-width--hairline);
  --ep-table-sticky-column-border-color: var(--border-color);
  // The soft shadow the edge casts on what passes beneath it.
  --ep-table-sticky-column-shadow-width: 2rem;
  --ep-table-sticky-column-shadow-bg-color: var(--box-shadow-color);
  // Eased stops, so it falls off the way a blur does.
  --ep-table-sticky-column-start-shadow-bg-image: linear-gradient(
    to right,
    var(--ep-table-sticky-column-shadow-bg-color),
    color-mix(in srgb, var(--ep-table-sticky-column-shadow-bg-color) 55%, transparent) 25%,
    color-mix(in srgb, var(--ep-table-sticky-column-shadow-bg-color) 20%, transparent) 55%,
    transparent
  );
  --ep-table-sticky-column-end-shadow-bg-image: linear-gradient(
    to left,
    var(--ep-table-sticky-column-shadow-bg-color),
    color-mix(in srgb, var(--ep-table-sticky-column-shadow-bg-color) 55%, transparent) 25%,
    color-mix(in srgb, var(--ep-table-sticky-column-shadow-bg-color) 20%, transparent) 55%,
    transparent
  );
  // The edge while nothing is hidden beneath the column.
  --ep-table-sticky-column-rest-border-color: transparent;
  // Where one sticky column rests, set on each of its cells by EpTable: the
  // combined width of the sticky columns between it and its edge.
  --ep-table-sticky-column-offset: 0;
  // Total width stuck to each side. Measured by EpTable, not a design knob.
  --ep-table-sticky-start-width: 0;
  --ep-table-sticky-end-width: 0;

  overflow: var(--ep-table-container-overflow);
  width: var(--ep-table-container-width);
  min-width: var(--ep-table-container-min-width);
  height: var(--ep-table-container-height);
  padding: var(--ep-table-container-padding);
  // Keeps a control reached by keyboard from scrolling to rest underneath a
  // sticky column.
  scroll-padding-left: var(--ep-table-sticky-start-width);
  scroll-padding-right: var(--ep-table-sticky-end-width);

  // Names this element's inline scroll as a timeline the pinned header animates
  // against. Declared rather than looked up with `scroll(nearest)`: the pinned
  // header is out of flow, and `nearest` is ambiguous between the DOM chain and
  // the containing-block chain for an out-of-flow box.
  scroll-timeline-axis: inline;
  scroll-timeline-name: --ep-table-scroll-x;
}

.ep-table {
  width: var(--ep-table-width);
  min-width: var(--ep-table-min-width);

  // Sits at the top edge of the header and is watched by useFixedHeader.
  // `sticky` on the inline axis keeps it in view when the table is scrolled
  // sideways; the negative margin keeps it out of the layout entirely.
  &__pin-sentinel {
    position: sticky;
    left: 0;
    width: var(--ep-table-pin-sentinel-size);
    height: var(--ep-table-pin-sentinel-size);
    margin-bottom: calc(-1 * var(--ep-table-pin-sentinel-size));
    pointer-events: none;
    visibility: hidden;
  }

  thead {
    width: var(--ep-table-head-width);
    color: var(--ep-table-header-text-color);
    font-variation-settings: var(--ep-table-header-font-variation-settings);
    user-select: none;

    th {
      background: var(--ep-table-header-bg-color);
      text-align: left;

      &.ep-table__actions-menu {
        width: var(--ep-table-actions-menu-width);
      }

      // The cell's own box, matched as a direct child. A header cell may
      // contain divs it does not own — a tooltip wrapper, a dropdown — and as a
      // descendant selector this handed every one of them the cell's flex
      // layout, full width and height, cell padding and bottom border.
      > div {
        position: relative;
        display: flex;
        width: 100%;
        height: 100%;
        align-items: center;
        padding: var(--ep-table-cell-padding);
        border-bottom: var(--ep-table-border-width) var(--ep-table-border-style) var(--ep-table-border-color);

        span.label {
          overflow: hidden;
          flex: 1;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }
    }
  }

  tbody {
    width: var(--ep-table-body-width);

    tr {
      position: relative;

      &:first-child {
        border-top: 0;
      }

      td {
        min-width: var(--ep-table-cell-min-width);
        padding: var(--ep-table-cell-padding);
        vertical-align: var(--ep-table-cell-vertical-align);
        white-space: var(--ep-table-cell-white-space);

        &.ep-table__actions-menu {
          width: var(--ep-table-actions-menu-width);
          padding: 0;
        }
      }
    }
  }

  &--bordered {
    tbody tr {
      border: var(--ep-table-border-width) var(--ep-table-border-style) var(--ep-table-border-color);
      border-right: 0;
      border-left: 0;
    }
  }

  // Density is one property, not a second set of padding rules.
  &--compact {
    --ep-table-cell-padding: 0.8rem 1.2rem;
  }

  &--layout-fixed {
    table-layout: fixed;
  }

  &--selectable {
    tbody {
      tr td {
        user-select: none;
      }

      @include hover {
        tr:not(.ep-table-row--selected):hover {
          cursor: pointer;

          td {
            background: var(--ep-table-row-hover-bg-color);
          }
        }
      }

      tr.ep-table-row--selected {
        td {
          background: var(--ep-table-row-selected-bg-color);
          color: var(--ep-table-row-selected-text-color);
        }
      }
    }
  }

  &--sticky {
    thead {
      th {
        position: sticky;
        z-index: var(--ep-table-sticky-z-index);
        top: var(--ep-table-sticky-top);

        // The corner passes over the header and the sticky column alike.
        &.ep-table__sticky-cell {
          z-index: calc(var(--ep-table-sticky-z-index) + 1);
        }
      }
    }
  }

  // A cell of a column that stays in view while the table scrolls sideways.
  // One class deep, so the row hover and selected colors above still win.
  &__sticky-cell {
    position: sticky;
    z-index: var(--ep-table-sticky-column-z-index);
    background: var(--ep-table-sticky-column-bg-color);
    // Collapsed row borders belong to the table and are painted beneath this
    // cell, whose background would otherwise cover its half of them.
    background-clip: padding-box;

    &--start {
      left: var(--ep-table-sticky-column-offset);
    }

    &--end {
      right: var(--ep-table-sticky-column-offset);
    }

    // The line between the sticky columns and what passes under them. Not a
    // border: a collapsed border stays behind as the cell sticks. The resting
    // color is a shadow on the cell, and the line itself is laid over it.
    &--start-edge {
      box-shadow: inset calc(-1 * var(--ep-table-sticky-column-border-width)) 0 0 var(--ep-table-sticky-column-rest-border-color);
    }

    &--end-edge {
      box-shadow: inset var(--ep-table-sticky-column-border-width) 0 0 var(--ep-table-sticky-column-rest-border-color);
    }

    // The line and its shadow in one box, hanging off the cell over what
    // scrolls. A gradient rather than a box-shadow, which would also fall
    // across the sticky column itself.
    &--start-edge::after,
    &--end-edge::after {
      position: absolute;
      top: 0;
      bottom: 0;
      width: var(--ep-table-sticky-column-shadow-width);
      box-sizing: border-box;
      background-clip: padding-box;
      content: '';
      pointer-events: none;
    }

    &--start-edge::after {
      left: calc(100% - var(--ep-table-sticky-column-border-width));
      border-left: var(--ep-table-sticky-column-border-width) solid var(--ep-table-sticky-column-border-color);
      background-image: var(--ep-table-sticky-column-start-shadow-bg-image);
    }

    &--end-edge::after {
      right: calc(100% - var(--ep-table-sticky-column-border-width));
      border-right: var(--ep-table-sticky-column-border-width) solid var(--ep-table-sticky-column-border-color);
      background-image: var(--ep-table-sticky-column-end-shadow-bg-image);
    }

    // Drawn only while something is hidden beneath: over the first pixel of the
    // scroll for the start edge, and the last for the end edge. A table that
    // does not overflow has an inactive timeline, and stays at rest.
    // Only the opacity animates. A color in the keyframes is resolved once and
    // kept, so a `light-dark()` token would hold the old theme's color after
    // the theme changes.
    @supports (animation-timeline: --x) {
      &--start-edge::after,
      &--end-edge::after {
        animation-duration: auto;
        animation-fill-mode: both;
        animation-name: ep-table-edge;
        animation-timeline: --ep-table-scroll-x;
        animation-timing-function: linear;
        opacity: 0;
      }

      &--start-edge::after {
        /* stylelint-disable-next-line unit-disallowed-list */
        animation-range: 0 1px;
      }

      &--end-edge::after {
        animation-direction: reverse;
        /* stylelint-disable-next-line unit-disallowed-list */
        animation-range: calc(100% - 1px) 100%;
      }
    }
  }

  // The duplicate header shown while the real one is scrolled away. It owns no
  // positional properties: `.ep-table-fixed-viewport` places and clips it, and
  // its horizontal offset is a transform bound to the container's scroll.
  // `table-layout: fixed` makes the widths useFixedHeader copies off the real
  // header authoritative rather than a hint an auto layout may talk itself out
  // of, and drops the layout cost from O(cells) to O(columns).
  &--fixed-header {
    display: table;
    table-layout: fixed;
    will-change: transform;

    // Bind the offset to the container's scroll. The browser interpolates this
    // on the compositor from the scroll position itself, so the header moves in
    // the same frame as the body and cannot fall behind — which is what it did
    // when the offset was written from a scroll handler. useFixedHeader only
    // supplies the distance, and falls back to a scroll listener where this
    // @supports fails.
    // Longhands, not the `animation` shorthand: the shorthand resets
    // `animation-timeline` to `auto`. These rules are inside
    // `@layer epicenter.components`, so any unlayered `animation:` declaration
    // in a consumer's CSS would win and silently unbind the header.
    // The range deliberately ends one pixel PAST the end of the scroll range,
    // and `--ep-table-fixed-offset` carries that extra pixel too, so the two
    // cancel: at the far right the progress is `distance / (distance + 1)` and
    // the transform is still exactly `-distance`. What the slack buys is that
    // progress can never reach exactly 1. Chrome refuses to run a scroll-driven
    // animation on the compositor if the animation is CREATED while already
    // finished, and the pinned header's animation is created the moment it is
    // pinned — so pinning while the table sat at its right edge produced a
    // header that ticked on the main thread and trailed the body by a frame for
    // the rest of its life. Restarting it does not help; only never finishing
    // does. `px`, not `rem`: useFixedHeader adds a literal `1` to the offset it
    // publishes, and the two only cancel if this is the same unit.
    @supports (animation-timeline: --x) {
      animation-duration: auto;
      animation-fill-mode: both;
      animation-name: ep-table-track-x;
      /* stylelint-disable-next-line unit-disallowed-list */
      animation-range-end: calc(100% + 1px);
      animation-timeline: --ep-table-scroll-x;
      animation-timing-function: linear;
    }

    // The pinned header does not scroll, it is translated, so `sticky` has
    // nothing to act on here. A sticky column's cell runs the opposite
    // translation on the same timeline and holds still.
    .ep-table__sticky-cell {
      position: relative;
      right: auto;
      left: auto;
    }

    .ep-table__sticky-cell--start {
      transform: translateX(var(--ep-table-fixed-start-translate-x));
    }

    .ep-table__sticky-cell--end {
      transform: translateX(var(--ep-table-fixed-end-translate-x));
    }

    @supports (animation-timeline: --x) {
      .ep-table__sticky-cell {
        animation-duration: auto;
        animation-fill-mode: both;
        animation-timeline: --ep-table-scroll-x;
        animation-timing-function: linear;
      }

      // Ranges match the header's own, overshoot included, so the two
      // translations cancel at every scroll position.
      .ep-table__sticky-cell--start {
        animation-name: ep-table-hold-start;
        /* stylelint-disable-next-line unit-disallowed-list */
        animation-range: 0 calc(100% + 1px);
      }

      .ep-table__sticky-cell--end {
        animation-name: ep-table-hold-end;
        /* stylelint-disable-next-line unit-disallowed-list */
        animation-range: 0 calc(100% + 1px);
      }
    }
  }

  &--striped {
    tbody tr:nth-child(even) {
      --ep-table-sticky-column-bg-color: var(--ep-table-row-stripe-bg-color);

      background-color: var(--ep-table-row-stripe-bg-color);
    }
  }
}

// Spans the container's scrollable distance plus the one pixel of slack
// `animation-range-end` adds, so timeline progress maps straight onto the
// offset and the far right still lands on exactly `-distance`.
// `--ep-table-fixed-offset` is written by useFixedHeader whenever layout
// changes, never while scrolling.
@keyframes ep-table-track-x {
  from {
    transform: translateX(0);
  }

  to {
    transform: translateX(var(--ep-table-fixed-offset));
  }
}

// A start column's cell in the pinned header: the header's translation, undone.
@keyframes ep-table-hold-start {
  from {
    transform: translateX(0);
  }

  to {
    transform: translateX(calc(-1 * var(--ep-table-fixed-offset)));
  }
}

// An end column's cell starts a full scroll distance to the left of its own
// place and arrives there at the far right. The added pixel takes back the one
// `--ep-table-fixed-offset` carries.
@keyframes ep-table-hold-end {
  from {
    /* stylelint-disable-next-line unit-disallowed-list */
    transform: translateX(calc(var(--ep-table-fixed-offset) + 1px));
  }

  to {
    /* stylelint-disable-next-line unit-disallowed-list */
    transform: translateX(1px);
  }
}

@keyframes ep-table-edge {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

// The pinned header's clipping box, sized over `.ep-table-container`'s
// scrollport by useFixedHeader. The header is wider than the container whenever
// the table overflows, and being fixed it is not clipped by the container's own
// `overflow`.
// `position: fixed` pins to the VIEWPORT, so `--ep-table-fixed-top` is an offset
// from the top of the window. Passing a `scrollElement` other than `window` to
// useFixedHeader changes when the header pins, not where.
.ep-table-fixed-viewport {
  // `clip-path`, not `overflow-x: hidden`: `hidden` would make this a scroll
  // container, and though nothing could scroll it by hand, focusing a control in
  // the pinned header or a `scrollIntoView` would — leaving it permanently offset
  // with nothing to reset it. Not `overflow-x: clip` either: Safari then cuts
  // the last pixel off the translated header, which is its bottom border.
  // Clipping only the sides lets a menu opened from a pinned header still escape
  // downward.
  position: fixed;
  z-index: var(--ep-table-fixed-z-index);
  top: var(--ep-table-fixed-top);
  left: 0;
  box-shadow: var(--ep-table-fixed-box-shadow);
  clip-path: inset(-100vh 0);
}

```