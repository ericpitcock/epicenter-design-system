import { EpInlineEdit } from '@ericpitcock/epicenter-components-react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { type ComponentProps, useState } from 'react'

import { paddedSurface } from '../../../storybook/helpers/decorators'
import { iconArgs, iconArgTypes, omitIconArgs, useStoryIcon } from '../../../storybook/helpers/iconControls'

type InlineEditStoryArgs = ComponentProps<typeof EpInlineEdit> & {
  enabledIcons?: boolean
  iconLeftName?: string
}

const meta: Meta<InlineEditStoryArgs> = {
  title: 'Components/Inline Edit',
  component: EpInlineEdit,
  args: iconArgs(['iconLeft']),
  decorators: [paddedSurface],
  argTypes: {
    ...iconArgTypes(['iconLeft']),
    value: { table: { disable: true } },
    disabled: { control: 'boolean' },
  },
}

export default meta
type Story = StoryObj<InlineEditStoryArgs>

export const InlineEdit: Story = {
  render: (args) => {
    const [value, setValue] = useState(args.value)
    const iconLeft = useStoryIcon(args, 'iconLeft')
    return (
      <EpInlineEdit
        {...omitIconArgs(args)}
        iconLeft={iconLeft}
        value={value}
        onChange={setValue}
        onSave={(saved) => console.log('save', saved)}
      />
    )
  },
  args: {
    value: 'Click to edit this text',
    disabled: false,
    enabledIcons: false,
    iconLeftName: 'None',
  },
}
