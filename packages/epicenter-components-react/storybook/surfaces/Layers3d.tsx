import { useEffect, useLayoutEffect, useRef } from 'react'

import { type Layers3dView, mountLayers3d } from '../../../storybook-shared/layers-3d.js'
import { setSurfacesCss } from '../../../storybook-shared/surfaces.js'
import threeValuesCss from '../../../storybook-shared/three-values.css?inline'

export const Layers3d = ({ spread, surfaces, tilt, turn }: Layers3dView & { surfaces: string }) => {
  const root = useRef<HTMLDivElement>(null)
  const view = useRef<ReturnType<typeof mountLayers3d>>(undefined)

  useLayoutEffect(() => {
    setSurfacesCss(surfaces === 'Three values' ? threeValuesCss : null)
    return () => setSurfacesCss()
  }, [surfaces])

  useEffect(() => {
    if (!root.current) return
    view.current = mountLayers3d(root.current)
    return () => view.current?.destroy()
  }, [])

  useEffect(() => view.current?.update({ spread, tilt, turn }), [spread, tilt, turn])

  return <div ref={root} />
}
