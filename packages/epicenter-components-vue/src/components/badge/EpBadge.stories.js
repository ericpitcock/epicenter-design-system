import { EpBadge } from '@ericpitcock/epicenter-components-vue'
import { cssPropArgTypes, withCssProps } from '@sb/helpers/cssProperties.js'
import { centeredSurface } from '@sb/helpers/decorators.js'
import { componentNames, useIcons } from '@sb/helpers/useIcons.js'
import { toRef } from 'vue'

export default {
  title: 'Components/Badge',
  component: EpBadge,
  decorators: [withCssProps('badge', { if: { arg: 'classes', eq: 'Custom' } }), centeredSurface],
  argTypes: {
    label: {
      name: 'Label',
      control: {
        type: 'text',
      }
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
    },
    classes: {
      name: 'Style',
      options: [
        'Primary',
        'Success',
        'Warning',
        'Danger',
        'Custom',
      ],
      mapping: {
        None: null,
        Primary: { 'badge-variant-primary': true },
        Success: { 'badge-variant-success': true },
        Warning: { 'badge-variant-warning': true },
        Danger: { 'badge-variant-danger': true }
      },
      control: {
        type: 'radio',
      },
      table: {
        category: 'Styles'
      }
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
    iconLeft: {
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
    iconRight: {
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
    ...cssPropArgTypes('badge', { if: { arg: 'classes', eq: 'Custom' } }),
    // Hide Vue slots from the side panel
    default: { table: { disable: true } },
    'icon-left': { table: { disable: true } },
    'icon-right': { table: { disable: true } },
  }
}

export const Badge = args => ({
  components: {
    EpBadge
  },
  setup() {
    const { iconLeftComponent, iconRightComponent } = useIcons(
      toRef(args, 'iconLeft'),
      toRef(args, 'iconRight'),
    )

    return { args, iconLeftComponent, iconRightComponent }
  },
  template: `
    <ep-badge
      :class="args.classes"
      :size="args.size"
    >
      <template
        v-if="args.enabledIcons && args.iconLeft != 'None'"
        #icon-left
      >
        <component :is="iconLeftComponent" />
      </template>
      <template
        v-if="args.label"
        #default
      >
        {{ args.label }}
      </template>
      <template
        v-if="args.enabledIcons && args.iconRight != 'None'"
        #icon-right
      >
        <component :is="iconRightComponent" />
      </template>
    </ep-badge>
  `
})

Badge.args = {
  label: 'Subscribed',
  size: 'default',
  classes: 'Primary',
  enabledIcons: false,
  iconLeft: 'CheckmarkCircle02',
  iconRight: 'None',
}
