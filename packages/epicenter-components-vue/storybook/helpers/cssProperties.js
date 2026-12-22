import { defineComponent, h, onScopeDispose, watchEffect } from 'vue'

import customProperties from '../../../epicenter-styles/dist/custom-properties.json'

/**
 * Storybook controls for a component's CSS custom properties.
 *
 * The property list is read from dist/custom-properties.json, which the styles
 * build emits, so these controls cannot drift out of step with the stylesheet —
 * add a property to a component's SCSS and it shows up here on the next build.
 *
 * Usage in a story:
 *
 *   import { cssPropArgTypes, withCssProps } from '@sb/helpers/cssProperties.js'
 *
 *   export default {
 *     decorators: [withCssProps('badge'), centeredSurface],
 *     argTypes: { ...yourArgTypes, ...cssPropArgTypes('badge') }
 *   }
 */

const blocks = Object.fromEntries(
  customProperties.components.map(component => [component.block, component])
)

// Property tokens that are not worth a control: structural mechanics a designer
// would not reach for, and which mostly break the layout when changed.
const SKIPPED = new Set([
  'display', 'position', 'flex', 'flex-direction', 'align-items',
  'justify-content', 'overflow', 'z-index', 'vertical-align',
  'top', 'right', 'bottom', 'left', 'inset',
  'translate', 'translate-x', 'translate-y', 'transform-origin',
  'object-fit', 'object-position', 'aspect-ratio', 'corner-shape', 'white-space'
])

const KEYWORD_OPTIONS = {
  'border-style': ['solid', 'dashed', 'dotted', 'double', 'none'],
  'outline-style': ['solid', 'dashed', 'dotted', 'none'],
  'text-align': ['left', 'center', 'right'],
  'text-transform': ['none', 'uppercase', 'lowercase', 'capitalize'],
  'cursor': ['auto', 'default', 'pointer', 'text', 'not-allowed'],
  'resize': ['none', 'both', 'horizontal', 'vertical']
}

// Slider bounds per property token, as [min, max, step] in rem (1rem = 10px).
const LENGTH_RANGES = {
  'border-radius': [0, 3, 0.1],
  'border-width': [0, 1, 0.1],
  'outline-width': [0, 1, 0.1],
  'outline-offset': [-1, 1, 0.1],
  'stroke-width': [0, 1, 0.1],
  'text-underline-offset': [0, 1, 0.1],
  'font-size': [0.8, 4, 0.1],
  'line-height': [0.8, 6, 0.1],
  'letter-spacing': [-0.1, 0.5, 0.01],
  'offset': [-4, 4, 0.1],
  'offset-x': [-4, 4, 0.1],
  'offset-y': [-4, 4, 0.1],
  ...Object.fromEntries(
    ['margin', 'margin-block', 'margin-block-start', 'margin-block-end',
      'margin-inline', 'margin-inline-start', 'margin-inline-end']
      .map(token => [token, [-4, 8, 0.1]])
  ),
  ...Object.fromEntries(
    ['gap', 'row-gap', 'column-gap', 'padding', 'padding-block',
      'padding-block-start', 'padding-block-end', 'padding-inline',
      'padding-inline-start', 'padding-inline-end',
      'scroll-padding-block-start', 'scroll-padding-block-end']
      .map(token => [token, [0, 8, 0.1]])
  ),
  ...Object.fromEntries(
    ['size', 'width', 'height', 'min-width', 'min-height']
      .map(token => [token, [0, 10, 0.1]])
  ),
  'max-width': [0, 120, 1],
  'max-height': [0, 120, 1]
}

// Bounds for a length whose default is in some other unit.
const UNIT_RANGES = {
  'em': [0, 3, 0.05],
  'px': [0, 20, 0.5],
  '%': [0, 100, 1],
  'ch': [0, 120, 1],
  'vw': [0, 100, 1],
  'vh': [0, 100, 1],
  'dvh': [0, 100, 1]
}

const UNITLESS_RANGES = {
  'opacity': [0, 1, 0.05],
  'scale': [0, 2, 0.05],
  'line-height': [0.8, 3, 0.05],
  'stroke-width': [0, 10, 0.5]
}

const TIME_RANGES = { ms: [0, 2000, 50], s: [0, 5, 0.1] }

const tokenDefaults = Object.fromEntries(
  [
    ...customProperties.globals,
    ...customProperties.components.flatMap(component => component.properties)
  ].map(property => [property.name, property.default])
)

/** Follows a default that is only a token reference to the value behind it. */
const resolveDefault = value => {
  const seen = new Set()
  let resolved = String(value).trim()
  let reference
  while ((reference = /^var\((--[\w-]+)\)$/.exec(resolved)?.[1])) {
    if (seen.has(reference) || !(reference in tokenDefaults)) break
    seen.add(reference)
    resolved = String(tokenDefaults[reference]).trim()
  }
  return resolved
}

/** Whether a value has several parts, like the `0.4rem 0.8rem` of a padding. */
const isMultiValue = value => {
  let depth = 0
  for (const character of value) {
    if (character === '(') depth++
    else if (character === ')') depth--
    else if (depth === 0 && /\s/.test(character)) return true
  }
  return false
}

const toRange = ([min, max, step], unit) => ({ min, max, step, unit })

/**
 * Slider bounds and unit for a numeric property, or null when one number
 * cannot express it. The unit is the default's own, so a percentage stays a
 * percentage; keywords and calc() defaults fall back to rem.
 */
const rangeFor = ({ property, default: defaultValue }) => {
  const value = resolveDefault(defaultValue)
  if (isMultiValue(value)) return null

  const [, amount, unit] = /^(-?[\d.]+)([a-z%]*)$/.exec(value) ?? []

  if (property === 'duration' || property === 'delay') {
    return TIME_RANGES[unit] ? toRange(TIME_RANGES[unit], unit) : null
  }
  if (property === 'angle') return toRange([0, 360, 1], 'deg')
  if (UNITLESS_RANGES[property] && !unit) {
    return toRange(UNITLESS_RANGES[property], '')
  }
  if (!LENGTH_RANGES[property]) return null
  if (property === 'letter-spacing' && unit === 'em') {
    return toRange(LENGTH_RANGES[property], unit)
  }
  if (UNIT_RANGES[unit]) return toRange(UNIT_RANGES[unit], unit)

  // `auto`, `none`, or 0 says nothing about scale: the box could be a whole panel.
  if (/(^|-)(width|height)$/.test(property) && LENGTH_RANGES[property][1] === 10
    && !Number(amount)) {
    return toRange([0, 60, 0.5], 'rem')
  }

  // Leave headroom above a large default. Radii are exempt: the "full" token is
  // 999rem, which would make the slider useless.
  const [min, max, step] = LENGTH_RANGES[property]
  const headroom = property === 'border-radius' ? 0 : Math.ceil(amount * 2) || 0
  return toRange([min, Math.max(max, headroom), step], 'rem')
}

/** The control a property's type calls for. */
const controlFor = (property, range) => {
  if (property.property.endsWith('-color')) return { type: 'color' }
  if (KEYWORD_OPTIONS[property.property]) return { type: 'select' }
  if (range) {
    const { min, max, step } = range
    return { type: 'range', min, max, step }
  }
  return { type: 'text' }
}

/** A slider's number with its unit; anything else is already CSS. */
const cssValue = (property, value) =>
  typeof value === 'number' ? `${value}${rangeFor(property)?.unit ?? ''}` : value

/**
 * A stable, URL-safe arg key for a property: the part after `--ep-<block>-`,
 * camel-cased. `--ep-button-hover-bg-color` on block `button` → `hoverBgColor`.
 */
export const argKeyFor = (block, name) =>
  name
    .slice(`--ep-${block}-`.length)
    .replace(/-([a-z0-9])/g, (_, character) => character.toUpperCase())

const categoryFor = (property, hasStates) => {
  if (!property.state) return hasStates ? 'Base Styles' : 'Styles'
  const label = property.state
    .split('-')
    .map(word => word[0].toUpperCase() + word.slice(1))
    .join(' ')
  return `${label} Styles`
}

/** Properties of a block that are worth exposing as controls. */
const controllable = (block, { only, except = [] } = {}) => {
  const entry = blocks[block]
  if (!entry) {
    console.warn(`[cssProperties] no block "${block}" in custom-properties.json`)
    return []
  }
  return entry.properties.filter(property => {
    if (except.includes(property.name)) return false
    if (only) return only.includes(property.name)
    return !SKIPPED.has(property.property)
  })
}

/**
 * argTypes for every custom property a component exposes.
 *
 * @param {string} block            the component's block, e.g. 'badge'
 * @param {object} [options]
 * @param {string[]} [options.only]   expose only these property names
 * @param {string[]} [options.except] exclude these property names
 * @param {object} [options.if]       Storybook `if` condition, applied to every
 *                                    control — used by EpButton to reveal them
 *                                    only when the Custom style is selected
 */
export const cssPropArgTypes = (block, options = {}) => {
  const properties = controllable(block, options)
  const hasStates = properties.some(property => property.state)

  return Object.fromEntries(
    properties.map(property => {
      const range = rangeFor(property)

      return [
        argKeyFor(block, property.name),
        {
          ...(options.if ? { if: options.if } : {}),
          name: range?.unit ? `${property.name} (${range.unit})` : property.name,
          control: controlFor(property, range),
          // Storybook reads a select's options from the argType, not the control.
          ...(KEYWORD_OPTIONS[property.property]
            ? { options: KEYWORD_OPTIONS[property.property] }
            : {}),
          table: {
            category: categoryFor(property, hasStates),
            defaultValue: { summary: property.default }
          }
        }
      ]
    })
  )
}

/**
 * Whether an `if` gate — the same shape Storybook uses to show/hide a control —
 * currently holds. Without this the properties would keep applying after the
 * user switched away from the variant that revealed them.
 */
const gateOpen = (condition, args) => {
  if (!condition) return true
  const value = args[condition.arg]
  if ('eq' in condition) return value === condition.eq
  if ('neq' in condition) return value !== condition.neq
  return Boolean(value)
}

/** The CSS text for whichever properties the user has actually set. */
const ruleFor = (block, args, options) => {
  const entry = blocks[block]
  if (!entry) return ''
  if (!gateOpen(options.if, args)) return ''

  const declarations = controllable(block, options)
    .map(property => [property, args[argKeyFor(block, property.name)]])
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([property, value]) => `  ${property.name}: ${cssValue(property, value)};`)

  return declarations.length
    ? `${entry.class} {\n${declarations.join('\n')}\n}`
    : ''
}

let styleSeq = 0

/**
 * Applies the controls as a real stylesheet rule targeting the component's root
 * class, rather than an inline style on one element.
 *
 * Two reasons. It is what a consumer actually writes — and because every
 * component declares its defaults on its own root class, a value inherited from
 * an ancestor would lose to them, so a wrapper's inline style would do nothing.
 * It also reaches every instance in a story that renders several.
 */
export const withCssProps = (block, options = {}) => (story, context) =>
  defineComponent({
    setup() {
      const id = `ep-css-props-${styleSeq++}`
      const element = document.createElement('style')
      element.id = id
      document.head.appendChild(element)

      watchEffect(() => {
        element.textContent = ruleFor(block, context.args, options)
      })

      onScopeDispose(() => element.remove())
      return () => h(story())
    }
  })

/**
 * The same properties as an inline style object, for stories that would rather
 * bind `:style` directly on the component.
 */
export const cssPropStyles = (block, args, options = {}) =>
  Object.fromEntries(
    controllable(block, options)
      .map(property => [property, args[argKeyFor(block, property.name)]])
      .filter(([, value]) => value !== undefined && value !== null && value !== '')
      .map(([property, value]) => [property.name, cssValue(property, value)])
  )
