import { EpBadge } from '@ericpitcock/epicenter-components-react';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { centeredSurface } from '../../../storybook/helpers/decorators';
import { type TintArgs, tintArgs, tintArgTypes, withTint } from '../../../storybook/helpers/tint';
import { iconArgs, iconArgTypes, useStoryIcon } from '../../../storybook/helpers/iconControls';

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
  args: { ...tintArgs, ...iconArgs(['iconLeft', 'iconRight']) },
  decorators: [withTint('badge'), centeredSurface],
  argTypes: {
    ...tintArgTypes,
    ...iconArgTypes(['iconLeft', 'iconRight']),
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
  },
};

export default meta;
type Story = StoryObj<BadgeStoryProps>;

const Template = (args: BadgeStoryProps) => {
  const iconLeft = useStoryIcon(args, 'iconLeft');
  const iconRight = useStoryIcon(args, 'iconRight');

  return (
    <EpBadge
      size={args.size}
      iconLeft={iconLeft}
      iconRight={iconRight}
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
