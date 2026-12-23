import { EpBadge } from '@ericpitcock/epicenter-components-vue'
import { cssPropArgTypes, withCssProps } from '@sb/helpers/cssProperties.js'
import { centeredSurface } from '@sb/helpers/decorators.js'
import { tintArgs, tintArgTypes, withTint } from '@sb/helpers/tint.js'
import { iconArgs, iconArgTypes, useIconStyles } from '@sb/helpers/iconControls.js'
import { useIcons } from '@sb/helpers/useIcons.js'
import { toRef } from 'vue'

export default {
  title: 'Components/Badge',
  component: EpBadge,
  args: { ...tintArgs, ...iconArgs(['iconLeft', 'iconRight']) },
  decorators: [withTint('badge'), withCssProps('badge'), centeredSurface],
  argTypes: {
    ...tintArgTypes,
    ...iconArgTypes(['iconLeft', 'iconRight']),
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
    ...cssPropArgTypes('badge'),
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

    return { args, iconLeftComponent, iconStyles: useIconStyles(args), iconRightComponent }
  },
  template: `
    <ep-badge
      :size="args.size"
    >
      <template
        v-if="args.enabledIcons && args.iconLeft != 'None'"
        #icon-left
      >
        <component :is="iconLeftComponent" :style="iconStyles('iconLeft')" />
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
        <component :is="iconRightComponent" :style="iconStyles('iconRight')" />
      </template>
    </ep-badge>
  `
})

Badge.args = {
  label: 'Subscribed',
  size: 'default',
  tintStyle: 'Soft',
  enabledIcons: false,
  iconLeft: 'CheckmarkCircle02',
  iconRight: 'None',
}
