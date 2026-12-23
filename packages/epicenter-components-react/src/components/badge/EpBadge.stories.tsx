import { EpBadge } from '@ericpitcock/epicenter-components-react';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { centeredSurface } from '../../../storybook/helpers/decorators';
import { type TintArgs, tintArgs, tintArgTypes, withTint } from '../../../storybook/helpers/tint';
import { componentNames, useIconComponent } from '../../../storybook/helpers/useIcons';

type BadgeStoryProps = TintArgs & {
  enabledIcons?: boolean;
  iconLeftName?: string;
  iconRightName?: string;
  label?: string;
  size?: 'default' | 'large';
};

const meta: Meta<BadgeStoryProps> = {
  title: 'Components/Badge',
  component: EpBadge,
  args: { ...tintArgs },
  decorators: [withTint('badge'), centeredSurface],
  argTypes: {
    ...tintArgTypes,
    label: {
      name: 'Label',
      control: {
        type: 'text',
      },
      table: {
        category: 'Base Props',
      },
    },
    size: {
      name: 'Size',
      options: ['default', 'large'],
      control: {
        type: 'radio',
        labels: {
          default: 'Default',
          large: 'Large',
        },
      },
      table: {
        category: 'Base Props',
      },
    },
    enabledIcons: {
      name: 'Enable Icons',
      control: {
        type: 'boolean',
      },
      table: {
        category: 'Icons',
      },
    },
    iconLeftName: {
      if: { arg: 'enabledIcons' },
      name: 'Icon Left',
      options: componentNames,
      control: {
        type: 'select',
      },
      table: {
        category: 'Icons',
      },
    },
    iconRightName: {
      if: { arg: 'enabledIcons' },
      name: 'Icon Right',
      options: componentNames,
      control: {
        type: 'select',
      },
      table: {
        category: 'Icons',
      },
    },
  },
};

export default meta;
type Story = StoryObj<BadgeStoryProps>;

const Template = (args: BadgeStoryProps) => {
  const IconLeft = useIconComponent(args.enabledIcons ? args.iconLeftName : undefined);
  const IconRight = useIconComponent(args.enabledIcons ? args.iconRightName : undefined);

  return (
    <EpBadge
      size={args.size}
      iconLeft={IconLeft ? <IconLeft /> : undefined}
      iconRight={IconRight ? <IconRight /> : undefined}
    >
      {args.label}
    </EpBadge>
  );
};

export const Badge: Story = {
  render: Template,
  args: {
    label: 'Subscribed',
    size: 'default',
    tintStyle: 'Soft',
    enabledIcons: false,
    iconLeftName: 'CheckmarkCircle02',
    iconRightName: 'None',
  },
};
