export interface CssPropOptions {
  except?: string[]
  if?: { arg: string, eq?: unknown, neq?: unknown }
  only?: string[]
}

export const argKeyFor: (block: string, name: string) => string
// Loose on purpose: these are story args, not props of the component a story's
// Meta is typed to.
export const cssPropArgTypes: (block: string, options?: CssPropOptions) => any
export const cssPropRule: (block: string, args: Record<string, unknown>, options?: CssPropOptions) => string
export const cssPropStyles: (block: string, args: Record<string, unknown>, options?: CssPropOptions) => Record<string, unknown>
