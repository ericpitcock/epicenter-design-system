import { EpToggle } from '@ericpitcock/epicenter-components-react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import React, { useState } from 'react';

import { centeredSurface } from '../../../storybook/helpers/decorators';

const meta: Meta<typeof EpToggle> = {
  title: 'Components/Toggle',
  component: EpToggle,
  decorators: [centeredSurface],
  argTypes: {
    isActive: {
      control: 'boolean',
      description: 'Toggle state'
    },
    disabled: {
      control: 'boolean',
      description: 'Disables the toggle'
    },
    label: {
      control: 'text',
      description: 'Label text'
    },
    size: {
      control: 'radio',
      options: ['small', 'default', 'large'],
      description: 'Size variant'
    },
  },
};

export default meta;
type Story = StoryObj<typeof EpToggle>;

export const Toggle: Story = {
  render: (args: any) => {
    const [isActive, setIsActive] = useState(args.isActive || false);

    return (
      <EpToggle
        {...args}
        isActive={isActive}
        onToggle={() => setIsActive(!isActive)}
      />
    );
  },
  args: {
    isActive: false,
    disabled: false,
    label: 'Enable notifications',
    size: 'default',
  },
};

// Each size, wired to its own state. Tab to a switch and press Space or
// Enter: it is a native button with role="switch", so the keyboard and
// aria-checked come for free.
export const Sizes: Story = {
  render: () => {
    const [state, setState] = useState<Record<string, boolean>>({
      small: true,
      default: false,
      large: true,
    });
    const sizes = ['small', 'default', 'large'] as const;

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.6rem' }}>
        {sizes.map(size => (
          <EpToggle
            key={size}
            size={size}
            label={size}
            isActive={state[size]}
            onToggle={() => setState(s => ({ ...s, [size]: !s[size] }))}
          />
        ))}
        <EpToggle label="disabled" isActive disabled />
      </div>
    );
  },
};
