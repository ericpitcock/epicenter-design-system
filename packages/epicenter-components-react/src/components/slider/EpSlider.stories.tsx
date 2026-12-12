import { EpSlider } from '@ericpitcock/epicenter-components-react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import React, { useState } from 'react';

import { centeredSurface } from '../../../storybook/helpers/decorators';

const meta: Meta<typeof EpSlider> = {
  title: 'Components/Slider',
  component: EpSlider,
  decorators: [centeredSurface],
  argTypes: {
    label: { control: 'text' },
    ariaLabel: { control: 'text' },
    min: { control: 'number' },
    max: { control: 'number' },
    step: { control: 'number' },
    showValue: { control: 'boolean' },
    disabled: { control: 'boolean' },
    size: {
      control: 'radio',
      options: ['small', 'default', 'large'],
    },
  },
};

export default meta;
type Story = StoryObj<typeof EpSlider>;

// Drag the thumb, or Tab to it and use the arrow keys, Home, and End.
export const Slider: Story = {
  render: (args: any) => {
    const [value, setValue] = useState(40);

    return (
      <EpSlider
        {...args}
        value={value}
        onChange={setValue}
      />
    );
  },
  args: {
    label: 'Opacity',
    min: 0,
    max: 100,
    step: 1,
    showValue: true,
    disabled: false,
    size: 'default',
  },
};

// `formatValue` words the value, on screen and to a screen reader. The track
// holds still as the text gets longer.
export const FormattedValue: Story = {
  render: () => {
    const [count, setCount] = useState(7);

    return (
      <EpSlider
        ariaLabel="Number of colors"
        value={count}
        onChange={setCount}
        min={2}
        max={14}
        formatValue={value => `${value} colors`}
        showValue
      />
    );
  },
};

export const Sizes: Story = {
  render: () => {
    const [state, setState] = useState<Record<string, number>>({
      small: 25,
      default: 50,
      large: 75,
    });
    const sizes = ['small', 'default', 'large'] as const;

    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '1.6rem' }}>
        {sizes.map(size => (
          <EpSlider
            key={size}
            size={size}
            label={size}
            value={state[size]}
            onChange={value => setState(s => ({ ...s, [size]: value }))}
            showValue
          />
        ))}
        <EpSlider label="disabled" value={50} showValue disabled />
      </div>
    );
  },
};
