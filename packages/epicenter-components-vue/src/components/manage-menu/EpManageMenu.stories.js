import { EpButton, EpInput, EpManageMenu, EpOverlay, EpToast } from '@ericpitcock/epicenter-components-vue'
import { cssPropArgTypes, withCssProps } from '@sb/helpers/cssProperties.js'
import { paddedBg } from '@sb/helpers/decorators.js'
import { computed, ref } from 'vue'

export default {
  title: 'Components/Manage Menu',
  component: EpManageMenu,
  decorators: [withCssProps('manage-menu'), paddedBg],
  argTypes: {
    label: {
      name: 'Label',
      control: { type: 'text' },
    },
    size: {
      name: 'Size',
      options: ['small', 'default', 'large', 'xlarge'],
      control: { type: 'radio' },
    },
    indicator: {
      name: 'Indicator',
      control: { type: 'boolean' },
    },
    disabled: {
      name: 'Disabled',
      control: { type: 'boolean' },
    },
    creatable: {
      name: 'Creatable',
      control: { type: 'boolean' },
    },
    options: {
      table: { disable: true },
    },
    actions: {
      table: { disable: true },
    },
    ...cssPropArgTypes('manage-menu'),
  },
  args: {
    label: 'Workspace',
    size: 'large',
    indicator: false,
    disabled: false,
    creatable: true,
  },
}

const workspaces = () => [
  { value: 1, label: 'Personal' },
  { value: 2, label: 'Client work' },
  { value: 3, label: 'Side projects' },
  { value: 4, label: 'Archive 2025' },
]

// Pick from the menu, or create with New…. The ⋯ menus are empty until the
// consumer gives them actions; this story wires the usual three — copy link,
// rename and delete — the way an app would: the menu reports which action was
// chosen for which option, and the app runs it with its own dialogs and toast.
export const ManageMenu = args => ({
  components: { EpButton, EpInput, EpManageMenu, EpOverlay, EpToast },
  setup() {
    let nextId = 5
    const options = ref(workspaces())
    const selected = ref(1)
    const noun = computed(() => args.label.toLowerCase())

    const actions = computed(() => [
      { key: 'copy-link', label: `Copy link to ${noun.value}` },
      { key: 'rename', label: 'Rename…' },
      // The last option is never deleted, so the menu always names one.
      { key: 'delete', label: 'Delete…', disabled: () => options.value.length < 2 },
    ])

    const target = ref(null)
    const renameOpen = ref(false)
    const deleteOpen = ref(false)
    const toastOpen = ref(false)
    const draft = ref('')

    const onCreate = label => {
      const option = { value: nextId++, label }
      options.value = [...options.value, option]
      selected.value = option.value
    }

    const onAction = (key, option) => {
      target.value = option
      if (key === 'copy-link') {
        navigator.clipboard?.writeText(`https://example.com/workspaces/${option.value}`).catch(() => {})
        toastOpen.value = true
      } else if (key === 'rename') {
        draft.value = option.label
        renameOpen.value = true
      } else if (key === 'delete') {
        deleteOpen.value = true
      }
    }

    const onRename = () => {
      const label = draft.value.trim()
      renameOpen.value = false
      if (!label) return
      options.value = options.value.map(o => (o.value === target.value.value ? { ...o, label } : o))
    }

    // Deleting the selected option selects its neighbour first, so the menu
    // never names an option that no longer exists.
    const onDelete = () => {
      deleteOpen.value = false
      const index = options.value.findIndex(o => o.value === target.value.value)
      if (selected.value === target.value.value) {
        selected.value = (options.value[index - 1] ?? options.value[index + 1]).value
      }
      options.value = options.value.filter(o => o.value !== target.value.value)
    }

    return {
      actions,
      args,
      deleteOpen,
      draft,
      noun,
      onAction,
      onCreate,
      onDelete,
      onRename,
      options,
      renameOpen,
      selected,
      target,
      toastOpen,
    }
  },
  template: `
    <ep-manage-menu
      v-bind="args"
      v-model="selected"
      :options="options"
      :actions="actions"
      @create="onCreate"
      @action="onAction"
    />

    <ep-overlay v-model="renameOpen">
      <template #header>
        <h2>Rename {{ noun }}</h2>
      </template>
      <ep-input
        v-model="draft"
        label="Name"
        autocomplete="off"
        data-1p-ignore
        data-lpignore="true"
        @keydown.enter.prevent="draft.trim() && onRename()"
      />
      <template #footer>
        <ep-button class="ep-button-var--secondary" @click="renameOpen = false">Cancel</ep-button>
        <ep-button class="ep-button-var--primary" :disabled="!draft.trim()" @click="onRename">Save</ep-button>
      </template>
    </ep-overlay>

    <ep-overlay v-model="deleteOpen">
      <template #header>
        <h2>Delete {{ noun }}?</h2>
      </template>
      <p>“{{ target?.label }}” and everything in it will be removed. This can’t be undone.</p>
      <template #footer>
        <ep-button class="ep-button-var--secondary" autofocus @click="deleteOpen = false">Cancel</ep-button>
        <ep-button class="ep-button-var--danger" @click="onDelete">Delete</ep-button>
      </template>
    </ep-overlay>

    <ep-toast
      v-model="toastOpen"
      placement="bottom-center"
      :dismissible="false"
      :duration="2000"
    >
      Link to “{{ target?.label }}” copied
    </ep-toast>
  `,
})

// Any actions, in any order, split into groups with 'divider'. `disabled` can
// be a function of the option. Each choice is logged below the menu.
export const CustomActions = args => ({
  components: { EpManageMenu },
  setup() {
    const options = ref(workspaces())
    const selected = ref(1)
    const log = ref('Choose an action')

    const actions = [
      { key: 'open', label: 'Open in new tab' },
      { key: 'duplicate', label: 'Duplicate' },
      'divider',
      { key: 'archive', label: 'Archive', disabled: option => option.label.startsWith('Archive') },
      { key: 'share', label: 'Share…', disabled: true },
    ]

    const onAction = (key, option) => {
      log.value = `${key} → ${option.label}`
    }

    return { actions, args, log, onAction, options, selected }
  },
  template: `
    <div style="display: flex; flex-direction: column; gap: 1.6rem; align-items: flex-start">
      <ep-manage-menu
        v-bind="args"
        v-model="selected"
        :options="options"
        :actions="actions"
        :creatable="false"
        @action="onAction"
      />
      <code>{{ log }}</code>
    </div>
  `,
})

// With no actions, the picker stands alone.
export const PickerOnly = args => ({
  components: { EpManageMenu },
  setup() {
    const options = ref(workspaces())
    const selected = ref(1)
    return { args, options, selected }
  },
  template: `
    <ep-manage-menu
      v-bind="args"
      v-model="selected"
      :options="options"
      :creatable="false"
    />
  `,
})
