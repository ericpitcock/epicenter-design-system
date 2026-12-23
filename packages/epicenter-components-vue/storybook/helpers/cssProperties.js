import { defineComponent, h, onScopeDispose, watchEffect } from 'vue'

import { cssPropRule } from '../../../storybook-shared/css-properties.js'

export { argKeyFor, cssPropArgTypes, cssPropStyles } from '../../../storybook-shared/css-properties.js'

/**
 * Storybook controls for a component's CSS custom properties.
 *
 * Usage in a story:
 *
 *   import { cssPropArgTypes, withCssProps } from '@sb/helpers/cssProperties.js'
 *
 *   export default {
 *     decorators: [withCssProps('badge'), centeredSurface],
 *     argTypes: { ...yourArgTypes, ...cssPropArgTypes('badge') }
 *   }
 */

let styleSeq = 0

/**
 * Applies the controls as a real stylesheet rule targeting the component's root
 * class, rather than an inline style on one element.
 *
 * Two reasons. It is what a consumer actually writes — and because every
 * component declares its defaults on its own root class, a value inherited from
 * an ancestor would lose to them, so a wrapper's inline style would do nothing.
 * It also reaches every instance in a story that renders several.
 */
export const withCssProps = (block, options = {}) => (story, context) =>
  defineComponent({
    setup() {
      const id = `ep-css-props-${styleSeq++}`
      const element = document.createElement('style')
      element.id = id
      document.head.appendChild(element)

      watchEffect(() => {
        element.textContent = cssPropRule(block, context.args, options)
      })

      onScopeDispose(() => element.remove())
      return () => h(story())
    }
  })
