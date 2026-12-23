import { EpButton, EpInput, EpSelect, EpTextarea } from '@ericpitcock/epicenter-components-react'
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
    labelPosition: {
      control: 'radio',
      options: ['inside', 'outside'],
      description: 'Label in the field (X-Large only) or above it'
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
    labelPosition: 'inside',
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

const toOptions = (names: string[]) => names.map(name => ({ label: name, value: name }))

const countries = toOptions(['Australia', 'New Zealand', 'United Kingdom', 'United States'])
const regions = toOptions(['Auckland', 'Canterbury', 'Otago', 'Wellington'])

export const ShippingAddress: Story = {
  parameters: { controls: { disable: true } },
  render: () => {
    const [form, setForm] = useState<Record<string, string>>({ country: 'New Zealand' })
    const field = (key: string) => ({
      value: form[key] ?? '',
      onChange: (value: string | number) => setForm(current => ({ ...current, [key]: String(value) })),
    })
    const span = (columns: number) => ({ gridColumn: `span ${columns}` })

    return (
      <form
        style={{ display: 'grid', width: '57rem', maxWidth: '100%', gap: '1.4rem', gridTemplateColumns: 'repeat(6, 1fr)' }}
        onSubmit={event => event.preventDefault()}
      >
        <div style={span(6)}><EpSelect {...field('country')} label="Country/Region" options={countries} autoComplete="country-name" /></div>
        <div style={span(3)}><EpInput {...field('firstName')} label="First name" autoComplete="given-name" /></div>
        <div style={span(3)}><EpInput {...field('lastName')} label="Last name" autoComplete="family-name" /></div>
        <div style={span(6)}><EpInput {...field('company')} label="Company (optional)" autoComplete="organization" clearable /></div>
        <div style={span(6)}><EpInput {...field('address')} label="Address" autoComplete="street-address" /></div>
        <div style={span(2)}><EpInput {...field('city')} label="City" autoComplete="address-level2" /></div>
        <div style={span(2)}><EpSelect {...field('region')} label="Region" options={regions} autoComplete="address-level1" /></div>
        <div style={span(2)}><EpInput {...field('postalCode')} label="Postal code" autoComplete="postal-code" /></div>
        <div style={span(6)}><EpInput {...field('phone')} label="Phone" type="tel" autoComplete="tel" /></div>
        <div style={span(6)}>
          <EpTextarea
            value={form.notes ?? ''}
            onChange={event => field('notes').onChange(event.target.value)}
            label="Delivery notes (optional)"
            rows={3}
          />
        </div>
        <div style={span(6)}>
          <EpButton className="ep-button-var--primary" size="xlarge" type="submit">Continue to shipping</EpButton>
        </div>
      </form>
    )
  },
}
