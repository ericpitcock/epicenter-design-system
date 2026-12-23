/**
 * Tint controls for Storybook, shared by the Vue and React stories.
 *
 * A tint is two classes from epicenter-styles: `ep-tint--*` picks the style,
 * `ep-tone--*` the color. These helpers put them on a story's components from
 * the Controls panel, so no story has to wire them up itself.
 */

/** Style presets: control label → `ep-tint--*` suffix. */
export const TINT_STYLES = {
  None: null,
  Soft: 'soft',
  Subtle: 'subtle',
  Solid: 'solid',
  Outline: 'outline',
}

/** Color presets: control label → `ep-tone--*` suffix. Primary is the default. */
export const TINT_TONES = {
  Primary: null,
  Neutral: 'neutral',
  Info: 'info',
  Success: 'success',
  Warning: 'warning',
  Danger: 'danger',
  Custom: null,
}

export const DEFAULT_TINT_COLOR = '#ff69b4'

/** Component → the elements in its stories that take the tint. */
const TARGETS = {
  badge: '.ep-badge',
  banner: '.ep-banner',
  // Menu items inside a split button's dropdown keep their own style.
  button: '.ep-button:not(.ep-button--menu-item)',
  // The group tints its selected button, as its variants do.
  'button-group': '.ep-button-group--selected',
  card: '.ep-card',
  notification: '.ep-notification',
  toast: '.ep-toast',
}

const table = { category: 'Tint' }

export const tintArgTypes = {
  tintStyle: {
    name: 'Tint style',
    options: Object.keys(TINT_STYLES),
    control: { type: 'radio' },
    table,
  },
  tintTone: {
    if: { arg: 'tintStyle', neq: 'None' },
    name: 'Tint color',
    options: Object.keys(TINT_TONES),
    control: { type: 'select' },
    table,
  },
  tintColor: {
    if: { arg: 'tintTone', eq: 'Custom' },
    name: '--ep-tone-color',
    control: { type: 'color' },
    table,
  },
}

export const tintArgs = {
  tintStyle: 'None',
  tintTone: 'Primary',
  tintColor: DEFAULT_TINT_COLOR,
}

/**
 * Tints every matching element, now and as the story renders more, and returns
 * a function that undoes it.
 *
 * It watches the document rather than the story root because a toast teleports
 * to <body>, and it watches `class` because a framework that re-renders a
 * component writes the whole attribute and drops classes it does not know.
 *
 * A tint replaces a button's `ep-button-var--*` class rather than joining it:
 * the demo theme styles some variants from outside the cascade layers, which
 * would win over any tint.
 */
export const applyTint = (component, args) => {
  const style = TINT_STYLES[args.tintStyle]
  if (!style) return () => {}

  const tone = TINT_TONES[args.tintTone]
  const classes = [`ep-tint--${style}`, ...(tone ? [`ep-tone--${tone}`] : [])]
  const color = args.tintTone === 'Custom'
    ? args.tintColor || DEFAULT_TINT_COLOR
    : null
  // Each tinted element, with the variant classes it gave up.
  const tinted = new Map()

  const onChange = () => {
    for (const element of document.querySelectorAll(TARGETS[component])) {
      const variants = [...element.classList].filter(name => name.startsWith('ep-button-var--'))
      if (variants.length || !tinted.has(element)) tinted.set(element, variants)
      if (variants.length) element.classList.remove(...variants)
      for (const name of classes) {
        if (!element.classList.contains(name)) element.classList.add(name)
      }
      if (color && element.style.getPropertyValue('--ep-tone-color') !== color) {
        element.style.setProperty('--ep-tone-color', color)
      }
    }
  }

  const observer = new MutationObserver(onChange)
  observer.observe(document.body, {
    attributeFilter: ['class', 'style'],
    childList: true,
    subtree: true,
  })
  onChange()

  return () => {
    observer.disconnect()
    for (const [element, variants] of tinted) {
      // Without the tint class, the framework has rewritten it since.
      if (element.classList.contains(classes[0])) element.classList.add(...variants)
      element.classList.remove(...classes)
      element.style.removeProperty('--ep-tone-color')
    }
  }
}
