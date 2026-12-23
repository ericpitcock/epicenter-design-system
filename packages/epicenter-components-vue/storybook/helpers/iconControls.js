import {
  createHiddenIconArgTypes,
  createIconArgs,
  createIconArgTypes,
  getIconStyles,
} from '../../../storybook-shared/icon-controls.js'
import { componentNames } from './useIcons.js'

const nameKey = base => (base === 'icon' ? 'iconName' : base)

/** Toggle, name, size, color, and weight controls for each icon in a story. */
export const iconArgTypes = (bases, options = {}) =>
  createIconArgTypes(bases, { ...options, nameKey, names: componentNames })

/** Starting values for those controls. */
export const iconArgs = (bases) => createIconArgs(bases, nameKey)

export const hiddenIconArgTypes = base => createHiddenIconArgTypes(base, nameKey)

/** Returns `iconStyles(base)` for a template: `:style="iconStyles('iconLeft')"`. */
export const useIconStyles = args => base => getIconStyles(args, base)
