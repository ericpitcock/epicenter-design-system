/**
 * Pins a duplicate of a table's header once the real one scrolls out of view,
 * and keeps it locked to the body's horizontal scroll position. The React
 * counterpart of the Vue package's `useFixedHeader`.
 *
 * The rule it is built on: **nothing that runs on scroll may read layout or set
 * state.** Horizontal tracking is a CSS scroll-driven animation declared in
 * `_table.scss`, whose timeline is the container's own scroll; this only
 * supplies the distance, on layout change. Column widths come from a
 * ResizeObserver on the real header's cells, and whether the copy shows at all
 * from an IntersectionObserver on a marker at the header's top edge. Browsers
 * without scroll timelines get one `transform` write per frame instead.
 *
 * The table's own container has to be the element that scrolls sideways, since
 * that is what the timeline binds to. See `warnIfContainerIsNotTheScroller`.
 */
import {
  type CSSProperties,
  type RefCallback,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'

/**
 * Whether the stylesheet's scroll-driven animation will run. Matches the
 * `@supports (animation-timeline: --x)` guard in `_table.scss`, so the two can
 * never disagree about which mechanism owns the copy's transform.
 */
const supportsScrollTimeline = (): boolean =>
  typeof CSS !== 'undefined' && CSS.supports('animation-timeline', '--x')

export interface UseFixedHeaderOptions {
  /** Where the pinned header sits, in px from the top of the viewport */
  fixedTop?: number
  /**
   * The vertical scroller the table lives in, `window` by default. Hold an
   * element in state rather than a ref, so the hook hears about it once it
   * mounts.
   */
  scrollElement?: HTMLElement | Window | null
}

export interface UseFixedHeaderReturn {
  /** Measured widths for each header cell, for the copy's head to apply */
  cellWidths: CSSProperties[]
  /** Whether the copy of the header is currently pinned */
  fixedHeader: boolean
  /**
   * Re-measure widths and geometry. The observers cover resizes, column changes
   * and font loads on their own; this is only for a layout change they cannot
   * see, such as the table moving because something beside it collapsed.
   */
  measure: () => void
  /** Pass to EpTable as its `ref` */
  tableRef: RefCallback<HTMLDivElement>
}

const headerCells = (container: HTMLElement): HTMLElement[] => Array.from(
  container.querySelectorAll<HTMLElement>(':scope > .ep-table > thead > tr > th'),
)

/**
 * The pinned header only tracks the body if the container is the thing that
 * scrolls sideways. A container with no bounded inline size grows to fit the
 * table instead, and some ancestor scrolls in its place, at which point the
 * header sits still. It fails silently, so say so.
 */
const warnIfContainerIsNotTheScroller = (
  container: HTMLElement,
  scrollElement: HTMLElement | Window | null | undefined,
): boolean => {
  // Compared against the page's scrollport rather than the container's parent:
  // when the chain is blown out, the parent is blown out with it.
  const viewportWidth = scrollElement instanceof HTMLElement
    ? scrollElement.clientWidth
    : document.documentElement.clientWidth
  const grewInsteadOfScrolling = container.scrollWidth <= container.clientWidth
    && container.getBoundingClientRect().width > viewportWidth + 1
  if (!grewInsteadOfScrolling) return false

  console.warn(
    '[useFixedHeader] .ep-table-container is wider than the viewport instead of scrolling, '
    + 'so the pinned header has no scroll to follow. It needs a definite inline size: a '
    + 'percentage width only resolves if every ancestor does too, and one shrink-to-fit '
    + 'ancestor — a flex item with the default `min-width: auto`, a column flex container '
    + 'with `align-items` other than `stretch`, an inline-block, a grid item — is enough to '
    + 'size the chain by the table instead.',
  )
  return true
}

export const useFixedHeader = (options: UseFixedHeaderOptions = {}): UseFixedHeaderReturn => {
  const { fixedTop = 0, scrollElement } = options

  // State rather than a ref, so a table that mounts later, or remounts, is
  // picked up by the effects below.
  const [container, tableRef] = useState<HTMLDivElement | null>(null)
  const [fixedHeader, setFixedHeader] = useState(false)
  const [cellWidths, setCellWidths] = useState<{ width: string }[]>([])

  const measureRef = useRef<() => void>(() => {})
  const observedRef = useRef<HTMLElement[]>([])
  const warnedRef = useRef(false)

  useLayoutEffect(() => {
    const viewport = container?.querySelector<HTMLElement>(':scope > .ep-table-fixed-viewport')
    const copy = viewport?.querySelector<HTMLElement>(':scope > .ep-table--fixed-header')
    const bodyTable = container?.querySelector<HTMLElement>(':scope > .ep-table')
    const sentinel = container?.querySelector<HTMLElement>(':scope > .ep-table__pin-sentinel')
    if (!container || !viewport || !copy || !bodyTable || !sentinel) return

    const usingScrollTimeline = supportsScrollTimeline()
    let trackedDistance = Number.NaN
    let frame = 0

    /**
     * The fallback's one write: the copy's offset, and the opposite offset its
     * sticky cells take to hold still against it.
     */
    const translateCopy = () => {
      const distance = container.scrollWidth - container.clientWidth
      const scrollLeft = Math.min(container.scrollLeft, distance)
      copy.style.transform = `translate3d(${-scrollLeft}px, 0, 0)`
      copy.style.setProperty('--ep-table-fixed-start-translate-x', `${scrollLeft}px`)
      copy.style.setProperty('--ep-table-fixed-end-translate-x', `${scrollLeft - distance}px`)
    }

    const onContainerScroll = () => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        translateCopy()
      })
    }

    /**
     * Publish how far the copy has to travel. One pixel LONGER than the scroll
     * distance, matching `animation-range-end: calc(100% + 1px)` in
     * `_table.scss`: the two cancel, and the animation can never sit at
     * progress 1, where Chrome will not start it on the compositor. A table
     * that does not overflow gets no slack.
     */
    const track = () => {
      const distance = container.scrollWidth - container.clientWidth
      if (distance === trackedDistance) return
      trackedDistance = distance

      copy.style.setProperty('--ep-table-fixed-offset', distance > 0 ? `${-(distance + 1)}px` : '0px')
      if (!usingScrollTimeline) translateCopy()
    }

    const measure = () => {
      // The clipping box sits exactly over the container's SCROLLPORT, its
      // padding box less any classic scrollbar. Fractional rects, not integer
      // clientWidth, so a 2387.97px table does not become 2388.
      const rect = container.getBoundingClientRect()
      const style = getComputedStyle(container)
      const borderLeft = Number.parseFloat(style.borderLeftWidth) || 0
      const borderRight = Number.parseFloat(style.borderRightWidth) || 0
      const scrollbar = container.offsetWidth - container.clientWidth - borderLeft - borderRight
      viewport.style.top = `${fixedTop}px`
      viewport.style.left = `${rect.left + borderLeft}px`
      viewport.style.width = `${rect.width - borderLeft - borderRight - scrollbar}px`
      copy.style.width = `${bodyTable.getBoundingClientRect().width}px`

      const cells = headerCells(container)
      const next = cells.map(cell => ({ width: `${cell.getBoundingClientRect().width}px` }))
      // The same array when nothing changed, so a no-op measure re-renders
      // nothing.
      setCellWidths(current => (
        current.length === next.length
        && current.every(({ width }, index) => width === next[index]?.width)
          ? current
          : next
      ))

      const observed = observedRef.current
      if (cells.length !== observed.length || cells.some((cell, index) => cell !== observed[index])) {
        for (const cell of observed) resizeObserver.unobserve(cell)
        for (const cell of cells) resizeObserver.observe(cell)
        observedRef.current = cells
      }

      if (!warnedRef.current) {
        warnedRef.current = warnIfContainerIsNotTheScroller(container, scrollElement)
      }
      track()
    }
    measureRef.current = measure

    // Nothing here observes the elements measure() writes to, so a measure
    // cannot retrigger the observer that called it.
    const resizeObserver = new ResizeObserver(measure)
    resizeObserver.observe(container)
    resizeObserver.observe(bodyTable)

    // Pinned is "the marker has scrolled above the line". The marker rather than
    // the header, which only reports leaving a full header-height too late; and
    // an implicit root rather than a widened one, because an observer sees only
    // the target's visible rect, and once that is clipped away "above the line"
    // and "below the fold" look the same.
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      if (!entry) return
      setFixedHeader(!entry.isIntersecting && entry.boundingClientRect.top < fixedTop)
    }, {
      root: scrollElement instanceof HTMLElement ? scrollElement : null,
      rootMargin: `${-fixedTop}px 0px 0px 0px`,
      threshold: 0,
    })
    intersectionObserver.observe(sentinel)

    if (!usingScrollTimeline) {
      container.addEventListener('scroll', onContainerScroll, { passive: true })
    }
    // The clipping box's `left` follows the container's position in the
    // viewport, which a ResizeObserver cannot see change on its own.
    window.addEventListener('resize', measure)

    measure()

    return () => {
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      if (frame) cancelAnimationFrame(frame)
      container.removeEventListener('scroll', onContainerScroll)
      window.removeEventListener('resize', measure)
      observedRef.current = []
      measureRef.current = () => {}
    }
  }, [container, fixedTop, scrollElement])

  // Columns can change without the table changing size, which the
  // ResizeObserver would miss. Measures only if a header cell was replaced.
  useLayoutEffect(() => {
    if (!container) return
    const cells = headerCells(container)
    const observed = observedRef.current
    if (cells.length === observed.length && cells.every((cell, index) => cell === observed[index])) return
    measureRef.current()
  })

  const measure = useCallback(() => measureRef.current(), [])

  return { cellWidths, fixedHeader, measure, tableRef }
}
