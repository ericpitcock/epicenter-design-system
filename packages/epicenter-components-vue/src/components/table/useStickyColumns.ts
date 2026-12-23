/**
 * Resolves which of a table's columns stick to an edge, and where each rests.
 *
 * A second sticky column has to stop beside the first, so its offset is the
 * width of the ones before it. Those widths are measured off the real cells and
 * published as custom properties on the container, one per position. The cells
 * only ever refer to them, so a column changing width moves its neighbors
 * without re-rendering a single row.
 */
import {
  type InjectionKey,
  type MaybeRefOrGetter,
  type Ref,
  computed,
  onBeforeUnmount,
  onMounted,
  onUpdated,
  toValue,
} from 'vue'

import type { StickyCellBindings, TableColumn } from '../../types'

type Edge = 'start' | 'end'

export interface StickyColumns {
  /** Bindings for the actions menu's cell. */
  stickyActionsCell: () => StickyCellBindings
  /** Bindings for a column's cell. */
  stickyCell: (column: TableColumn) => StickyCellBindings
}

interface UseStickyColumnsOptions {
  columns: Ref<TableColumn[]>
  container: Readonly<Ref<HTMLElement | null>>
  showActionsMenu: MaybeRefOrGetter<boolean>
  stickyActionsMenu: MaybeRefOrGetter<boolean>
  table: Readonly<Ref<HTMLTableElement | null>>
}

const notSticky: StickyCellBindings = {}

/** For a header rendered outside an EpTable. */
export const noStickyColumns: StickyColumns = {
  stickyActionsCell: () => notSticky,
  stickyCell: () => notSticky,
}

export const stickyColumnsKey: InjectionKey<StickyColumns> = Symbol('ep-table-sticky-columns')

const bindings = (edge: Edge, index: number, count: number): StickyCellBindings => ({
  class: [
    'ep-table__sticky-cell',
    `ep-table__sticky-cell--${edge}`,
    // Only the innermost column of a group borders on what scrolls.
    ...(index === count - 1 ? [`ep-table__sticky-cell--${edge}-edge`] : []),
  ],
  style: {
    '--ep-table-sticky-column-offset': `var(--ep-table-sticky-${edge}-${index}, 0px)`,
  },
})

export const useStickyColumns = (options: UseStickyColumnsOptions): StickyColumns => {
  const { columns, container, table } = options

  /** Sticky columns by edge, each ordered from its edge inward. */
  const groups = computed(() => {
    const start = columns.value.filter(column => column.sticky === 'start')
    const end = columns.value.filter(column => column.sticky === 'end').reverse()
    // The menu renders after every column, so it has to stick for an `end`
    // column to have anything to rest against.
    const actions = toValue(options.showActionsMenu)
      && (toValue(options.stickyActionsMenu) || end.length > 0)

    return { start, end, actions }
  })

  const cells = computed(() => {
    const { start, end, actions } = groups.value
    const lead = actions ? 1 : 0
    const byKey = new Map<string, StickyCellBindings>()

    start.forEach((column, index) => {
      byKey.set(column.key, bindings('start', index, start.length))
    })
    end.forEach((column, index) => {
      byKey.set(column.key, bindings('end', index + lead, end.length + lead))
    })

    return {
      actions: actions ? bindings('end', 0, end.length + lead) : notSticky,
      byKey,
    }
  })

  let resizeObserver: ResizeObserver | null = null
  let observed: HTMLElement[] = []
  // As the observer reports them: laid out, before any transform. A rect would
  // be scaled along with a dialog that is still animating open, and nothing
  // reports the end of that.
  const widths = new WeakMap<Element, number>()
  let published: string[] = []
  let warnedAboutOrder = false
  let warnedAboutHeader = false

  /**
   * Each edge's cells in one row, ordered from the edge inward. The header's if
   * it has them, since it is there when the table has no rows; the first body
   * row's otherwise.
   */
  const findCells = (): Record<Edge, HTMLElement[]> => {
    const { start, end, actions } = groups.value
    const counts = { start: start.length, end: end.length + (actions ? 1 : 0) }
    const inRow = (section: string): Record<Edge, HTMLElement[]> => {
      const query = (edge: Edge): HTMLElement[] => Array.from(
        table.value?.querySelectorAll<HTMLElement>(
          `:scope > ${section} > tr:first-child > .ep-table__sticky-cell--${edge}`,
        ) ?? [],
      )
      return { start: query('start'), end: query('end').reverse() }
    }

    const head = inRow('thead')
    if (head.start.length === counts.start && head.end.length === counts.end) return head

    if (!warnedAboutHeader && table.value?.querySelector(':scope > thead')) {
      warnedAboutHeader = true
      console.warn(
        '[EpTable] The table has sticky columns, but its header cells do not stick. A custom '
        + 'header has to bind them: `<th v-bind="stickyCell(column)">`, with `stickyCell` from '
        + 'the `thead` and `thead-fixed` slot props.',
      )
    }
    return inRow('tbody')
  }

  /** A sticky column anywhere but its edge has no fixed place in the header copy. */
  const warnIfOutOfOrder = (): void => {
    if (warnedAboutOrder) return

    const { start, end } = groups.value
    const all = columns.value
    const inOrder = all.slice(0, start.length).every(column => column.sticky === 'start')
      && all.slice(all.length - end.length).every(column => column.sticky === 'end')
    if (inOrder) return

    warnedAboutOrder = true
    console.warn(
      "[EpTable] Sticky columns have to sit together at their edge: `sticky: 'start'` columns "
      + "first, `sticky: 'end'` columns last. Out of order, they will not line up with a fixed "
      + 'header.',
    )
  }

  const measure = (): void => {
    const el = container.value
    if (!el) return

    const found = findCells()
    const next = new Map<string, string>()
    for (const edge of ['start', 'end'] as const) {
      let offset = 0
      found[edge].forEach((cell, index) => {
        next.set(`--ep-table-sticky-${edge}-${index}`, `${offset}px`)
        offset += widths.get(cell) ?? 0
      })
      if (offset > 0) next.set(`--ep-table-sticky-${edge}-width`, `${offset}px`)
    }

    for (const name of published) {
      if (!next.has(name)) el.style.removeProperty(name)
    }
    for (const [name, value] of next) el.style.setProperty(name, value)
    published = Array.from(next.keys())
  }

  /**
   * Runs after every render of the table, so it does no measuring unless the
   * cells themselves were replaced. Observing a cell reports its size once
   * straight away, before paint, which is what takes the first measurement.
   */
  const sync = (): void => {
    if (!resizeObserver) return

    const { start, end, actions } = groups.value
    const hasSticky = start.length > 0 || end.length > 0 || actions
    if (!hasSticky && !observed.length) return
    if (hasSticky) warnIfOutOfOrder()

    const found = hasSticky ? findCells() : { start: [], end: [] }
    const cellsNow = [...found.start, ...found.end]
    const sameCells = cellsNow.length === observed.length
      && cellsNow.every((cell, index) => cell === observed[index])
    // A consumer's `style` attribute lands on the container too, and Vue
    // replaces the whole declaration when that is a string that changed.
    const intact = published.every(name => container.value?.style.getPropertyValue(name))
    if (sameCells && intact) return

    resizeObserver.disconnect()
    observed = cellsNow
    for (const cell of cellsNow) resizeObserver.observe(cell, { box: 'border-box' })
    if (!cellsNow.length) measure()
  }

  onMounted(() => {
    resizeObserver = new ResizeObserver(entries => {
      for (const { target, borderBoxSize } of entries) {
        widths.set(target, borderBoxSize[0]?.inlineSize ?? 0)
      }
      measure()
    })
    sync()
  })

  onUpdated(sync)

  onBeforeUnmount(() => {
    resizeObserver?.disconnect()
  })

  return {
    stickyActionsCell: () => cells.value.actions,
    stickyCell: column => cells.value.byKey.get(column.key) ?? notSticky,
  }
}
