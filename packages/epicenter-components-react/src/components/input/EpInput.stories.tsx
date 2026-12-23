import { EpButton, EpInput, EpSelect, EpTextarea } from '@ericpitcock/epicenter-components-react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import React, { useState } from 'react'
import { flushSync } from 'react-dom'

import { validateShipping } from '../../../../storybook-shared/shipping-form.js'
import { paddedSurface } from '../../../storybook/helpers/decorators'
import { iconArgs, iconArgTypes, omitIconArgs, useStoryIcon } from '../../../storybook/helpers/iconControls'

type InputStoryArgs = React.ComponentProps<typeof EpInput> & {
  enabledIcons: boolean
  iconLeftName: string
  iconRightName: string
  /** Shipping Address only */
  showErrors?: boolean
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
  args: { showErrors: false },
  argTypes: {
    showErrors: {
      control: 'boolean',
      description: 'Shows the error on every required field, filled in or not',
    },
  },
  parameters: { controls: { include: ['showErrors'] } },
  render: ({ showErrors }) => {
    const [form, setForm] = useState<Record<string, string>>({ country: 'New Zealand' })
    const field = (key: string) => ({
      value: form[key] ?? '',
      onChange: (value: string | number) => setForm(current => ({ ...current, [key]: String(value) })),
    })
    // Nothing is flagged until the first Continue. After that, each message goes
    // away as soon as its field is fixed.
    const [submitted, setSubmitted] = useState(false)
    // An empty form fails every required field, whatever has been filled in
    const submittedErrors = submitted ? validateShipping(form) : {}
    const errors = showErrors ? validateShipping({}) : submittedErrors
    const complete = submitted && !Object.keys(errors).length
    const requiredField = (key: string) => ({
      ...field(key),
      required: true,
      errorMessage: errors[key],
    })
    const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      const formElement = event.currentTarget
      // The fields have to be marked before the first invalid one can be found
      flushSync(() => setSubmitted(true))
      formElement.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
    }
    const span = (columns: number) => ({ gridColumn: `span ${columns}` })

    return (
      <form
        style={{ display: 'grid', width: '57rem', maxWidth: '100%', gap: '1.4rem', gridTemplateColumns: 'repeat(6, 1fr)' }}
        noValidate
        onSubmit={onSubmit}
      >
        <div style={span(6)}><EpSelect {...requiredField('country')} label="Country/Region" options={countries} autoComplete="country-name" /></div>
        <div style={span(3)}><EpInput {...requiredField('firstName')} label="First name" autoComplete="given-name" /></div>
        <div style={span(3)}><EpInput {...requiredField('lastName')} label="Last name" autoComplete="family-name" /></div>
        <div style={span(6)}><EpInput {...field('company')} label="Company (optional)" autoComplete="organization" clearable /></div>
        <div style={span(6)}><EpInput {...requiredField('address')} label="Address" autoComplete="street-address" /></div>
        <div style={span(2)}><EpInput {...requiredField('city')} label="City" autoComplete="address-level2" /></div>
        <div style={span(2)}><EpSelect {...requiredField('region')} label="Region" options={regions} autoComplete="address-level1" /></div>
        <div style={span(2)}><EpInput {...requiredField('postalCode')} label="Postal code" autoComplete="postal-code" /></div>
        <div style={span(6)}><EpInput {...requiredField('phone')} label="Phone" type="tel" autoComplete="tel" /></div>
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
        <p role="status" style={span(6)}>{complete ? 'Address complete' : ''}</p>
      </form>
    )
  },
}
