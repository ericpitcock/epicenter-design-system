<script setup lang="ts">
  import { onMounted, onUnmounted, useTemplateRef, watch } from 'vue'

  import layersCss from '../../../../../static/layers.css?inline'
  import { setLayeringCss } from '../../../../storybook-shared/layering.js'
  import { LAYERS_3D_ARGS, mountLayers3d } from '../../../../storybook-shared/layers-3d.js'
  import threeValuesCss from '../../../../storybook-shared/three-values.css?inline'

  const {
    spread = LAYERS_3D_ARGS.spread,
    surfaces = 'Three values',
    tilt = LAYERS_3D_ARGS.tilt,
    turn = LAYERS_3D_ARGS.turn,
  } = defineProps<{ spread?: number, surfaces?: string, tilt?: number, turn?: number }>()

  const stylesheets: Record<string, string> = {
    'Three values': threeValuesCss,
    'Automatic layering': layersCss,
  }
  watch(() => surfaces, () => setLayeringCss(stylesheets[surfaces]), { immediate: true })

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
