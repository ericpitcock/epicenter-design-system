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
  type CSSProperties,
  type RefObject,
  createContext,
  useLayoutEffect,
  useRef,
} from 'react'

import type { Column } from './EpTable'

type Edge = 'start' | 'end'

/** What a sticky column's `<th>` or `<td>` spreads. Empty for any other column. */
export interface StickyCellBindings {
  className?: string
  style?: CSSProperties
}

export interface StickyColumns {
  /** Props for the actions menu's cell */
  stickyActionsCell: () => StickyCellBindings
  /** Props for a column's cell */
  stickyCell: (column: Column) => StickyCellBindings
}

interface UseStickyColumnsOptions {
  /** The visible columns, in order */
  columns: Column[]
  containerRef: RefObject<HTMLElement | null>
  showActionsMenu: boolean
  stickyActionsMenu: boolean
  tableRef: RefObject<HTMLTableElement | null>
}

const notSticky: StickyCellBindings = {}

/** The default covers a header rendered outside an EpTable. */
export const StickyColumnsContext = createContext<StickyColumns>({
  stickyActionsCell: () => notSticky,
  stickyCell: () => notSticky,
})

const bindings = (edge: Edge, index: number, count: number): StickyCellBindings => ({
  className: [
    'ep-table__sticky-cell',
    `ep-table__sticky-cell--${edge}`,
    // Only the innermost column of a group borders on what scrolls.
    index === count - 1 && `ep-table__sticky-cell--${edge}-edge`,
  ].filter(Boolean).join(' '),
  style: {
    '--ep-table-sticky-column-offset': `var(--ep-table-sticky-${edge}-${index}, 0px)`,
  } as CSSProperties,
})

export const useStickyColumns = ({
  columns,
  containerRef,
  showActionsMenu,
  stickyActionsMenu,
  tableRef,
}: UseStickyColumnsOptions): StickyColumns => {
  // Each ordered from its edge inward.
  const start = columns.filter(column => column.sticky === 'start')
  const end = columns.filter(column => column.sticky === 'end').reverse()
  // The menu renders after every column, so it has to stick for an `end` column
  // to have anything to rest against.
  const actions = showActionsMenu && (stickyActionsMenu || end.length > 0)
  const lead = actions ? 1 : 0
  const counts = { start: start.length, end: end.length + lead }

  const byKey = new Map<string, StickyCellBindings>()
  start.forEach((column, index) => {
    byKey.set(column.key, bindings('start', index, counts.start))
  })
  end.forEach((column, index) => {
    byKey.set(column.key, bindings('end', index + lead, counts.end))
  })
  const actionsBindings = actions ? bindings('end', 0, counts.end) : notSticky

  const observerRef = useRef<ResizeObserver | null>(null)
  const observedRef = useRef<Record<Edge, HTMLElement[]>>({ start: [], end: [] })
  const publishedRef = useRef<string[]>([])
  const warnedRef = useRef({ header: false, order: false })

  /**
   * Each edge's cells in one row, ordered from the edge inward. The header's if
   * it has them, since it is there when the table has no rows; the first body
   * row's otherwise.
   */
  const findCells = (): Record<Edge, HTMLElement[]> => {
    const table = tableRef.current
    const inRow = (section: string): Record<Edge, HTMLElement[]> => {
      const query = (edge: Edge): HTMLElement[] => Array.from(
        table?.querySelectorAll<HTMLElement>(
          `:scope > ${section} > tr:first-child > .ep-table__sticky-cell--${edge}`,
        ) ?? [],
      )
      return { start: query('start'), end: query('end').reverse() }
    }

    const head = inRow('thead')
    if (head.start.length === counts.start && head.end.length === counts.end) return head

    if (!warnedRef.current.header && table?.querySelector(':scope > thead')) {
      warnedRef.current.header = true
      console.warn(
        '[EpTable] The table has sticky columns, but its header cells do not stick. A custom '
        + 'header has to spread them: `<th {...stickyCell(column)}>`, with `stickyCell` from the '
        + '`renderHeader` and `renderFixedHeader` props.',
      )
    }
    return inRow('tbody')
  }

  /** A sticky column anywhere but its edge has no fixed place in the header copy. */
  const warnIfOutOfOrder = () => {
    if (warnedRef.current.order) return

    const inOrder = columns.slice(0, start.length).every(column => column.sticky === 'start')
      && columns.slice(columns.length - end.length).every(column => column.sticky === 'end')
    if (inOrder) return

    warnedRef.current.order = true
    console.warn(
      "[EpTable] Sticky columns have to sit together at their edge: `sticky: 'start'` columns "
      + "first, `sticky: 'end'` columns last. Out of order, they will not line up with a fixed "
      + 'header.',
    )
  }

  // Layout effects throughout: observing a cell reports its size once straight
  // away, before paint, but only if it is observed before that paint.
  useLayoutEffect(() => {
    // As the observer reports them: laid out, before any transform. A rect would
    // be scaled along with a dialog that is still animating open, and nothing
    // reports the end of that.
    const widths = new WeakMap<Element, number>()

    // Reads only refs, so the one from the first render never goes stale.
    const measure = () => {
      const container = containerRef.current
      if (!container) return

      const next = new Map<string, string>()
      for (const edge of ['start', 'end'] as const) {
        let offset = 0
        observedRef.current[edge].forEach((cell, index) => {
          next.set(`--ep-table-sticky-${edge}-${index}`, `${offset}px`)
          offset += widths.get(cell) ?? 0
        })
        if (offset > 0) next.set(`--ep-table-sticky-${edge}-width`, `${offset}px`)
      }

      for (const name of publishedRef.current) {
        if (!next.has(name)) container.style.removeProperty(name)
      }
      next.forEach((value, name) => container.style.setProperty(name, value))
      publishedRef.current = Array.from(next.keys())
    }

    const observer = new ResizeObserver(entries => {
      for (const { target, borderBoxSize } of entries) {
        widths.set(target, borderBoxSize[0]?.inlineSize ?? 0)
      }
      measure()
    })
    observerRef.current = observer

    return () => {
      observer.disconnect()
      observerRef.current = null
      observedRef.current = { start: [], end: [] }
    }
  }, [containerRef])

  // After every render, since any of them can replace the header's cells. It
  // measures nothing unless one did.
  useLayoutEffect(() => {
    const observer = observerRef.current
    if (!observer) return

    const hasSticky = counts.start > 0 || counts.end > 0
    if (hasSticky) warnIfOutOfOrder()

    const found = hasSticky ? findCells() : { start: [], end: [] }
    const same = (edge: Edge) => {
      const before = observedRef.current[edge]
      return found[edge].length === before.length
        && found[edge].every((cell, index) => cell === before[index])
    }
    if (same('start') && same('end')) return

    observer.disconnect()
    observedRef.current = found
    const cells = [...found.start, ...found.end]
    for (const cell of cells) observer.observe(cell, { box: 'border-box' })

    if (cells.length) return
    for (const name of publishedRef.current) containerRef.current?.style.removeProperty(name)
    publishedRef.current = []
  })

  return {
    stickyActionsCell: () => actionsBindings,
    stickyCell: column => byKey.get(column.key) ?? notSticky,
  }
}
