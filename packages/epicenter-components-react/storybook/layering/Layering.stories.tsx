import type { Meta, StoryObj } from '@storybook/react-vite'

import { LAYERING_DESCRIPTION } from '../../../storybook-shared/layering.js'
import { LayeringStory } from './LayeringStory'

const meta: Meta<typeof LayeringStory> = {
  title: 'Style/Layering',
  component: LayeringStory,
  parameters: {
    layering: true,
    docs: { description: { component: LAYERING_DESCRIPTION } },
  },
  argTypes: {
    customColor: {
      name: 'Any color',
      control: { type: 'color' },
    },
  },
}

export default meta

// The same name as the title, so Storybook shows it without a folder of its own.
export const Layering: StoryObj<typeof LayeringStory> = {
  args: { customColor: '#c7d2fe' },
}
