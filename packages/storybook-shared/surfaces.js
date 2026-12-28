/** Shared by the Surfaces stories in both Storybooks. */

/**
 * Runs `write` now and whenever the page's colors change. Returns a cleanup
 * function.
 */
export const watchColors = write => {
  // Theme and brand both change <html>. Colors may be mid transition right
  // after, so they are read again once they have settled.
  let timers = []
  const update = () => {
    timers.forEach(clearTimeout)
    timers = [setTimeout(write), setTimeout(write, 500)]
  }

  const observer = new MutationObserver(update)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style'] })
  update()

  return () => {
    observer.disconnect()
    timers.forEach(clearTimeout)
  }
}
