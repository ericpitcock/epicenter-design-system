export interface Layers3dView {
  spread: number
  tilt: number
  turn: number
}

export const mountLayers3d: (root: HTMLElement) => {
  destroy: () => void
  update: (view: Layers3dView) => void
}
export const LAYERS_3D_ARGS: Layers3dView
export const LAYERS_3D_DESCRIPTION: string
