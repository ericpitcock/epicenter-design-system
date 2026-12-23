export type TintComponent =
  | 'badge'
  | 'banner'
  | 'button'
  | 'button-group'
  | 'card'
  | 'notification'
  | 'toast'

export interface TintArgs {
  tintColor?: string
  tintStyle?: string
  tintTone?: string
}

export const TINT_STYLES: Record<string, string | null>
export const TINT_TONES: Record<string, string | null>
export const DEFAULT_TINT_COLOR: string
// Loose on purpose: these are story args, not props of the component a story's
// Meta is typed to.
export const tintArgTypes: any
export const tintArgs: any
export const applyTint: (component: TintComponent, args: TintArgs) => () => void
