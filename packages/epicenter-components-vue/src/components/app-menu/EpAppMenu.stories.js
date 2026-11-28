import { EpAppMenu, EpButton } from '@ericpitcock/epicenter-components-vue'
import Beach from '@ericpitcock/epicenter-icons-vue/Beach'
import BitcoinCircle from '@ericpitcock/epicenter-icons-vue/BitcoinCircle'
import PiggyBank from '@ericpitcock/epicenter-icons-vue/PiggyBank'
import Wallet01 from '@ericpitcock/epicenter-icons-vue/Wallet01'
import { cssPropArgTypes, withCssProps } from '@sb/helpers/cssProperties.js'
import { paddedBg } from '@sb/helpers/decorators.js'
import { markRaw, ref, watch } from 'vue'

// Each app has its own color. Without one, a tile takes the primary color.
const apps = () => [
  { key: 'payday', label: 'Payday', href: '#payday', icon: markRaw(Wallet01), accent: 'var(--primary-color)' },
  { key: 'crypto', label: 'Crypto', href: '#crypto', icon: markRaw(BitcoinCircle), accent: 'hsl(var(--amber-500))' },
  { key: 'net-worth', label: 'Net worth', href: '#net-worth', icon: markRaw(PiggyBank), accent: 'hsl(var(--emerald-500))' },
  { key: 'retirement', label: 'Retirement', href: '#retirement', icon: markRaw(Beach), accent: 'hsl(var(--sky-500))' },
]

// The stories don't navigate: a click on a tile makes it the current app, as
// arriving there would. Storybook's frame would otherwise follow the link.
const pickFromLink = current => event => {
  const link = event.target.closest('.ep-app-menu__tile[href]')
  if (!link) return
  event.preventDefault()
  current.value = link.hash.slice(1)
}

export default {
  title: 'Components/App Menu',
  component: EpAppMenu,
  decorators: [withCssProps('app-menu'), paddedBg],
  argTypes: {
    layout: {
      name: 'Layout',
      options: ['grid', 'list'],
      control: { type: 'radio' },
    },
    columns: {
      name: 'Columns',
      control: { type: 'number', min: 1, max: 6 },
      if: { arg: 'layout', eq: 'grid' },
    },
    current: {
      name: 'Current app',
      control: { type: 'text' },
    },
    label: {
      name: 'Label',
      control: { type: 'text' },
    },
    alignRight: {
      name: 'Align right',
      control: { type: 'boolean' },
    },
    disabledLabel: {
      name: 'Disabled label',
      control: { type: 'text' },
    },
    items: {
      table: { disable: true },
    },
    ...cssPropArgTypes('app-menu'),
  },
  args: {
    layout: 'grid',
    columns: 2,
    current: 'crypto',
    label: 'Apps',
    alignRight: false,
    disabledLabel: 'Coming soon',
  },
}

const render = items => args => ({
  components: { EpAppMenu },
  setup() {
    const current = ref(args.current)
    watch(() => args.current, value => { current.value = value })
    return { args, items, current, onClick: pickFromLink(current) }
  },
  template: `
    <div @click.capture="onClick">
      <ep-app-menu
        v-bind="args"
        :items="items"
        :current="current"
      />
    </div>
  `,
})

// Four apps, two across, each in its own color.
export const AppMenu = render(apps())

// The same apps as rows, [ icon  label ], read top to bottom.
export const List = render(apps())
List.args = { layout: 'list' }

// One color for every app, three across, and one that isn't live yet:
// dimmed, not linked, and announced as coming soon.
export const PrimaryOnly = render([
  { key: 'schedule', label: 'Schedule', href: '#schedule', icon: markRaw(Wallet01) },
  { key: 'bracket', label: 'Bracket', href: '#bracket', icon: markRaw(BitcoinCircle) },
  { key: 'season', label: 'Season', href: '#season', icon: markRaw(PiggyBank) },
  { key: 'rankings', label: 'Rankings', href: '#rankings', icon: markRaw(Beach), disabled: true },
])
PrimaryOnly.args = { columns: 3, current: 'schedule' }

// The #icon slot takes any icon, here a hand-drawn SVG per app.
export const CustomIcons = args => ({
  components: { EpAppMenu },
  setup() {
    const current = ref(args.current)
    watch(() => args.current, value => { current.value = value })
    const items = [
      { key: 'schedule', label: 'Schedule', href: '#schedule' },
      { key: 'bracket', label: 'Bracket', href: '#bracket' },
      { key: 'season', label: 'Season', href: '#season' },
    ]
    return { args, items, current, onClick: pickFromLink(current) }
  },
  template: `
    <div @click.capture="onClick">
      <ep-app-menu
        v-bind="args"
        :items="items"
        :current="current"
      >
        <template #icon="{ item }">
          <svg viewBox="0 0 32 32" fill="currentColor">
            <g v-if="item.key === 'schedule'">
              <rect x="6" y="7" width="5" height="18" rx="1.5" />
              <rect x="13.5" y="7" width="5" height="12" rx="1.5" />
              <rect x="21" y="7" width="5" height="15" rx="1.5" />
            </g>
            <g v-else-if="item.key === 'bracket'">
              <rect x="5" y="7" width="9" height="4" rx="1.5" />
              <rect x="5" y="21" width="9" height="4" rx="1.5" />
              <rect x="18" y="14" width="9" height="4" rx="1.5" />
            </g>
            <g v-else>
              <rect x="6" y="7" width="20" height="4" rx="1.5" />
              <rect x="6" y="14" width="20" height="4" rx="1.5" />
              <rect x="6" y="21" width="12" height="4" rx="1.5" />
            </g>
          </svg>
        </template>
      </ep-app-menu>
    </div>
  `,
})
CustomIcons.args = { columns: 3, current: 'bracket' }

// The #trigger slot replaces the default ⋯ button. Bind its attrs and on to
// the element that opens the menu.
export const CustomTrigger = args => ({
  components: { EpAppMenu, EpButton },
  setup() {
    const current = ref(args.current)
    watch(() => args.current, value => { current.value = value })
    return { args, items: apps(), current, onClick: pickFromLink(current) }
  },
  template: `
    <div @click.capture="onClick">
      <ep-app-menu
        v-bind="args"
        :items="items"
        :current="current"
      >
        <template #trigger="{ attrs, on }">
          <ep-button
            class="ep-button-var--secondary"
            v-bind="attrs"
            v-on="on"
          >
            Switch app
          </ep-button>
        </template>
      </ep-app-menu>
    </div>
  `,
})
