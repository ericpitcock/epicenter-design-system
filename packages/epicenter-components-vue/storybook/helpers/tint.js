import { defineComponent, h, onMounted, watch, onBeforeUnmount } from 'vue'

import { applyTint } from '../../../storybook-shared/tint-presets.js'

export { tintArgs, tintArgTypes } from '../../../storybook-shared/tint-presets.js'

/** Applies the Tint controls to every instance of a component in the story. */
export const withTint = component => (story, context) =>
  defineComponent({
    setup() {
      let removeTint = () => {}

      const onUpdate = () => {
        removeTint()
        removeTint = applyTint(component, context.args)
      }

      onMounted(onUpdate)
      watch(
        () => [context.args.tintStyle, context.args.tintTone, context.args.tintColor],
        onUpdate,
        { flush: 'post' },
      )
      onBeforeUnmount(() => removeTint())

      return () => h(story())
    },
  })
