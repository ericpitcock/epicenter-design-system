import { useEffect, useLayoutEffect, useRef } from 'react'

// useLayoutEffect warns during React 18 server rendering; the ref only matters
// once there is a DOM to listen to, so useEffect is fine there.
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/**
 * A ref that always holds the latest `value`.
 *
 * For callback props read inside listeners, observers and timers that are set
 * up once: the effect does not have to re-subscribe when a parent passes a new
 * inline function, and the listener never calls a stale one.
 */
export const useLatest = <T>(value: T) => {
  const ref = useRef(value)

  useIsomorphicLayoutEffect(() => {
    ref.current = value
  })

  return ref
}
