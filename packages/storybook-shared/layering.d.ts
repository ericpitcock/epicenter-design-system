export const LAYERING_TOOLBAR: Record<string, unknown>
export const LAYERING_DESCRIPTION: string
export const applyLayering: (
  css: string,
  context: { globals: Record<string, unknown>, parameters: Record<string, unknown> },
) => void
export const setLayeringCss: (css: string | null | undefined) => void
export const labelLayers: (root: HTMLElement) => () => void
export const watchColors: (root: HTMLElement | null, write: () => void) => () => void
