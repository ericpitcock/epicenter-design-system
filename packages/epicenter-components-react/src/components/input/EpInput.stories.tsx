import { EpInput } from '@ericpitcock/epicenter-components-react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import React, { useState } from 'react'

import { paddedSurface } from '../../../storybook/helpers/decorators'
import { iconArgs, iconArgTypes, omitIconArgs, useStoryIcon } from '../../../storybook/helpers/iconControls'

type InputStoryArgs = React.ComponentProps<typeof EpInput> & {
  enabledIcons: boolean
  iconLeftName: string
  iconRightName: string
}

const meta: Meta<InputStoryArgs> = {
  title: 'Components/Input',
  component: EpInput,
  args: iconArgs(['iconLeft', 'iconRight']),
  decorators: [paddedSurface],
  parameters: {
    layout: 'centered'
  },
  argTypes: {
    ...iconArgTypes(['iconLeft', 'iconRight']),
    id: {
      table: { disable: true }
    },
    name: {
      table: { disable: true }
    },
    value: {
      table: { disable: true }
    },
    label: {
      control: 'text',
      description: 'Label text for the input'
    },
    type: {
      control: 'select',
      options: ['text', 'email', 'password', 'number', 'tel', 'url', 'search'],
      description: 'The input type attribute'
    },
    autoComplete: {
      control: 'text',
      description: 'Opts in to autofill, e.g. name'
    },
    placeholder: {
      control: 'text',
      description: 'Placeholder text'
    },
    size: {
      control: 'radio',
      options: ['default', 'large', 'xlarge'],
      description: 'Size variant'
    },
    disabled: {
      control: 'boolean',
      description: 'Disables the input'
    },
    clearable: {
      control: 'boolean',
      description: 'Shows clear button when input has value'
    },
    autofocus: {
      control: 'boolean',
      description: 'Autofocus the input on mount'
    },
    errorEnabled: {
      table: { disable: true }
    },
    error: {
      control: 'boolean',
      description: 'Displays input in error state'
    },
    errorMessage: {
      control: 'text',
      description: 'Error message to display'
    },
  }
}

export default meta
type Story = StoryObj<InputStoryArgs>

export const Input: Story = {
  render: (args: any) => {
    const [value, setValue] = useState('')
    const iconLeft = useStoryIcon(args, 'iconLeft')
    const iconRight = useStoryIcon(args, 'iconRight')

    return (
      <div style={{ width: '400px' }}>
        <EpInput
          {...omitIconArgs(args)}
          value={value}
          onChange={setValue}
          iconLeft={iconLeft}
          iconRight={iconRight}
        />
      </div>
    )
  },
  args: {
    label: 'What is your favorite word?',
    type: 'text',
    placeholder: 'e.g., Serendipity',
    size: 'xlarge',
    clearable: true,
    disabled: false,
    autofocus: false,
    errorEnabled: true,
    error: false,
    errorMessage: '',
    enabledIcons: false,
    iconLeftName: 'None',
    iconRightName: 'None',
  }
}
