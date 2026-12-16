import { type RefObject, useEffect, useLayoutEffect, useState } from 'react'

import { observeOverflow } from '../utils/overflow'

// useLayoutEffect warns during React 18 server rendering, and there is nothing
// to measure there.
const useIsomorphicLayoutEffect = typeof window === 'undefined'
  ? useEffect
  : useLayoutEffect

/**
 * Tracks whether an element's single-line content is cut off.
 *
 * The element needs `overflow: hidden` and `white-space: nowrap`. Updates when
 * the element resizes, its text changes, or fonts finish loading. The element
 * must be rendered when the component mounts.
 *
 * @param ref Ref to the element
 */
export const useOverflow = <T extends HTMLElement>(
  ref: RefObject<T | null>,
): boolean => {
  const [overflowing, setOverflowing] = useState(false)

  // Layout effect, so the first measurement lands before paint
  useIsomorphicLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    return observeOverflow(el, setOverflowing)
  }, [ref])

  return overflowing
}
