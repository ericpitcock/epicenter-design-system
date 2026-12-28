import { useEffect, useRef } from 'react'

import { type Layers3dView, mountLayers3d } from '../../../storybook-shared/layers-3d.js'

export const Layers3d = ({ spread, tilt, turn }: Layers3dView) => {
  const root = useRef<HTMLDivElement>(null)
  const view = useRef<ReturnType<typeof mountLayers3d>>(undefined)

  useEffect(() => {
    if (!root.current) return
    view.current = mountLayers3d(root.current)
    return () => view.current?.destroy()
  }, [])

  useEffect(() => view.current?.update({ spread, tilt, turn }), [spread, tilt, turn])

  return <div ref={root} />
}
