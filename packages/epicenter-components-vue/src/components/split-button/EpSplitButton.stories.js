import { EpButton, EpDropdown, EpMenu, EpMenuItem } from '@ericpitcock/epicenter-components-vue'
import ArrowDown01 from '@ericpitcock/epicenter-icons-vue/ArrowDown01'
import { cssPropArgTypes, cssPropStyles } from '@sb/helpers/cssProperties.js'
import { centeredBg } from '@sb/helpers/decorators.js'
import { tintArgs, tintArgTypes, withTint } from '@sb/helpers/tint.js'
import { componentNames, useIcons } from '@sb/helpers/useIcons.js'
import { computed, toRef } from 'vue'

// import EpSplitButton from '@/components/split-button/EpSplitButton.vue'

export default {
  title: 'Components/Button/Split Button',
  // component: EpSplitButton,
  args: { ...tintArgs },
  decorators: [withTint('button'), centeredBg],
  argTypes: {
    ...tintArgTypes,
    disabled: {
      name: 'Disabled',
      control: {
        type: 'boolean'
      },
    },
    // buttonProps: {
    //   name: 'Button Props',
    //   control: {
    //     type: 'object'
    //   },
    //   table: { category: 'Config' }
    // },
    // dropdownProps: {
    //   name: 'Dropdown Props',
    //   control: {
    //     type: 'object'
    //   },
    //   table: { category: 'Config' }
    // },
    // 'buttonProps.label': {
    //   name: 'Label',
    //   control: {
    //     type: 'text'
    //   }
    // },
    // 'buttonProps.size': {
    //   name: 'Size',
    //   options: ['small', 'default', 'large', 'xlarge'],
    //   control: {
    //     type: 'radio',
    //     labels: {
    //       small: 'Small',
    //       default: 'Default',
    //       large: 'Large',
    //       xlarge: 'X-Large'
    //     }
    //   }
    // },
    // 'buttonProps.iconLeft': {
    //   name: 'Button Icon (Left)',
    //   options: componentNames,
    //   control: {
    //     type: 'select'
    //   }
    // },
    // 'buttonProps.iconRight': {
    //   name: 'Button Icon (Right)',
    //   options: componentNames,
    //   control: {
    //     type: 'select'
    //   }
    // },
    // 'dropdownProps.buttonProps.iconRight': {
    //   name: 'Dropdown Icon',
    //   options: componentNames,
    //   control: {
    //     type: 'select'
    //   }
    // },
    // // events
    // 'button-click': {
    //   table: { disable: true }
    // },
    // 'dropdown-select': {
    //   table: { disable: true }
    // },
    classes: {
      name: 'Style',
      options: [
        'Primary',
        'Secondary',
        'Success',
        'Warning',
        'Danger',
        'Outline',
        'Ghost',
        'Custom',
      ],
      mapping: {
        Primary: { 'ep-button-var--primary': true },
        Secondary: { 'ep-button-var--secondary': true },
        Success: { 'ep-button-var--success': true },
        Warning: { 'ep-button-var--warning': true },
        Danger: { 'ep-button-var--danger': true },
        Outline: { 'ep-button-var--outline': true },
        Ghost: { 'ep-button-var--ghost': true },
      },
      control: {
        type: 'radio',
      },
      table: {
        category: 'Button Style'
      }
    },
    size: {
      name: 'Size',
      options: ['small', 'default', 'large', 'xlarge'],
      control: {
        type: 'radio',
        labels: {
          small: 'Small',
          default: 'Default',
          large: 'Large',
          xlarge: 'X-Large'
        }
      },
      table: {
        category: 'Button Style'
      }
    },
    enabledIcons: {
      name: 'Enable Icons',
      control: {
        type: 'boolean'
      },
      table: {
        category: 'Icons'
      }
    },
    iconLeft: {
      if: { arg: 'enabledIcons' },
      name: 'Icon Left',
      options: componentNames,
      control: {
        type: 'select'
      },
      table: {
        category: 'Icons'
      }
    },
    iconRight: {
      if: { arg: 'enabledIcons' },
      name: 'Icon Right',
      options: componentNames,
      control: {
        type: 'select'
      },
      table: {
        category: 'Icons'
      }
    },
    ...cssPropArgTypes('button', { if: { arg: 'classes', eq: 'Custom' } }),
  }
}

export const SplitButton = args => ({
  components: { ArrowDown01, EpButton, EpDropdown, EpMenu, EpMenuItem },
  setup() {
    // const buttonProps = computed(() => {
    //   return {
    //     size: args['buttonProps.size'],
    //     label: args['buttonProps.label'],
    //     iconLeft: args['buttonProps.iconLeft'],
    //     iconRight: args['buttonProps.iconRight'],
    //     class: 'ep-button-var--primary'
    //   }
    // })

    const menuItems = [
      { type: 'section', label: 'Prev Versions' },
      { type: 'item', label: 'v1.1' },
      { type: 'item', label: 'v1.0.1' },
      { type: 'item', label: 'v1.0' },
      { type: 'item', label: 'v0.9' }
    ]

    const { iconLeftComponent, iconRightComponent } = useIcons(
      toRef(args, 'iconLeft'),
      toRef(args, 'iconRight'),
    )

    // Bound to the two halves only, so the menu's buttons keep their own styles.
    const customStyles = computed(() =>
      args.classes === 'Custom' ? cssPropStyles('button', args) : {}
    )

    const onSelect = (item) => {
      console.log('clicked:', item.label)
    }

    return {
      args,
      customStyles,
      iconLeftComponent,
      iconRightComponent,
      onSelect,
      menuItems,
    }
  },
  template: `
    <div class="ep-split-button">
      <ep-button
        :class="args.classes"
        :style="customStyles"
        :disabled="args.disabled"
        :size="args.size"
      >
        <template
          v-if="args.enabledIcons && args.iconLeft != 'None'"
          #icon-left
        >
          <component :is="iconLeftComponent" />
        </template>
        Download Latest (v1.2)
        <template
          v-if="args.enabledIcons && args.iconRight != 'None'"
          #icon-right
        >
          <component :is="iconRightComponent" />
        </template>
      </ep-button>
      <ep-dropdown :disabled="args.disabled">
        <template #trigger="{ attrs, on }">
          <ep-button
            v-bind="attrs"
            v-on="on"
            :disabled="args.disabled"
            :size="args.size"
            :class="args.classes"
            :style="customStyles"
          >
            <template #icon-left>
              <ArrowDown01 />
            </template>
          </ep-button>
        </template>

        <template #content="{ close }">
          <ep-menu>
            <template v-for="(item, index) in menuItems" :key="index">
              <ep-menu-item :type="item.type">
                <ep-button
                  v-if="item.type === 'item'"
                  class="ep-button--menu-item"
                  @click="() => { onSelect(item); close() }"
                >
                  {{ item.label }}
                </ep-button>
                <template v-else>{{ item.label }}</template>
              </ep-menu-item>
            </template>
          </ep-menu>
        </template>
      </ep-dropdown>
    </div>
  `
})

SplitButton.args = {
  disabled: false,
  size: 'large',
  classes: 'Primary',
  enabledIcons: true,
  iconLeft: 'Download05',
  iconRight: 'None'
}