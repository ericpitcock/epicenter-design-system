import { EpTextarea } from '@ericpitcock/epicenter-components-react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import React, { useState } from 'react';
import { paddedSurface } from '../../../storybook/helpers/decorators';

const meta: Meta<typeof EpTextarea> = {
  title: 'Components/Textarea',
  component: EpTextarea,
  decorators: [paddedSurface],
  argTypes: {
    id: { table: { disable: true } },
    name: { table: { disable: true } },
    value: { table: { disable: true } },
    label: {
      control: 'text',
      description: 'Label text'
    },
    labelPosition: {
      control: 'radio',
      options: ['inside', 'outside'],
      description: 'Label in the field or above it'
    },
    placeholder: {
      control: 'text',
      description: 'Placeholder text'
    },
    disabled: {
      control: 'boolean',
      description: 'Disables the textarea'
    },
    error: {
      control: 'boolean',
      description: 'Displays the field in error state'
    },
    errorEnabled: { table: { disable: true } },
    errorMessage: {
      control: 'text',
      description: 'Error message to display'
    },
    required: {
      control: 'boolean',
      description: 'Makes the field required'
    },
    rows: {
      control: 'number',
      description: 'Number of visible text rows'
    },
    maxLength: {
      control: 'number',
      description: 'Maximum character length'
    },
    autosize: {
      control: 'boolean',
      description: 'Grows with its content; rows and cols are ignored'
    },
  },
};

export default meta;
type Story = StoryObj<typeof EpTextarea>;

export const Textarea: Story = {
  render: (args: any) => {
    const [value, setValue] = useState('');

    return (
      <div style={{ width: '400px' }}>
        <EpTextarea
          {...args}
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        <p style={{ marginTop: '10px', fontSize: '14px', color: '#666' }}>
          Character count: {value.length}{args.maxLength ? ` / ${args.maxLength}` : ''}
        </p>
      </div>
    );
  },
  args: {
    label: 'Notes',
    labelPosition: 'inside',
    placeholder: 'Enter your text here...',
    rows: 4,
    disabled: false,
    error: false,
    errorEnabled: true,
    errorMessage: '',
    required: false,
    autosize: false,
    maxLength: undefined
  },
};

export const Autosize: Story = {
  ...Textarea,
  args: {
    ...Textarea.args,
    autosize: true,
    label: 'Grows as you type, then scrolls at the max height',
    className: 'ep-textarea-story--capped',
  },
  decorators: [
    (Story) => (
      <>
        <style>{'.ep-textarea-story--capped { --ep-textarea-max-height: 10lh; }'}</style>
        <Story />
      </>
    ),
  ],
};

export const WithError: Story = {
  ...Textarea,
  args: {
    ...Textarea.args,
    errorMessage: 'Enter a note',
  },
};
