import { EpButton, EpSegmentedControl } from '@ericpitcock/epicenter-components-react'
import { Image01 } from '@ericpitcock/epicenter-icons-react/Image01.jsx'
import { LayoutGrid } from '@ericpitcock/epicenter-icons-react/LayoutGrid.jsx'
import { LayoutList } from '@ericpitcock/epicenter-icons-react/LayoutList.jsx'
import { Video01 } from '@ericpitcock/epicenter-icons-react/Video01.jsx'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { centeredSurface } from '../../../storybook/helpers/decorators'

const meta: Meta<typeof EpSegmentedControl> = {
  title: 'Components/Segmented Control',
  component: EpSegmentedControl,
  decorators: [centeredSurface],
  argTypes: {
    size: { control: 'radio', options: ['small', 'default', 'large', 'xlarge'] },
    variant: { control: 'radio', options: ['primary', 'secondary', 'success', 'warning', 'danger'] },
    disabled: { control: 'boolean' },
    ariaLabel: { control: 'text' },
  },
}

export default meta
type Story = StoryObj<typeof EpSegmentedControl>

const textOptions = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'year', label: 'Year' },
]

// Click an option, or Tab to the group and use the arrow keys: the group is a
// single Tab stop and arrows move and select together, wrapping at the ends.
export const SegmentedControl: Story = {
  render: (args) => {
    const [value, setValue] = useState<string | number>('week')
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.6rem' }}>
        <EpSegmentedControl {...args} value={value} onChange={setValue} options={textOptions} />
        <span>Selected: {value}</span>
      </div>
    )
  },
  args: {
    size: 'default',
    variant: 'primary',
    disabled: false,
    ariaLabel: 'Range',
  },
}

// Icons ride alongside the labels; an icon-only option is not offered, since
// the label is the option's accessible name.
export const WithIcons: Story = {
  render: () => {
    const [value, setValue] = useState<string | number>('grid')
    const options = [
      { value: 'grid', label: 'Grid', icon: <LayoutGrid /> },
      { value: 'list', label: 'List', icon: <LayoutList /> },
    ]
    return <EpSegmentedControl value={value} onChange={setValue} options={options} ariaLabel="View" />
  },
}

// Every size, each beside a plain EpButton of the same size: the options are
// EpButtons, so heights, padding and type match by construction.
export const Sizes: Story = {
  render: () => {
    const [values, setValues] = useState<Record<string, string | number>>({
      small: 'day',
      default: 'week',
      large: 'month',
      xlarge: 'year',
    })
    const sizes = ['small', 'default', 'large', 'xlarge'] as const
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '1.6rem' }}>
        {sizes.map(size => (
          <div key={size} style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
            <EpSegmentedControl
              size={size}
              value={values[size]}
              onChange={v => setValues(s => ({ ...s, [size]: v }))}
              options={textOptions}
              ariaLabel={`${size} range`}
            />
            <EpButton size={size}>Export</EpButton>
          </div>
        ))}
      </div>
    )
  },
}

// The selected option takes any EpButton variant.
export const Variants: Story = {
  render: () => {
    const variants = ['primary', 'secondary', 'success', 'warning', 'danger'] as const
    const [values, setValues] = useState<Record<string, string | number>>(
      Object.fromEntries(variants.map(v => [v, 'week']))
    )
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'auto auto', gap: '1.6rem 2.4rem', alignItems: 'center' }}>
        {variants.map(variant => [
          <span key={`${variant}-label`}>{variant}</span>,
          <EpSegmentedControl
            key={variant}
            variant={variant}
            value={values[variant]}
            onChange={v => setValues(s => ({ ...s, [variant]: v }))}
            options={textOptions}
            ariaLabel={`${variant} range`}
          />,
        ])}
      </div>
    )
  },
}

// One disabled option (skipped by the arrow keys), and a fully disabled group.
export const Disabled: Story = {
  render: () => {
    const [one, setOne] = useState<string | number>('day')
    const partial = textOptions.map(option => ({ ...option, disabled: option.value === 'month' }))
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '1.6rem' }}>
        <EpSegmentedControl value={one} onChange={setOne} options={partial} ariaLabel="Range, month unavailable" />
        <EpSegmentedControl value="week" options={textOptions} disabled ariaLabel="Range, disabled" />
      </div>
    )
  },
}

// The slideshow album filter: what the grid shows. Counts live in the labels
// so the choice says what it will produce.
export const MediaFilter: Story = {
  render: () => {
    const [value, setValue] = useState<string | number>('all')
    const options = [
      { value: 'all', label: 'All 214' },
      { value: 'image', label: 'Images 198', icon: <Image01 /> },
      { value: 'video', label: 'Videos 16', icon: <Video01 /> },
    ]
    return <EpSegmentedControl value={value} onChange={setValue} options={options} size="small" ariaLabel="Show" />
  },
}
