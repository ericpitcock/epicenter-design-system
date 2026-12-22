import { EpBadge } from '@ericpitcock/epicenter-components-react';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { centeredSurface } from '../../../storybook/helpers/decorators';
import { componentNames, useIconComponent } from '../../../storybook/helpers/useIcons';

type BadgeStoryProps = {
  classes?: 'Primary' | 'Success' | 'Warning' | 'Danger' | 'Custom';
  enabledIcons?: boolean;
  iconLeftName?: string;
  iconRightName?: string;
  label?: string;
  size?: 'default' | 'large';
};

const meta: Meta<BadgeStoryProps> = {
  title: 'Components/Badge',
  component: EpBadge,
  decorators: [centeredSurface],
  argTypes: {
    classes: {
      name: 'Style',
      options: ['Primary', 'Success', 'Warning', 'Danger', 'Custom'],
      control: {
        type: 'radio',
      },
      table: {
        category: 'Styles',
      },
    },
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
  const variantMapping: Record<string, string> = {
    Primary: 'badge-variant-primary',
    Success: 'badge-variant-success',
    Warning: 'badge-variant-warning',
    Danger: 'badge-variant-danger',
  };

  const variantClass = args.classes ? variantMapping[args.classes] || '' : '';

  const IconLeft = useIconComponent(args.enabledIcons ? args.iconLeftName : undefined);
  const IconRight = useIconComponent(args.enabledIcons ? args.iconRightName : undefined);

  return (
    <EpBadge
      className={variantClass}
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
    classes: 'Primary',
    enabledIcons: false,
    iconLeftName: 'CheckmarkCircle02',
    iconRightName: 'None',
  },
};
