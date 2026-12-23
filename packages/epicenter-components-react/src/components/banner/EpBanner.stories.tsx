import { EpBanner, EpButton } from '@ericpitcock/epicenter-components-react'
import { Cancel01 } from '@ericpitcock/epicenter-icons-react/Cancel01.jsx'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { iconArgs, iconArgTypes, omitIconArgs, useStoryIcon } from '../../../storybook/helpers/iconControls'
import { centeredSurface } from '../../../storybook/helpers/decorators'
import { tintArgs, tintArgTypes, withTint } from '../../../storybook/helpers/tint'

const meta: Meta<typeof EpBanner> = {
  title: 'Components/Banner',
  component: EpBanner,
  args: { ...tintArgs, ...iconArgs(['icon']) },
  decorators: [withTint('banner'), centeredSurface],
  parameters: {
    layout: 'centered'
  },
  argTypes: {
    ...tintArgTypes,
    ...iconArgTypes(['icon'], { maxSize: 128 }),
    dismissable: {
      name: 'Dismissable',
      control: { type: 'boolean' }
    },
    message: {
      control: 'text',
      description: 'Main message text'
    },
    subtext: {
      control: 'text',
      description: 'Additional subtext'
    },
    icon: {
      table: { disable: true }
    },
    dismiss: {
      table: { disable: true }
    }
  }
}

export default meta
type Story = StoryObj<typeof EpBanner>

export const Banner: Story = {
  render: (args: any) => {
    const [visible, setVisible] = useState(true)
    const icon = useStoryIcon(args, 'icon')
    
    if (!visible) {
      return (
        <div>
          <p>Banner dismissed</p>
          <button onClick={() => setVisible(true)}>Show again</button>
        </div>
      )
    }
    
    return (
      <div style={{ width: '600px' }}>
        <EpBanner
          {...omitIconArgs(args)}
          icon={icon}
          dismiss={args.dismissable
            ? <EpButton ariaLabel="Dismiss" iconLeft={<Cancel01 />} />
            : undefined}
          onDismissed={() => setVisible(false)}
        />
      </div>
    )
  },
  args: {
    dismissable: true,
    message: 'This is an informational banner message',
    subtext: '',
    enabledIcons: true,
    iconName: 'InformationCircle',
  }
}
