import { EpTooltip } from '@ericpitcock/epicenter-components-react'
import { EpButton } from '@ericpitcock/epicenter-components-react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { centeredBg } from '../../../storybook/helpers/decorators'

const meta: Meta<typeof EpTooltip> = {
  title: 'Components/Tooltip',
  component: EpTooltip,
  decorators: [centeredBg],
  parameters: {
    layout: 'centered'
  },
  argTypes: {
    position: {
      control: 'select',
      options: [
        'top left',
        'top center',
        'top right',
        'right top',
        'right center',
        'right bottom',
        'bottom left',
        'bottom center',
        'bottom right',
        'left top',
        'left center',
        'left bottom'
      ],
      description: 'Position of the tooltip relative to the trigger element'
    },
    delay: {
      control: 'number',
      description: 'Delay in milliseconds before showing the tooltip'
    },
    dismissOnClick: {
      control: 'boolean',
      description: 'Whether to dismiss the tooltip when clicked'
    },
    disabled: {
      control: 'boolean',
      description: 'Whether the tooltip is disabled'
    },
    openOnFocus: {
      control: 'boolean',
      description: 'Also open on keyboard focus, and close on Escape'
    }
  }
}

export default meta
type Story = StoryObj<typeof EpTooltip>

export const Tooltip: Story = {
  args: {
    tooltip: 'This is a helpful tooltip',
    position: 'top center',
    children: <EpButton>Hover me</EpButton>
  },
  render: (args) => (
    <div style={{ padding: '100px' }}>
      <EpTooltip {...args} />
    </div>
  )
}

export const InsideClippedContainer: Story = {
  render: () => (
    <div
      style={{
        overflow: 'hidden',
        padding: 'var(--space--4)',
        border: 'var(--border-width--hairline) solid var(--border-color)',
        borderRadius: 'var(--border-radius--default)'
      }}
    >
      <EpTooltip tooltip="The container hides its overflow, but the tooltip renders above the page, so it is never clipped. Long text wraps.">
        <EpButton>Hover me</EpButton>
      </EpTooltip>
    </div>
  )
}
