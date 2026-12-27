/**
 * The layering theme in Storybook, shared by the Vue and React previews.
 *
 * A consumer imports layers.css and it applies to the whole app. Storybook needs
 * to turn it on and off, so the previews import it as text and it goes in and
 * out of the page in a <style> element. The Layering toolbar item switches it on
 * for every story; a story with `parameters: { layering: true }` always has it.
 */

const STYLE_ID = 'epicenter-layering'

export const LAYERING_TOOLBAR = {
  name: 'Layering',
  description: 'The optional layers.css theme',
  defaultValue: 'Layering off',
  toolbar: {
    icon: 'stacked',
    items: ['Layering off', 'Layering on'],
    showName: true,
    dynamicTitle: true,
  },
}

export const applyLayering = (css, context) => {
  // The story puts in its own stylesheet.
  if (context.parameters.layering === 'story') return
  const on = context.parameters.layering === true || context.globals.layering === 'Layering on'
  setLayeringCss(on ? css : null)
}

/** Swaps the stylesheet on the page for this one, or takes it out. */
export const setLayeringCss = css => {
  const existing = document.getElementById(STYLE_ID)

  if (!css) {
    existing?.remove()
    return
  }
  if (existing?.textContent === css) return

  const style = existing ?? document.createElement('style')
  style.id = STYLE_ID
  style.textContent = css
  if (!existing) document.head.append(style)
}

/** Lightness of a painted color, or null when it isn't one the theme derives. */
const lightnessOf = element => {
  const match = getComputedStyle(element).backgroundColor.match(/^oklch\(([\d.]+)/)
  return match ? Number(match[1]) : null
}

const format = value => (value === null ? '–' : value.toFixed(3))

/**
 * Writes what the browser actually painted into every [data-layer-label]: the
 * lightness of the [data-layer] around it, and of the input on that layer.
 * Returns a cleanup function.
 */
export const labelLayers = root => {
  const write = () => {
    for (const label of root.querySelectorAll('[data-layer-label]')) {
      const layer = label.closest('[data-layer], .ep-menu')
      const input = label.parentElement.querySelector('.ep-input')
      if (!layer || !input) continue
      const text = `Container ${format(lightnessOf(layer))}, input ${format(lightnessOf(input))}`
      if (label.textContent !== text) label.textContent = text
    }
  }

  return watchColors(root, write)
}

/**
 * Runs `write` now and whenever the page's colors change. Pass a root to also
 * follow classes and styles inside it. Returns a cleanup function.
 */
export const watchColors = (root, write) => {
  // Theme, brand, and layering all change <html> or <head>. Colors may be mid
  // transition right after, so it is read again once they have settled.
  let timers = []
  const update = () => {
    timers.forEach(clearTimeout)
    timers = [setTimeout(write), setTimeout(write, 500)]
  }

  const observer = new MutationObserver(update)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style'] })
  observer.observe(document.head, { childList: true })
  if (root) observer.observe(root, { attributes: true, attributeFilter: ['class', 'style'], subtree: true })
  update()

  return () => {
    observer.disconnect()
    timers.forEach(clearTimeout)
  }
}

export const LAYERING_DESCRIPTION =
  'The optional layers.css theme. Every control here is the same component with ' +
  'no color set on it: it reads the container it sits on and stands off it. The ' +
  'numbers are the OKLCH lightness the browser painted. In light mode no ' +
  'container reaches 1, which is white, so a control always has room above it.'
