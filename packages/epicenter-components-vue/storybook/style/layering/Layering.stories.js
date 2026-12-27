import { LAYERING_DESCRIPTION } from '../../../../storybook-shared/layering.js'
import LayeringStory from './LayeringStory.vue'

export default {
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

// The same name as the title, so Storybook shows it without a folder of its own.
export const Layering = args => ({
  components: { LayeringStory },
  setup: () => ({ args }),
  template: '<layering-story v-bind="args" />',
})
Layering.args = { customColor: '#c7d2fe' }
