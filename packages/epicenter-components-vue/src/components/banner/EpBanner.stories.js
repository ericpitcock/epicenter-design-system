import { EpBanner, EpButton } from '@ericpitcock/epicenter-components-vue'
import Cancel01 from '@ericpitcock/epicenter-icons-vue/Cancel01'
import { cssPropArgTypes, withCssProps } from '@sb/helpers/cssProperties.js'
import { centeredSurface } from '@sb/helpers/decorators.js'
import { tintArgs, tintArgTypes, withTint } from '@sb/helpers/tint.js'
import { iconArgs, iconArgTypes, useIconStyles } from '@sb/helpers/iconControls.js'
import { useIcons } from '@sb/helpers/useIcons.js'
import { ref, toRef } from 'vue'

export default {
  title: 'Components/Banner',
  component: EpBanner,
  args: { ...tintArgs, ...iconArgs(['icon']) },
  decorators: [withTint('banner'), withCssProps('banner'), centeredSurface],
  argTypes: {
    ...tintArgTypes,
    ...iconArgTypes(['icon'], { maxSize: 128 }),
    dismissable: {
      name: 'Dismissable',
      control: {
        type: 'boolean'
      }
    },
    iconProps: {
      table: { disable: true }
      // name: 'Icon',
      // options: iconOptions,
      // mapping: iconMapping,
      // control: {
      //   type: 'select'
      // }
    },
    ...cssPropArgTypes('banner'),
    styles: {
      table: { disable: true }
    },
    // events
    dismissed: {
      table: { disable: true }
    },
    // slots
    icon: {
      table: { disable: true }
    },
    message: {
      table: { disable: true }
    },
    subtext: {
      table: { disable: true }
    },
    dismiss: {
      table: { disable: true }
    },
  }
}

export const Banner = args => ({
  components: {
    Cancel01,
    EpBanner,
    EpButton
  },
  setup() {
    const { iconLeftComponent } = useIcons(
      toRef(args, 'iconName'),
    )

    const showBanner = ref(true)

    const onDismissed = () => {
      showBanner.value = false
      setTimeout(() => {
        showBanner.value = true
      }, 3000)
    }

    return {
      args,
      onDismissed,
      showBanner,
      iconLeftComponent,
      iconStyles: useIconStyles(args),
    }
  },
  template: `
    <ep-banner
      v-show="showBanner"
      @dismissed="onDismissed"
    >
      <template
        v-if="args.enabledIcons && args.iconName != 'None'"
        #icon
      >
        <component :is="iconLeftComponent" :style="iconStyles('icon')" />
      </template>
      <template #message>
        Version 2.0 will end support for JavaDabbles and Interquibbles
      </template>
      <template #subtext>
        Our boss made us do it
      </template>
      <template
        v-if="args.dismissable"
        #dismiss="{ dismissBanner }"
      >
        <ep-button
          aria-label="Dismiss"
          @click="dismissBanner"
        >
          <template #icon-left>
            <cancel-01 />
          </template>
        </ep-button>
      </template>
    </ep-banner>
  `
})

Banner.args = {
  dismissable: true,
  enabledIcons: false,
  iconName: 'None',
  iconSize: 32,
  iconColor: '#FFC107',
  iconWeight: 'Regular',
  iconWeightCustom: 1,
}