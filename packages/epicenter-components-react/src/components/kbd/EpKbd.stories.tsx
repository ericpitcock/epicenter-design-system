import { EpKbd } from '@ericpitcock/epicenter-components-react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { centeredBg } from '../../../storybook/helpers/decorators'

const meta: Meta<typeof EpKbd> = {
  title: 'Components/Kbd',
  component: EpKbd,
  decorators: [centeredBg],
  argTypes: {
    keys: { control: 'object' },
  },
  args: {
    keys: ['mod', 'shift', 'p'],
  },
}

export default meta
type Story = StoryObj<typeof EpKbd>

export const Kbd: Story = {
  render: args => (
    <div style={{ display: 'grid', gap: 'var(--space--4)', justifyItems: 'start' }}>
      <EpKbd {...args} />
      <EpKbd keys={['mod', 'k']} />
      <EpKbd keys={['enter']} />
      <EpKbd keys={['esc']} />
      <EpKbd>Tab</EpKbd>
    </div>
  ),
}
