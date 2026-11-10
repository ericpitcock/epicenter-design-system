import {
  EpButton,
  EpCommand,
  EpCommandDialog,
  EpInput,
  EpKbd,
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
import { paddedBg } from '@sb/helpers/decorators.js'
import { markRaw, ref } from 'vue'

import {
  basicGroups,
  fakeSearch,
  largeGroups,
  nestedGroups,
  recipeItems,
  scopes,
  sousChefGroups,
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

// Every story shows what the last selection did, under the palette.
const useLog = () => {
  const last = ref('Nothing yet')
  const log = message => {
    last.value = message
  }
  return { last, log }
}

const logTemplate = `
  <p style="margin-top: var(--space--5); color: var(--text-color--subtle);">
    Last action: {{ last }}
  </p>
`

export default {
  title: 'Components/Command',
  component: EpCommand,
  decorators: [withCssProps('command'), paddedBg],
  argTypes: {
    placeholder: { control: 'text' },
    emptyText: { control: 'text' },
    minQueryLength: { control: { type: 'number', min: 1 } },
    shouldFilter: { control: 'boolean' },
    ...cssPropArgTypes('command'),
  },
  args: {
    placeholder: 'Type a command or search…',
    emptyText: 'No results',
    minQueryLength: 1,
    shouldFilter: true,
  },
}

export const Inline = args => ({
  components: { EpCommand },
  setup() {
    const { last, log } = useLog()
    const groups = basicGroups(icons, log)
    const onSelect = item => log(`Selected “${item.label}”`)
    return { args, groups, last, onSelect }
  },
  template: `
    <ep-command
      v-bind="args"
      :groups="groups"
      @select="onSelect"
    />
    ${logTemplate}
  `,
})

export const Dialog = args => ({
  components: { EpButton, EpCommandDialog, EpKbd, Search01 },
  setup() {
    const { last, log } = useLog()
    const open = ref(false)
    const groups = [...basicGroups(icons, log), ...nestedGroups(icons, log)]
    return { args, groups, last, open }
  },
  template: `
    <ep-button @click="open = true">
      Open command palette
    </ep-button>
    <p style="margin-top: var(--space--3); color: var(--text-color--subtle);">
      Or press <ep-kbd :keys="['mod', 'k']" /> anywhere.
    </p>
    <ep-command-dialog
      v-model:open="open"
      v-bind="args"
      :groups="groups"
    >
      <template #input-icon>
        <search01 />
      </template>
    </ep-command-dialog>
    ${logTemplate}
  `,
})

Dialog.parameters = { docs: { story: { inline: false, iframeHeight: 500 } } }

export const Scopes = args => ({
  components: { EpCommand },
  setup() {
    const { last, log } = useLog()
    const groups = sousChefGroups(icons, log)
    const query = ref('')
    const scope = ref(null)
    return { args, groups, last, query, scope, scopes }
  },
  template: `
    <p style="margin-bottom: var(--space--4); color: var(--text-color--subtle);">
      Type to search everything, then press Tab to cycle the chips. Or start
      with <code>#</code> for recipes, <code>@</code> for links,
      <code>&gt;</code> for commands. Backspace on an empty query leaves the
      scope.
    </p>
    <ep-command
      v-model:query="query"
      v-model:scope="scope"
      v-bind="args"
      :groups="groups"
      :scopes="scopes"
    />
    <p style="margin-top: var(--space--5); color: var(--text-color--subtle);">
      query: “{{ query }}” · scope: {{ scope ?? 'none' }}
    </p>
    ${logTemplate}
  `,
})

export const NestedPages = args => ({
  components: { EpCommand },
  setup() {
    const { last, log } = useLog()
    const groups = nestedGroups(icons, log)
    return { args, groups, last }
  },
  template: `
    <ep-command
      v-bind="args"
      :groups="groups"
    />
    ${logTemplate}
  `,
})

export const AsyncSearch = args => ({
  components: { EpCommand },
  setup() {
    const { last, log } = useLog()
    const groups = basicGroups(icons, log)
    const onSelect = item => log(`Selected “${item.label}”`)
    return { args, fakeSearch, groups, last, onSelect }
  },
  template: `
    <p style="margin-bottom: var(--space--4); color: var(--text-color--subtle);">
      Local commands filter instantly; people come from a fake 400 ms server.
      Try “grace” or “al”. Type fast: only the latest response lands.
    </p>
    <ep-command
      v-bind="args"
      :groups="groups"
      :search="fakeSearch"
      @select="onSelect"
    />
    ${logTemplate}
  `,
})

export const SearchOnlyGroup = args => ({
  components: { EpCommand },
  setup() {
    const { last, log } = useLog()
    const groups = largeGroups()
    const onSelect = item => log(`Selected “${item.label}”`)
    return { args, groups, last, onSelect }
  },
  template: `
    <ep-command
      v-bind="args"
      :groups="groups"
      @select="onSelect"
    />
    ${logTemplate}
  `,
})

SearchOnlyGroup.args = { placeholder: 'Search 5,000 recipes…' }

export const CustomView = args => ({
  components: { EpCommand, EpInput },
  setup() {
    const { last, log } = useLog()
    const title = ref('')
    const groups = [
      {
        id: 'actions',
        items: [
          {
            id: 'add-link',
            label: 'Add link',
            icon: icons.link,
            view: 'add-link',
            viewCompact: true,
          },
          {
            id: 'rename',
            label: 'Rename project',
            icon: icons.settings,
            view: 'rename',
            viewTitle: 'Rename “Epicenter”',
            viewCompact: true,
          },
        ],
      },
    ]
    const bindSave = (ctx, verb) => {
      ctx.setAction({
        label: 'Save',
        run: () => {
          log(`${verb}: ${title.value || '(empty)'}`)
          title.value = ''
          ctx.close()
        },
      })
    }
    return { args, bindSave, groups, last, title }
  },
  template: `
    <ep-command
      v-bind="args"
      :groups="groups"
    >
      <template #view-add-link="ctx">
        <form
          style="display: grid; gap: var(--space--3);"
          @submit.prevent="ctx.close()"
          @vue:mounted="bindSave(ctx, 'Added link')"
        >
          <ep-input
            v-model="title"
            label="URL"
            placeholder="https://"
          />
          <p style="color: var(--text-color--subtle);">
            ⌘↵ or the footer button saves. Esc goes back.
          </p>
        </form>
      </template>
      <template #view-rename="ctx">
        <div @vue:mounted="bindSave(ctx, 'Renamed')">
          <ep-input
            v-model="title"
            label="Name"
          />
        </div>
      </template>
    </ep-command>
    ${logTemplate}
  `,
})

export const Recents = args => ({
  components: { EpButton, EpCommand },
  setup() {
    const { last, log } = useLog()
    const command = ref(null)
    const groups = [
      {
        id: 'recipes',
        label: 'Recipes',
        items: recipeItems().map(item => ({
          ...item,
          to: undefined,
          onSelect: () => log(`Opened ${item.label}`),
          closeOnSelect: false,
        })),
      },
    ]
    const recents = { storageKey: 'ep-command-story-recents', limit: 4 }
    return { args, command, groups, last, recents }
  },
  template: `
    <p style="margin-bottom: var(--space--4); color: var(--text-color--subtle);">
      Choose a few recipes; they appear under Recent, and survive a reload.
    </p>
    <ep-command
      ref="command"
      v-bind="args"
      :groups="groups"
      :recents="recents"
    />
    <ep-button
      style="margin-top: var(--space--4);"
      @click="command.clearRecents()"
    >
      Clear recents
    </ep-button>
    ${logTemplate}
  `,
})

export const SousChef = args => ({
  components: { ChefHat, EpCommand, EpInput, Star },
  setup() {
    const { last, log } = useLog()
    const groups = sousChefGroups(icons, log)
    const pasted = ref('')
    const url = ref('')
    return { args, groups, last, log, pasted, scopes, url }
  },
  template: `
    <ep-command
      v-bind="args"
      :groups="groups"
      :scopes="scopes"
      :min-query-length="2"
      @select="item => log(item.label)"
    >
      <template #brand>
        <chef-hat />
      </template>
      <template #item-trailing="{ item }">
        <star
          v-if="item.data?.favorite"
          style="--ep-icon-size: 1.4rem; fill: currentColor;"
        />
      </template>
      <template #view-add-recipe="ctx">
        <textarea
          v-model="pasted"
          rows="8"
          placeholder="Paste a recipe…"
          style="width: 100%; font: inherit; background: transparent; color: inherit;"
          @vue:mounted="ctx.setAction({ label: 'Format recipe', run: () => ctx.close() })"
        />
      </template>
      <template #view-add-link="ctx">
        <ep-input
          v-model="url"
          label="Link"
          placeholder="https://"
          @vue:mounted="ctx.setAction({ label: 'Save link', run: () => ctx.close() })"
        />
      </template>
    </ep-command>
    ${logTemplate}
  `,
})

SousChef.args = { placeholder: 'Search…' }
