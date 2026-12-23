import type { Decorator } from '@storybook/react-vite'

import { type CssPropOptions, cssPropRule } from '../../../storybook-shared/css-properties.js'

export { cssPropArgTypes } from '../../../storybook-shared/css-properties.js'

/**
 * Applies the CSS property controls as a real stylesheet rule on the
 * component's root class, which is what a consumer writes. An inline style on a
 * wrapper would lose to the defaults the component declares on itself.
 */
export const withCssProps = (block: string, options: CssPropOptions = {}): Decorator<any> => {
  const CssPropsDecorator: Decorator<any> = (Story, { args }) => (
    <>
      <style>{cssPropRule(block, args, options)}</style>
      <Story />
    </>
  )

  return CssPropsDecorator
}
