import { LAYERING_DESCRIPTION } from '../../../../storybook-shared/layering.js'
import { LEDGER_DESCRIPTION, OPEN_OPTIONS, SURFACE_OPTIONS } from '../../../../storybook-shared/ledger.js'
import LayeringStory from './LayeringStory.vue'
import LedgerApp from './LedgerApp.vue'
import '../../../../storybook-shared/ledger.css'

export default {
  title: 'Style/Layering',
  component: LayeringStory,
  parameters: {
    layering: true,
    docs: { description: { component: LAYERING_DESCRIPTION } },
  },
}

// Every kind of layer in a made-up app, with a panel open on load.
export const ExampleApp = args => ({
  components: { LedgerApp },
  setup: () => ({ args }),
  template: '<ledger-app v-bind="args" />',
})
ExampleApp.args = { open: 'Filters popover', surfaces: 'Three values' }
ExampleApp.argTypes = {
  open: { name: 'Open', options: OPEN_OPTIONS, control: { type: 'select' } },
  surfaces: { name: 'Surfaces', options: SURFACE_OPTIONS, control: { type: 'inline-radio' } },
}
ExampleApp.parameters = {
  layering: 'story',
  docs: { description: { story: LEDGER_DESCRIPTION } },
}

// The same controls on each layer, with the lightness the browser painted.
export const Layering = args => ({
  components: { LayeringStory },
  setup: () => ({ args }),
  template: '<layering-story v-bind="args" />',
})
Layering.args = { customColor: '#c7d2fe' }
Layering.argTypes = {
  customColor: { name: 'Any color', control: { type: 'color' } },
}
