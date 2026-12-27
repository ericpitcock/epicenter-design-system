/** Shared by the Surfaces stories in both Storybooks. */

const STYLE_ID = 'epicenter-surfaces'

/** Which colors the stories are shown in. */
export const SURFACE_OPTIONS = ['Three values', 'Current defaults']

/**
 * Puts a stylesheet on the page for as long as a story is showing. Call it with
 * nothing to take the stylesheet out.
 */
export const setSurfacesCss = css => {
  document.getElementById(STYLE_ID)?.remove()
  if (!css) return

  const style = document.createElement('style')
  style.id = STYLE_ID
  style.textContent = css
  document.head.append(style)
}

/**
 * Runs `write` now and whenever the page's colors change. Returns a cleanup
 * function.
 */
export const watchColors = write => {
  // Theme, brand, and the Surfaces control all change <html> or <head>. Colors may be mid
  // transition right after, so it is read again once they have settled.
  let timers = []
  const update = () => {
    timers.forEach(clearTimeout)
    timers = [setTimeout(write), setTimeout(write, 500)]
  }

  const observer = new MutationObserver(update)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style'] })
  observer.observe(document.head, { childList: true })
  update()

  return () => {
    observer.disconnect()
    timers.forEach(clearTimeout)
  }
}
