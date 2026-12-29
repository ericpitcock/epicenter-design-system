/*
 * Submenu aim: keeps a submenu open while the pointer travels to it.
 *
 * MIRRORED FILE. An identical copy lives at
 *   packages/epicenter-components-react/src/utils/submenu-aim.ts
 * The two packages share no runtime module, so the logic is copied rather than
 * imported. Change both, and keep them identical apart from this path.
 *
 * When the pointer leaves an item, an invisible triangle runs from where it
 * left to the near corners of the item's open submenu. While the pointer keeps
 * moving inside that triangle it is heading for the submenu, so the submenu
 * stays open and the items crossed on the way don't open theirs. Leaving the
 * triangle, or pausing inside it, hands over to the item under the pointer.
 */

/** How long the pointer has to rest inside the triangle to count as a pause. */
const PAUSE_DELAY = 150

/** Movement smaller than this, in px, is a resting hand rather than travel. */
const REST_DISTANCE = 3

/**
 * How far the triangle's tip sits behind the pointer, in px. The first pixels
 * of a diagonal are often straight up or down, which a tip exactly at the
 * pointer would read as leaving.
 */
const TIP_OFFSET = 6

interface Point {
  x: number
  y: number
}

interface SubmenuAimOptions {
  /** Closes the submenu because a sibling's is opening. */
  close: () => void
  getItem: () => HTMLElement | null
  getSubmenu: () => HTMLElement | null
  /** The pointer has left the item for good, and no sibling's submenu is opening. */
  leave: () => void
  open: () => void
}

/** The items of one menu, of which only one shows its submenu on hover. */
interface Group {
  current: SubmenuAimOptions | null
  /** The sibling to open if the pointer turns out not to be heading for the submenu. */
  pending: SubmenuAimOptions | null
  /** Stops following the pointer. Set only while it is inside the triangle. */
  stopTracking: (() => void) | null
}

const groups = new WeakMap<Element, Group>()

const getGroup = (item: HTMLElement | null): Group | null => {
  const menu = item?.closest('.ep-menu') ?? item?.parentElement
  if (!menu) return null

  let group = groups.get(menu)
  if (!group) {
    group = { current: null, pending: null, stopTracking: null }
    groups.set(menu, group)
  }
  return group
}

const isHeadingFor = (submenu: HTMLElement | null, from: Point, to: Point): boolean => {
  const rect = submenu?.getBoundingClientRect()
  if (!rect?.width) return false

  // Already there, even if something else is painted over the submenu's edge
  if (to.x >= rect.left && to.x <= rect.right && to.y >= rect.top && to.y <= rect.bottom) return true

  // The submenu can sit on either side of the item
  const onRight = from.x <= rect.left
  if (!onRight && from.x < rect.right) return false

  const edge = onRight ? rect.left : rect.right
  const tip = from.x + (onRight ? -TIP_OFFSET : TIP_OFFSET)

  // 0 at the tip, 1 at the submenu's edge
  const progress = (to.x - tip) / (edge - tip)
  if (progress < 0 || progress > 1) return false

  const top = from.y + (rect.top - from.y) * progress
  const bottom = from.y + (rect.bottom - from.y) * progress
  return to.y >= top && to.y <= bottom
}

const settle = (group: Group): void => {
  const { current, pending } = group
  group.stopTracking?.()
  group.pending = null

  if (pending) {
    current?.close()
    group.current = pending
    pending.open()
  } else {
    current?.leave()
  }
}

const track = (group: Group, submenu: HTMLElement | null, from: Point, to: Point): void => {
  if (!isHeadingFor(submenu, from, to)) {
    settle(group)
    return
  }

  let rest = to
  let timer = setTimeout(() => settle(group), PAUSE_DELAY)

  const onMousemove = (event: MouseEvent): void => {
    const point = { x: event.clientX, y: event.clientY }
    if (!isHeadingFor(submenu, from, point)) {
      settle(group)
      return
    }
    if (Math.hypot(point.x - rest.x, point.y - rest.y) < REST_DISTANCE) return

    rest = point
    clearTimeout(timer)
    timer = setTimeout(() => settle(group), PAUSE_DELAY)
  }

  document.addEventListener('mousemove', onMousemove)
  group.stopTracking = () => {
    clearTimeout(timer)
    document.removeEventListener('mousemove', onMousemove)
    group.stopTracking = null
  }
}

/** One item's pointer handling. Call each method from the matching event. */
export const createSubmenuAim = (options: SubmenuAimOptions) => {
  let group: Group | null = null
  /** Where the pointer last was on the item itself, or null if it was in the submenu. */
  let lastPoint: Point | null = null

  return {
    onMouseover: (): void => {
      group = getGroup(options.getItem())
      if (!group) return

      if (group.stopTracking && group.current !== options) {
        group.pending = options
        return
      }

      group.stopTracking?.()
      group.pending = null
      if (group.current !== options) group.current?.close()
      group.current = options
      options.open()
    },

    onMousemove: (event: { clientX: number, clientY: number, target: EventTarget | null }): void => {
      lastPoint = options.getSubmenu()?.contains(event.target as Node)
        ? null
        : { x: event.clientX, y: event.clientY }
    },

    onMouseleave: (event: { clientX: number, clientY: number }): void => {
      if (!group) return

      if (group.current !== options) {
        if (group.pending === options) group.pending = null
        return
      }

      if (lastPoint) {
        track(group, options.getSubmenu(), lastPoint, { x: event.clientX, y: event.clientY })
      } else {
        settle(group)
      }
    },

    /** Call when the item unmounts. */
    destroy: (): void => {
      if (!group) return

      if (group.pending === options) group.pending = null
      if (group.current === options) {
        group.stopTracking?.()
        group.current = null
      }
    }
  }
}
