import { EpNotification } from '@ericpitcock/epicenter-components-react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { centeredSurface } from '../../../storybook/helpers/decorators'
import { tintArgs, tintArgTypes, withTint } from '../../../storybook/helpers/tint'

const meta: Meta<typeof EpNotification> = {
  title: 'Components/Notification',
  component: EpNotification,
  args: { ...tintArgs },
  argTypes: { ...tintArgTypes },
  decorators: [withTint('notification'), centeredSurface],
  parameters: {
    layout: 'centered'
  }
}

export default meta
type Story = StoryObj<typeof EpNotification>

export const Notification: Story = {
  render: (args) => {
    const [visible, setVisible] = useState(true)
    
    if (!visible) {
      return (
        <div>
          <p>Notification dismissed</p>
          <button onClick={() => setVisible(true)}>Show again</button>
        </div>
      )
    }
    
    return (
      <div style={{ width: '400px' }}>
        <EpNotification
          {...args}
          onDismiss={() => setVisible(false)}
        />
      </div>
    )
  },
  args: {
    id: '1',
    message: 'Your report has been generated successfully',
    timestamp: new Date().toISOString()
  }
}
