import { EpButton, EpInput, EpMenu, EpMenuItem } from '@ericpitcock/epicenter-components-vue'
import Dashboard from '@ericpitcock/epicenter-icons-vue/Analytics01'
import ArrowRight01 from '@ericpitcock/epicenter-icons-vue/ArrowRight01'
import ArrowUpRight from '@ericpitcock/epicenter-icons-vue/ArrowUpRight03'
import GoogleMaps from '@ericpitcock/epicenter-icons-vue/GoogleMaps'
import Radar01 from '@ericpitcock/epicenter-icons-vue/Radar01'
import Settings04 from '@ericpitcock/epicenter-icons-vue/Settings04'
import { cssPropArgTypes, withCssProps } from '@sb/helpers/cssProperties.js'
import { centeredBg } from '@sb/helpers/decorators.js'

export default {
  title: 'Components/Menu',
  component: EpMenu,
  decorators: [withCssProps('menu'), centeredBg],
  argTypes: {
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
      }
    },
    showHeader: {
      name: 'Show Header',
      control: { type: 'boolean' }
    },
    showFooter: {
      name: 'Show Footer',
      control: { type: 'boolean' }
    },
    menuType: { table: { disable: true } },
  
    ...cssPropArgTypes('menu'),
  }
}

export const Menu = args => ({
  components: {
    EpMenu,
    EpMenuItem,
    EpButton,
    EpInput,
    Radar01,
    ArrowRight01,
    ArrowUpRight,
    Dashboard,
    GoogleMaps,
    Settings04
  },
  setup() {
    const menuItems = [
      {
        type: 'item',
        label: 'Dashboard',
        iconLeft: Dashboard,
        iconLeftStyle: { '--ep-icon-stroke-width': 1 },
        to: '/'
      },
      { type: 'divider' },
      { type: 'section', label: 'Actions' },
      {
        type: 'item',
        label: 'Google Maps',
        iconLeft: GoogleMaps,
        iconRight: ArrowUpRight,
        iconRightStyle: { '--ep-icon-height': '1.2rem', '--ep-icon-stroke-width': 1.5 },
        href: 'https://www.google.com/maps'
      },
      {
        type: 'item',
        label: 'Track Event',
        iconLeft: Radar01
      },
      {
        type: 'item',
        label: 'More Options',
        iconLeft: Settings04,
        iconLeftStyle: { '--ep-icon-stroke-width': 1.5 },
        iconRight: ArrowRight01,
        submenu: [
          {
            type: 'item',
            label: 'Settings'
          },
          {
            type: 'item',
            label: 'Preferences'
          },
          { type: 'divider' },
          {
            type: 'item',
            label: 'Help Center'
          },
          {
            type: 'item',
            label: 'About Us'
          }
        ]
      },
      { type: 'divider' },
      { type: 'section', label: 'Shortcuts' },
      {
        type: 'item',
        label: 'Recent Files'
      },
      {
        type: 'item',
        label: 'Saved Items'
      },
      {
        type: 'item',
        label: 'Notifications',
        disabled: true
      },
      { type: 'divider' },
      { type: 'section', label: 'Navigation' },
      {
        type: 'item',
        label: 'Go Back'
      },
      {
        type: 'item',
        label: 'Next Step'
      },
      {
        type: 'item',
        label: 'Open Web Page'
      },
      {
        type: 'item',
        label: 'Advanced Settings',
        disabled: false,
        iconRight: ArrowRight01,
        submenu: [
          {
            type: 'item',
            label: 'Security'
          },
          {
            type: 'item',
            label: 'Privacy'
          },
          {
            type: 'item',
            label: 'Developer Mode',
            disabled: true
          }
        ]
      }
    ]

    const onSelect = (item) => {
      console.log('clicked:', item.label)
    }

    return { args, menuItems, onSelect }
  },
  template: `
    <ep-menu v-bind="args">
      <template v-if="args.showHeader" #header>
        <ep-input placeholder="Search..." size="small" />
      </template>
      <template v-for="(item, index) in menuItems" :key="index">
        <ep-menu-item
          :type="item.type"
          :disabled="item.disabled"
          @select="() => onSelect(item)"
        >
          <ep-button
            v-if="item.type === 'item'"
            class="ep-button--menu-item"
            :size="args.size"
            :to="item.to"
            :href="item.href"
            :disabled="item.disabled"
            tabindex="-1"
          >
            <template v-if="item.iconLeft" #icon-left>
              <component :is="item.iconLeft" :style="item.iconLeftStyle" />
            </template>
            {{ item.label }}
            <template v-if="item.iconRight" #icon-right>
              <component :is="item.iconRight" :style="item.iconRightStyle" />
            </template>
          </ep-button>
          <template v-else>{{ item.label }}</template>
          
          <template v-if="item.submenu" #submenu>
            <ep-menu :size="args.size">
              <template v-for="(subItem, subIndex) in item.submenu" :key="subIndex">
                <ep-menu-item
                  :type="subItem.type"
                  :disabled="subItem.disabled"
                  @select="() => onSelect(subItem)"
                >
                  <ep-button
                    v-if="subItem.type === 'item'"
                    class="ep-button--menu-item"
                    :size="args.size"
                    :to="subItem.to"
                    :href="subItem.href"
                    :disabled="subItem.disabled"
                    tabindex="-1"
                  >
                    <template v-if="subItem.iconLeft" #icon-left>
                      <component :is="subItem.iconLeft" :style="subItem.iconLeftStyle" />
                    </template>
                    {{ subItem.label }}
                    <template v-if="subItem.iconRight" #icon-right>
                      <component :is="subItem.iconRight" :style="subItem.iconRightStyle" />
                    </template>
                  </ep-button>
                  <template v-else>{{ subItem.label }}</template>
                </ep-menu-item>
              </template>
            </ep-menu>
          </template>
        </ep-menu-item>
      </template>
      <template v-if="args.showFooter" #footer>
        <ep-button size="small" style="width: 100%;">See all results</ep-button>
      </template>
    </ep-menu>
  `
})

Menu.args = {
  size: 'default',
  showHeader: false,
  showFooter: false,
}

/**
 * Two neighbouring items with submenus. Move diagonally from Export to PDF and
 * its submenu stays open; pause on Move along the way and Move's opens instead.
 */
export const Submenus = args => ({
  components: { EpButton, EpMenu, EpMenuItem, ArrowRight01 },
  setup() {
    const items = [
      { label: 'Export', submenu: ['JPG', 'PNG', 'SVG', 'PDF'] },
      { label: 'Move', submenu: ['Projects', 'Archive', 'Shared'] },
      { label: 'Rename' },
      { label: 'Duplicate' },
      { label: 'Delete' }
    ]

    return { args, items }
  },
  template: `
    <ep-menu style="width: 18rem;">
      <ep-menu-item v-for="item in items" :key="item.label">
        <ep-button class="ep-button--menu-item" :size="args.size" tabindex="-1">
          {{ item.label }}
          <template v-if="item.submenu" #icon-right>
            <arrow-right01 />
          </template>
        </ep-button>
        <template v-if="item.submenu" #submenu>
          <ep-menu style="width: 14rem;">
            <ep-menu-item v-for="label in item.submenu" :key="label">
              <ep-button class="ep-button--menu-item" :size="args.size" tabindex="-1">
                {{ label }}
              </ep-button>
            </ep-menu-item>
          </ep-menu>
        </template>
      </ep-menu-item>
    </ep-menu>
  `
})

Submenus.args = {
  size: 'default',
}

Submenus.argTypes = {
  showHeader: { table: { disable: true } },
  showFooter: { table: { disable: true } },
}
