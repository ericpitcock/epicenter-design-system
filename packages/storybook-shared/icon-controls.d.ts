export type IconBase = 'icon' | 'iconLeft' | 'iconRight'

export interface IconArgTypeOptions {
  maxSize?: number
  nameKey: (base: IconBase) => string
  names: string[]
}

// Loose on purpose: these are story args, not props of the component a story's
// Meta is typed to.
export const createIconArgTypes: (bases: IconBase[], options: IconArgTypeOptions) => any
export const createHiddenIconArgTypes: (base: IconBase, nameKey: (base: IconBase) => string) => any
export const createIconArgs: (bases: IconBase[], nameKey: (base: IconBase) => string) => any
export const getIconStyles: (
  args: Record<string, any>,
  base: IconBase,
) => Record<string, string | number>
