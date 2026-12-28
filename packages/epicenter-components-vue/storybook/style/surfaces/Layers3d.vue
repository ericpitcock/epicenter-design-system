<script setup lang="ts">
  import { onMounted, onUnmounted, useTemplateRef, watch } from 'vue'

  import { LAYERS_3D_ARGS, mountLayers3d } from '../../../../storybook-shared/layers-3d.js'
  import { addSurfacesCss } from '../../../../storybook-shared/surfaces.js'
  import levelsCss from '../../../../storybook-shared/levels.css?inline'

  const {
    spread = LAYERS_3D_ARGS.spread,
    surfaces = 'Levels',
    tilt = LAYERS_3D_ARGS.tilt,
    turn = LAYERS_3D_ARGS.turn,
  } = defineProps<{ spread?: number, surfaces?: string, tilt?: number, turn?: number }>()

  watch(
    () => surfaces,
    (value, _, onCleanup) => {
      onCleanup(addSurfacesCss(value === 'Levels' ? levelsCss : null))
    },
    { immediate: true },
  )

  const root = useTemplateRef<HTMLDivElement>('root')
  let view: ReturnType<typeof mountLayers3d> | undefined
  const update = () => view?.update({ spread, tilt, turn })

  onMounted(() => {
    if (!root.value) return
    view = mountLayers3d(root.value)
    update()
  })
  onUnmounted(() => view?.destroy())
  watch(() => [spread, tilt, turn], update)
</script>

<template>
  <div ref="root" />
</template>
