import {
  EpButton,
  EpCommand,
  EpCommandDialog,
  EpInput,
} from '@ericpitcock/epicenter-components-vue'
import Add01 from '@ericpitcock/epicenter-icons-vue/Add01'
import ChefHat from '@ericpitcock/epicenter-icons-vue/ChefHat'
import ComputerSettings from '@ericpitcock/epicenter-icons-vue/ComputerSettings'
import Home01 from '@ericpitcock/epicenter-icons-vue/Home01'
import LeftToRightListBullet from '@ericpitcock/epicenter-icons-vue/LeftToRightListBullet'
import Link01 from '@ericpitcock/epicenter-icons-vue/Link01'
import Moon02 from '@ericpitcock/epicenter-icons-vue/Moon02'
import PaintBrush01 from '@ericpitcock/epicenter-icons-vue/PaintBrush01'
import Search01 from '@ericpitcock/epicenter-icons-vue/Search01'
import Settings01 from '@ericpitcock/epicenter-icons-vue/Settings01'
import Star from '@ericpitcock/epicenter-icons-vue/Star'
import Sun01 from '@ericpitcock/epicenter-icons-vue/Sun01'
import { cssPropArgTypes, withCssProps } from '@sb/helpers/cssProperties.js'
import { centeredBg } from '@sb/helpers/decorators.js'
import { action } from 'storybook/actions'
import { fn } from 'storybook/test'
import { computed, markRaw, ref } from 'vue'

import {
  demoGroups,
  dialogTransitionRule,
  dialogTransitions,
  fakeSearch,
  scopes,
  startsWithFilter,
} from '../../../../storybook-shared/command-demo.js'

const icons = Object.fromEntries(
  Object.entries({
    add: Add01,
    computer: ComputerSettings,
    home: Home01,
    link: Link01,
    list: LeftToRightListBullet,
    moon: Moon02,
    paint: PaintBrush01,
    search: Search01,
    settings: Settings01,
    star: Star,
    sun: Sun01,
  }).map(([key, icon]) => [key, markRaw(icon)]),
)

// Item actions report to the Actions panel.
const groups = demoGroups(icons, action('item action'))

const logNavigate = action('navigate')

// Its `filter` arg would collide with the `filter` prop; Transition covers it.
const dialogCssProps = { except: ['--ep-command-dialog-filter'] }

const behavior = { category: 'Behavior' }
const content = { category: 'Content' }
const events = { category: 'Events' }

export default {
  title: 'Components/Command',
  component: EpCommandDialog,
  subcomponents: { EpCommand },
  decorators: [
    withCssProps('command'),
    withCssProps('command-dialog', dialogCssProps),
    centeredBg,
  ],
  parameters: {
    docs: { story: { inline: false, iframeHeight: 600 } },
  },
  argTypes: {
    placeholder: { control: 'text', table: content },
    emptyText: { control: 'text', table: content },
    label: {
      control: 'text',
      description: 'Accessible name for the dialog, input and list',
      table: content,
    },
    scopes: {
      control: 'object',
      description: 'Footer chips (Tab) and prefixes; [] for global search only',
      table: content,
    },
    recents: {
      control: 'object',
      description: 'Remove to turn recents off',
      table: content,
    },
    hotkey: {
      control: 'text',
      description: 'Toggles the dialog from anywhere; empty turns it off',
      table: behavior,
    },
    transition: {
      control: 'radio',
      options: Object.keys(dialogTransitions),
      description:
        'How the panel opens. Story only: sets the `--ep-command-dialog-*` start values',
      table: behavior,
    },
    backdropClose: { control: 'boolean', table: behavior },
    minQueryLength: { control: { type: 'number', min: 1 }, table: behavior },
    shouldFilter: { control: 'boolean', table: behavior },
    filter: {
      control: 'select',
      options: ['built-in fuzzy', 'starts with'],
      mapping: { 'built-in fuzzy': undefined, 'starts with': startsWithFilter },
      table: behavior,
    },
    search: {
      control: 'select',
      options: ['fake server', 'none'],
      mapping: { 'fake server': fakeSearch, none: undefined },
      description: 'Try “grace” or “al”: people come from a 400 ms server',
      table: behavior,
    },
    searchDebounce: { control: { type: 'number', min: 0 }, table: behavior },
    navigate: {
      control: 'select',
      options: ['router', 'log'],
      mapping: { router: undefined, log: logNavigate },
      table: behavior,
    },
    onSelect: { table: events },
    onClose: { table: events },
    onPageChange: { table: events },
    onViewChange: { table: events },
    ...cssPropArgTypes('command'),
    ...cssPropArgTypes('command-dialog', dialogCssProps),
  },
  args: {
    placeholder: 'Type a command or search…',
    emptyText: 'No results',
    label: 'Command palette',
    scopes,
    recents: { storageKey: 'ep-command-story-recents', limit: 4, label: 'Recent' },
    hotkey: 'mod+k',
    transition: 'Spring',
    backdropClose: true,
    minQueryLength: 1,
    shouldFilter: true,
    filter: 'built-in fuzzy',
    search: 'fake server',
    searchDebounce: 200,
    navigate: 'router',
    onSelect: fn(),
    onClose: fn(),
    onPageChange: fn(),
    onViewChange: fn(),
  },
}

export const Command = args => ({
  components: {
    ChefHat,
    EpButton,
    EpCommandDialog,
    EpInput,
    Search01,
    Star,
  },
  setup() {
    const open = ref(false)
    const recipe = ref('')
    const url = ref('')
    // Template refs unwrap, so views name their field instead of passing it.
    const fields = { recipe, url }
    const save = (ctx, label, field) => {
      ctx.setAction({
        label,
        run: () => {
          action(label)(fields[field].value)
          fields[field].value = ''
          ctx.close()
        },
      })
    }
    const commandArgs = computed(() =>
      Object.fromEntries(
        Object.entries(args).filter(([key]) => key !== 'transition'),
      ),
    )
    const transitionRule = computed(() =>
      dialogTransitionRule(args.transition),
    )
    return { commandArgs, groups, open, recipe, save, transitionRule, url }
  },
  template: `
    <ep-button @click="open = true">
      Open command palette
    </ep-button>
    <component is="style">{{ transitionRule }}</component>
    <ep-command-dialog
      v-model:open="open"
      v-bind="commandArgs"
      :groups="groups"
    >
      <template #input-icon>
        <search01 />
      </template>
      <template #brand>
        <chef-hat />
      </template>
      <template #item-trailing="{ item }">
        <star
          v-if="item.data?.favorite"
          style="--ep-icon-width: 1.4rem; --ep-icon-height: 1.4rem; fill: currentColor;"
        />
      </template>
      <template #view-add-recipe="ctx">
        <textarea
          v-model="recipe"
          rows="8"
          placeholder="Paste a recipe…"
          style="width: 100%; font: inherit; background: transparent; color: inherit;"
          @vue:mounted="save(ctx, 'Format recipe', 'recipe')"
        />
      </template>
      <template #view-add-link="ctx">
        <ep-input
          v-model="url"
          label="Link"
          placeholder="https://"
          @vue:mounted="save(ctx, 'Save link', 'url')"
        />
      </template>
    </ep-command-dialog>
  `,
})
