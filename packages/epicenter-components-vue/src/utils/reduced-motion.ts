const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

// Seconds into the animation to hold at. Every EpLoader* has all of its parts
// showing here; at 0 some, like Pulse, have barely started.
const STILL_FRAME = 1.05

/**
 * Holds the SVGs in a container on one frame while the user prefers reduced
 * motion, and plays them otherwise. The stylesheet's reduced-motion rule only
 * reaches CSS animations; <animate> elements have to be paused from script.
 */
export const syncSvgMotion = (container: Element | null) => {
  const reduced = window.matchMedia(REDUCED_MOTION).matches

  container?.querySelectorAll('svg').forEach(svg => {
    if (reduced) {
      svg.pauseAnimations()
      svg.setCurrentTime(STILL_FRAME)
    } else if (svg.animationsPaused()) {
      svg.unpauseAnimations()
    }
  })
}

/** Calls back when the preference changes. Returns the unsubscribe function. */
export const onReducedMotionChange = (callback: () => void) => {
  const query = window.matchMedia(REDUCED_MOTION)
  query.addEventListener('change', callback)
  return () => query.removeEventListener('change', callback)
}
