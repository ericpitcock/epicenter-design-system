import { useEffect, useLayoutEffect, useRef } from 'react'

import layersCss from '../../../epicenter-styles/dist/layers.css?inline'
import { setLayeringCss } from '../../../storybook-shared/layering.js'
import { type Layers3dView, mountLayers3d } from '../../../storybook-shared/layers-3d.js'
import threeValuesCss from '../../../storybook-shared/three-values.css?inline'

const STYLESHEETS: Record<string, string> = {
  'Three values': threeValuesCss,
  'Automatic layering': layersCss,
}

export const Layers3d = ({ spread, surfaces, tilt, turn }: Layers3dView & { surfaces: string }) => {
  const root = useRef<HTMLDivElement>(null)
  const view = useRef<ReturnType<typeof mountLayers3d>>(undefined)

  useLayoutEffect(() => setLayeringCss(STYLESHEETS[surfaces]), [surfaces])

  useEffect(() => {
    if (!root.current) return
    view.current = mountLayers3d(root.current)
    return () => view.current?.destroy()
  }, [])

  useEffect(() => view.current?.update({ spread, tilt, turn }), [spread, tilt, turn])

  return <div ref={root} />
}
