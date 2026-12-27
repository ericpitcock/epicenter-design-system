import type { Meta, StoryObj } from '@storybook/react-vite'

import { LAYERING_DESCRIPTION } from '../../../storybook-shared/layering.js'
import { LAYERS_3D_ARGS, LAYERS_3D_DESCRIPTION } from '../../../storybook-shared/layers-3d.js'
import { LEDGER_DESCRIPTION, OPEN_OPTIONS, SURFACE_OPTIONS } from '../../../storybook-shared/ledger.js'
import { LayeringStory } from './LayeringStory'
import { Layers3d } from './Layers3d'
import { LedgerApp } from './LedgerApp'
import '../../../storybook-shared/layers-3d.css'
import '../../../storybook-shared/ledger.css'

const meta: Meta<typeof LayeringStory> = {
  title: 'Style/Layering',
  component: LayeringStory,
  parameters: {
    layering: true,
    docs: { description: { component: LAYERING_DESCRIPTION } },
  },
}

export default meta

// Every kind of layer in a made-up app, with a panel open on load.
export const ExampleApp: StoryObj<typeof LedgerApp> = {
  args: { open: 'Filters popover', surfaces: 'Three values' },
  argTypes: {
    open: { name: 'Open', options: OPEN_OPTIONS, control: { type: 'select' } },
    surfaces: { name: 'Surfaces', options: SURFACE_OPTIONS, control: { type: 'inline-radio' } },
  },
  parameters: {
    layering: 'story',
    docs: { description: { story: LEDGER_DESCRIPTION } },
  },
  render: args => <LedgerApp {...args} />,
}

// The layers pulled apart, and every other color in the system.
export const LayersIn3D: StoryObj<typeof Layers3d> = {
  name: 'Layers in 3D',
  args: { ...LAYERS_3D_ARGS, surfaces: 'Three values' },
  argTypes: {
    spread: { name: 'Spread', control: { type: 'range', min: 0, max: 140, step: 5 } },
    tilt: { name: 'Tilt', control: { type: 'range', min: 0, max: 80, step: 1 } },
    turn: { name: 'Turn', control: { type: 'range', min: -180, max: 180, step: 1 } },
    surfaces: { name: 'Surfaces', options: SURFACE_OPTIONS, control: { type: 'inline-radio' } },
  },
  parameters: {
    layering: 'story',
    docs: { description: { story: LAYERS_3D_DESCRIPTION } },
  },
  render: args => <Layers3d {...args} />,
}

// The same controls on each layer, with the lightness the browser painted.
export const Layering: StoryObj<typeof LayeringStory> = {
  args: { customColor: '#c7d2fe' },
  argTypes: {
    customColor: { name: 'Any color', control: { type: 'color' } },
  },
}
