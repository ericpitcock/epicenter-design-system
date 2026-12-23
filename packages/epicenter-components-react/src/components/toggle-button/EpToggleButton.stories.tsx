import { EpToggleButton } from '@ericpitcock/epicenter-components-react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import React, { useState } from 'react';

import { iconArgs, iconArgTypes, omitIconArgs, useStoryIcon } from '../../../storybook/helpers/iconControls';

const meta: Meta<typeof EpToggleButton> = {
  title: 'Components/ToggleButton',
  component: EpToggleButton,
  args: iconArgs(['icon']),
  argTypes: {
    ...iconArgTypes(['icon']),
    label: {
      name: 'Label',
      control: { type: 'text' },
      table: { category: 'Base Props' },
    },
    disabled: {
      name: 'Disabled',
      control: { type: 'boolean' },
      table: { category: 'Base Props' },
    },
    size: {
      name: 'Size',
      options: ['small', 'default', 'large', 'xlarge'],
      control: { type: 'radio' },
      table: { category: 'Base Props' },
    },
  },
};

export default meta;
type Story = StoryObj<typeof EpToggleButton>;

export const ToggleButton: Story = {
  render: (args: any) => {
    const [isActive, setIsActive] = useState(false);
    const icon = useStoryIcon(args, 'icon');

    return (
      <EpToggleButton
        {...omitIconArgs(args)}
        icon={icon}
        isActive={isActive}
        onClick={() => setIsActive(!isActive)}
      />
    );
  },
  args: {
    label: 'Toggle Me',
    disabled: false,
    size: 'default',
    activeClass: 'button-variant-primary',
    enabledIcons: false,
    iconName: 'None',
  },
};
