import type { Decorator } from '@storybook/react-vite'
import { type ReactNode, useEffect } from 'react'

import {
  applyTint,
  type TintArgs,
  type TintComponent,
} from '../../../storybook-shared/tint-presets.js'

export { tintArgs, tintArgTypes } from '../../../storybook-shared/tint-presets.js'
export type { TintArgs } from '../../../storybook-shared/tint-presets.js'

interface TintProps extends TintArgs {
  children: ReactNode
  component: TintComponent
}

const Tint = ({ children, component, tintColor, tintStyle, tintTone }: TintProps) => {
  useEffect(
    () => applyTint(component, { tintColor, tintStyle, tintTone }),
    [component, tintColor, tintStyle, tintTone],
  )

  return <>{children}</>
}

/** Applies the Tint controls to every instance of a component in the story. */
export const withTint = (component: TintComponent): Decorator<any> => {
  const TintDecorator: Decorator<any> = (Story, { args }) => (
    <Tint
      component={component}
      tintColor={args.tintColor}
      tintStyle={args.tintStyle}
      tintTone={args.tintTone}
    >
      <Story />
    </Tint>
  )

  return TintDecorator
}
