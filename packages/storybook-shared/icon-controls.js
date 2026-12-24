/**
 * Icon controls for Storybook, shared by the Vue and React stories: a toggle,
 * then name, size, color, and weight for each icon a story has.
 *
 * An icon is known by its base key: `iconLeft`, `iconRight`, or `icon` for a
 * component with one. Its args are the base plus a suffix (`iconLeftSize`). The
 * arg holding its name differs per framework, so each binds its own.
 */

const STROKE_WIDTHS = {
  Light: 0.5,
  Regular: 1,
  Medium: 1.5,
  Bold: 2,
}

const TITLES = {
  icon: 'Icon',
  iconLeft: 'Icon Left',
  iconRight: 'Icon Right',
}

const SUFFIXES = ['Size', 'Color', 'Weight', 'WeightCustom']

/**
 * @param {string[]} bases            the icons the story has
 * @param {object} options
 * @param {string[]} options.names    icon names to choose from
 * @param {Function} options.nameKey  base → the arg holding the icon's name
 * @param {number} [options.maxSize]  end of the size slider, in px
 */
export const createIconArgTypes = (bases, { maxSize = 32, nameKey, names }) => {
  const argTypes = {
    enabledIcons: {
      name: bases.length > 1 ? 'Use Icons' : 'Use Icon',
      control: { type: 'boolean' },
      table: { category: bases.length > 1 ? 'Icons' : TITLES[bases[0]] },
    },
  }

  for (const base of bases) {
    const shared = {
      if: { arg: 'enabledIcons' },
      table: { category: TITLES[base] },
    }

    Object.assign(argTypes, {
      // The component's own icon prop, which takes an element, not a value a
      // control could set.
      ...(nameKey(base) !== base && { [base]: { table: { disable: true } } }),
      [nameKey(base)]: {
        ...shared,
        name: 'Name',
        options: names,
        control: { type: 'select' },
      },
      [`${base}Size`]: {
        ...shared,
        name: 'Size',
        control: { type: 'range', min: 12, max: maxSize, step: maxSize > 32 ? 4 : 1 },
      },
      [`${base}Color`]: {
        ...shared,
        name: 'Color',
        // Stated because it starts out undefined, which Storybook reads as an
        // object and warns about.
        type: 'string',
        control: { type: 'color' },
      },
      [`${base}Weight`]: {
        ...shared,
        name: 'Weight',
        options: [...Object.keys(STROKE_WIDTHS), 'Custom'],
        control: { type: 'radio' },
      },
      [`${base}WeightCustom`]: {
        ...shared,
        if: { arg: `${base}Weight`, eq: 'Custom' },
        name: 'Custom Weight',
        control: { type: 'range', min: 0.5, max: 4, step: 0.1 },
      },
    })
  }

  return argTypes
}

/**
 * Starting values. Medium is the icons' own stroke width; size and color stay
 * unset so each icon starts out as its component draws it. They are listed all
 * the same, because Storybook orders the controls by the args it finds here.
 */
export const createIconArgs = (bases, nameKey) => Object.assign(
  { enabledIcons: false },
  ...bases.map(base => ({
    [nameKey(base)]: 'None',
    [`${base}Size`]: undefined,
    [`${base}Color`]: undefined,
    [`${base}Weight`]: 'Medium',
    [`${base}WeightCustom`]: 1,
  }))
)

/** Hides an icon's controls in a story that does not render it. */
export const createHiddenIconArgTypes = (base, nameKey) => Object.fromEntries(
  [nameKey(base), ...SUFFIXES.map(suffix => base + suffix)]
    .map(key => [key, { table: { disable: true } }])
)

/** The custom properties an icon's controls set. */
export const getIconStyles = (args, base) => {
  const size = args[`${base}Size`]
  const color = args[`${base}Color`]
  const weight = args[`${base}Weight`]
  const strokeWidth = weight === 'Custom' ? args[`${base}WeightCustom`] : STROKE_WIDTHS[weight]

  return {
    // Auto width follows the height, so an icon its component caps stays square
    // instead of widening the space around it.
    ...(size && { '--ep-icon-height': `${size}px`, '--ep-icon-width': 'auto' }),
    ...(color && { '--ep-icon-text-color': color }),
    ...(strokeWidth && { '--ep-icon-stroke-width': strokeWidth }),
  }
}
