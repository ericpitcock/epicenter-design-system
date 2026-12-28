/** Shared by the Surfaces stories in both Storybooks. */

/** Which colors the stories are shown in. */
export const SURFACE_OPTIONS = ['Levels', 'Current defaults']

/**
 * Puts a stylesheet on the page and returns a function that takes it out. Each
 * call has a <style> of its own: when Vue reloads a story, the new copy is set up
 * before the old one is cleaned up, and must not lose its colors to it.
 */
export const addSurfacesCss = css => {
  if (!css) return () => {}

  const style = document.createElement('style')
  style.dataset.surfaces = ''
  style.textContent = css
  document.head.append(style)
  return () => style.remove()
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
