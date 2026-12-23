import type { CSSProperties, ReactElement } from 'react'

import {
  createHiddenIconArgTypes,
  createIconArgs,
  createIconArgTypes,
  getIconStyles,
  type IconBase,
} from '../../../storybook-shared/icon-controls.js'

import { componentNames, useIconComponent } from './useIcons'

const nameKey = (base: IconBase) => `${base}Name`

/** Toggle, name, size, color, and weight controls for each icon in a story. */
export const iconArgTypes = (bases: IconBase[], options: { maxSize?: number } = {}) =>
  createIconArgTypes(bases, { ...options, nameKey, names: componentNames })

/** Starting values for those controls. */
export const iconArgs = (bases: IconBase[]) => createIconArgs(bases, nameKey)

export const hiddenIconArgTypes = (base: IconBase) => createHiddenIconArgTypes(base, nameKey)

/** The icon a set of controls describes, or undefined when it is off. */
export const useStoryIcon = (
  args: Record<string, any>,
  base: IconBase,
  style?: CSSProperties,
): ReactElement | undefined => {
  const Icon = useIconComponent(args.enabledIcons ? args[nameKey(base)] : undefined)

  return Icon
    ? <Icon style={{ ...getIconStyles(args, base), ...style }} />
    : undefined
}

/** Drops the icon controls from args a story spreads onto its component. */
export const omitIconArgs = <T extends Record<string, any>>(args: T): T =>
  Object.fromEntries(
    Object.entries(args).filter(([key]) =>
      key !== 'enabledIcons' && !/^icon(Left|Right)?(Name|Size|Color|Weight|WeightCustom)$/.test(key)
    )
  ) as T
