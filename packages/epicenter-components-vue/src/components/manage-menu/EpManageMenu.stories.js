import { EpButton, EpInput, EpManageMenu, EpDialog, EpToast } from '@ericpitcock/epicenter-components-vue'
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
    variant: {
      name: 'Variant',
      options: ['primary', 'secondary'],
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
    bulkSelect: {
      name: 'Bulk select',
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
    variant: 'primary',
    indicator: false,
    disabled: false,
    creatable: true,
    bulkSelect: false,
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
  components: { EpButton, EpInput, EpManageMenu, EpDialog, EpToast },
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

    // An action always gets a list; a ⋯ menu gives it one option.
    const onAction = (key, [option]) => {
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

    <ep-dialog v-model="renameOpen">
      <template #header>
        <h2>Rename {{ noun }}</h2>
      </template>
      <ep-input
        v-model="draft"
        label="Name"
        @keydown.enter.prevent="draft.trim() && onRename()"
      />
      <template #footer>
        <ep-button class="ep-button-var--secondary" @click="renameOpen = false">Cancel</ep-button>
        <ep-button class="ep-button-var--primary" :disabled="!draft.trim()" @click="onRename">Save</ep-button>
      </template>
    </ep-dialog>

    <ep-dialog v-model="deleteOpen">
      <template #header>
        <h2>Delete {{ noun }}?</h2>
      </template>
      <p>“{{ target?.label }}” and everything in it will be removed. This can’t be undone.</p>
      <template #footer>
        <ep-button class="ep-button-var--secondary" autofocus @click="deleteOpen = false">Cancel</ep-button>
        <ep-button class="ep-button-var--danger" @click="onDelete">Delete</ep-button>
      </template>
    </ep-dialog>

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
    const log = ref('')

    const actions = [
      { key: 'open', label: 'Open in new tab' },
      { key: 'duplicate', label: 'Duplicate' },
      'divider',
      { key: 'archive', label: 'Archive', disabled: option => option.label.startsWith('Archive') },
      { key: 'share', label: 'Share…', disabled: true },
    ]

    const onAction = (key, [option]) => {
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
      <code v-if="log">{{ log }}</code>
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

// Bulk select. Select in the picker checks several options at once, and
// Actions runs any action marked `bulk` on all of them. The action gets the
// checked options it isn't disabled for: Archive skips options already
// archived, and its count says how many it will act on. The selected option
// can't be checked. Rename stays one at a time, in the ⋯ menus only. Select
// and the bulk actions sit at the top of the panel; New… keeps the bottom.
export const BulkSelection = args => ({
  components: { EpButton, EpManageMenu, EpDialog },
  setup() {
    const options = ref([
      { value: 1, label: 'Personal' },
      { value: 2, label: 'Client work' },
      { value: 3, label: 'Side projects' },
      { value: 4, label: 'Archive 2024' },
      { value: 5, label: 'Archive 2025' },
      { value: 6, label: 'Scratch' },
    ])
    let nextId = 7
    const selected = ref(1)
    const archived = ref([4, 5])
    const log = ref('')
    const targets = ref([])
    const deleteOpen = ref(false)

    const deleteTitle = computed(() =>
      targets.value.length === 1 ? 'Delete workspace?' : `Delete ${targets.value.length} workspaces?`)
    const deleteBody = computed(() => {
      const names = targets.value.map(option => `“${option.label}”`).join(', ')
      const them = targets.value.length === 1 ? 'it' : 'them'
      return `${names} and everything in ${them} will be removed. This can’t be undone.`
    })

    const actions = computed(() => [
      { key: 'rename', label: 'Rename…' },
      { key: 'export', label: 'Export', bulk: true },
      { key: 'archive', label: 'Archive', bulk: true, disabled: option => archived.value.includes(option.value) },
      'divider',
      { key: 'delete', label: 'Delete…', bulk: true },
    ])

    const onAction = (key, list) => {
      log.value = `${key} → ${list.map(option => option.label).join(', ')}`
      if (key === 'archive') {
        archived.value = [...archived.value, ...list.map(option => option.value)]
      } else if (key === 'delete') {
        targets.value = list
        deleteOpen.value = true
      }
    }

    const onCreate = label => {
      const option = { value: nextId++, label }
      options.value = [...options.value, option]
      selected.value = option.value
    }

    // A ⋯ menu can delete the selected option, which selects a neighbour first.
    const onDelete = () => {
      deleteOpen.value = false
      const values = targets.value.map(option => option.value)
      const remaining = options.value.filter(o => !values.includes(o.value))
      if (!remaining.length) return
      if (values.includes(selected.value)) selected.value = remaining[0].value
      options.value = remaining
    }

    return { actions, args, deleteBody, deleteOpen, deleteTitle, log, onAction, onCreate, onDelete, options, selected }
  },
  template: `
    <div style="display: flex; flex-direction: column; gap: 1.6rem; align-items: flex-start">
      <ep-manage-menu
        v-bind="args"
        v-model="selected"
        :options="options"
        :actions="actions"
        @action="onAction"
        @create="onCreate"
      />
      <code v-if="log">{{ log }}</code>
    </div>

    <ep-dialog v-model="deleteOpen">
      <template #header>
        <h2>{{ deleteTitle }}</h2>
      </template>
      <p>{{ deleteBody }}</p>
      <template #footer>
        <ep-button class="ep-button-var--secondary" autofocus @click="deleteOpen = false">Cancel</ep-button>
        <ep-button class="ep-button-var--danger" @click="onDelete">Delete</ep-button>
      </template>
    </ep-dialog>
  `,
})
BulkSelection.args = {
  bulkSelect: true,
}

// More options than the viewport can show. The panel stops at the viewport's
// edge and the options scroll inside it; New… stays in view at the bottom. It
// opens with the selected option in view.
export const Overflow = args => ({
  components: { EpManageMenu },
  setup() {
    const options = ref(Array.from({ length: 60 }, (_, index) => ({
      value: index + 1,
      label: `Workspace ${index + 1}`,
    })))
    const selected = ref(40)

    const actions = [
      { key: 'rename', label: 'Rename…' },
      { key: 'export', label: 'Export', bulk: true },
      { key: 'delete', label: 'Delete…', bulk: true },
    ]

    const onCreate = label => {
      const option = { value: options.value.length + 1, label }
      options.value = [...options.value, option]
      selected.value = option.value
    }

    return { actions, args, onCreate, options, selected }
  },
  template: `
    <ep-manage-menu
      v-bind="args"
      v-model="selected"
      :options="options"
      :actions="actions"
      @create="onCreate"
    />
  `,
})
