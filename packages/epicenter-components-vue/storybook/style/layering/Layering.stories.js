import { LAYERING_DESCRIPTION } from '../../../../storybook-shared/layering.js'
import { LAYERS_3D_ARGS, LAYERS_3D_DESCRIPTION } from '../../../../storybook-shared/layers-3d.js'
import { LEDGER_DESCRIPTION, OPEN_OPTIONS, SURFACE_OPTIONS } from '../../../../storybook-shared/ledger.js'
import LayeringStory from './LayeringStory.vue'
import Layers3d from './Layers3d.vue'
import LedgerApp from './LedgerApp.vue'
import '../../../../storybook-shared/layers-3d.css'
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

// The layers pulled apart, and every other color in the system.
export const LayersIn3D = args => ({
  components: { Layers3d },
  setup: () => ({ args }),
  template: '<layers3d v-bind="args" />',
})
LayersIn3D.storyName = 'Layers in 3D'
LayersIn3D.args = { ...LAYERS_3D_ARGS, surfaces: 'Three values' }
LayersIn3D.argTypes = {
  spread: { name: 'Spread', control: { type: 'range', min: 0, max: 140, step: 5 } },
  tilt: { name: 'Tilt', control: { type: 'range', min: 0, max: 80, step: 1 } },
  turn: { name: 'Turn', control: { type: 'range', min: -180, max: 180, step: 1 } },
  surfaces: { name: 'Surfaces', options: SURFACE_OPTIONS, control: { type: 'inline-radio' } },
}
LayersIn3D.parameters = {
  layering: 'story',
  docs: { description: { story: LAYERS_3D_DESCRIPTION } },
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
