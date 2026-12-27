import type { Meta, StoryObj } from '@storybook/react-vite'

import { LAYERING_DESCRIPTION } from '../../../storybook-shared/layering.js'
import { LEDGER_DESCRIPTION, OPEN_OPTIONS, SURFACE_OPTIONS } from '../../../storybook-shared/ledger.js'
import { LayeringStory } from './LayeringStory'
import { LedgerApp } from './LedgerApp'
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

// The same controls on each layer, with the lightness the browser painted.
export const Layering: StoryObj<typeof LayeringStory> = {
  args: { customColor: '#c7d2fe' },
  argTypes: {
    customColor: { name: 'Any color', control: { type: 'color' } },
  },
}
