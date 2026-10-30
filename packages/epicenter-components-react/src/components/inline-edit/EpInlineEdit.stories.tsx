import { EpInlineEdit } from '@ericpitcock/epicenter-components-react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { paddedSurface } from '../../../storybook/helpers/decorators'

const meta: Meta<typeof EpInlineEdit> = {
  title: 'Components/Inline Edit',
  component: EpInlineEdit,
  decorators: [paddedSurface],
  argTypes: {
    value: { table: { disable: true } },
    disabled: { control: 'boolean' },
  },
}

export default meta
type Story = StoryObj<typeof EpInlineEdit>

export const InlineEdit: Story = {
  render: (args) => {
    const [value, setValue] = useState(args.value)
    return (
      <EpInlineEdit
        {...args}
        value={value}
        onChange={setValue}
        onSave={(saved) => console.log('save', saved)}
      />
    )
  },
  args: {
    value: 'Click to edit this text',
    disabled: false,
  },
}
