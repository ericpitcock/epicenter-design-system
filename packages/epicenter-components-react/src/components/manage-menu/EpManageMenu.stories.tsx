import { EpButton, EpInput, EpManageMenu, EpOverlay, EpToast } from '@ericpitcock/epicenter-components-react'
import type { ManageMenuAction, ManageMenuOption } from '@ericpitcock/epicenter-components-react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { paddedBg } from '../../../storybook/helpers/decorators'

const meta: Meta<typeof EpManageMenu> = {
  title: 'Components/Manage Menu',
  component: EpManageMenu,
  decorators: [paddedBg],
  argTypes: {
    label: { name: 'Label', control: 'text' },
    size: { name: 'Size', control: 'radio', options: ['small', 'default', 'large', 'xlarge'] },
    indicator: { name: 'Indicator', control: 'boolean' },
    disabled: { name: 'Disabled', control: 'boolean' },
    creatable: { name: 'Creatable', control: 'boolean' },
    options: { table: { disable: true } },
    actions: { table: { disable: true } },
    value: { table: { disable: true } },
  },
  args: {
    label: 'Workspace',
    size: 'large',
    indicator: false,
    disabled: false,
    creatable: true,
  },
}

export default meta
type Story = StoryObj<typeof EpManageMenu>

const workspaces = (): ManageMenuOption[] => [
  { value: 1, label: 'Personal' },
  { value: 2, label: 'Client work' },
  { value: 3, label: 'Side projects' },
  { value: 4, label: 'Archive 2025' },
]

// Pick from the menu, or create with New…. The ⋯ menus are empty until the
// consumer gives them actions; this story wires the usual three — copy link,
// rename and delete — the way an app would: the menu reports which action was
// chosen for which option, and the app runs it with its own dialogs and toast.
export const ManageMenu: Story = {
  render: function Render(args) {
    const [options, setOptions] = useState(workspaces)
    const [selected, setSelected] = useState<string | number>(1)
    const [nextId, setNextId] = useState(5)
    const [target, setTarget] = useState<ManageMenuOption | null>(null)
    const [renameOpen, setRenameOpen] = useState(false)
    const [deleteOpen, setDeleteOpen] = useState(false)
    const [toastOpen, setToastOpen] = useState(false)
    const [draft, setDraft] = useState('')
    const noun = (args.label ?? 'Workspace').toLowerCase()

    const actions: ManageMenuAction[] = [
      { key: 'copy-link', label: `Copy link to ${noun}` },
      { key: 'rename', label: 'Rename…' },
      // The last option is never deleted, so the menu always names one.
      { key: 'delete', label: 'Delete…', disabled: () => options.length < 2 },
    ]

    const onCreate = (label: string) => {
      setOptions([...options, { value: nextId, label }])
      setSelected(nextId)
      setNextId(nextId + 1)
    }

    const onAction = (key: string, option: ManageMenuOption) => {
      setTarget(option)
      if (key === 'copy-link') {
        navigator.clipboard?.writeText(`https://example.com/workspaces/${option.value}`).catch(() => {})
        setToastOpen(true)
      } else if (key === 'rename') {
        setDraft(option.label)
        setRenameOpen(true)
      } else if (key === 'delete') {
        setDeleteOpen(true)
      }
    }

    const onRename = () => {
      const label = draft.trim()
      setRenameOpen(false)
      if (!label || !target) return
      setOptions(options.map(o => (o.value === target.value ? { ...o, label } : o)))
    }

    // Deleting the selected option selects its neighbour first, so the menu
    // never names an option that no longer exists.
    const onDelete = () => {
      setDeleteOpen(false)
      if (!target) return
      const index = options.findIndex(o => o.value === target.value)
      if (selected === target.value) {
        setSelected((options[index - 1] ?? options[index + 1]).value)
      }
      setOptions(options.filter(o => o.value !== target.value))
    }

    return (
      <>
        <EpManageMenu
          {...args}
          value={selected}
          onChange={setSelected}
          options={options}
          actions={actions}
          onCreate={onCreate}
          onAction={onAction}
        />

        <EpOverlay
          visible={renameOpen}
          onClose={() => setRenameOpen(false)}
          header={<h2>Rename {noun}</h2>}
          footer={(
            <>
              <EpButton className="ep-button-var--secondary" onClick={() => setRenameOpen(false)}>Cancel</EpButton>
              <EpButton className="ep-button-var--primary" disabled={!draft.trim()} onClick={onRename}>Save</EpButton>
            </>
          )}
        >
          <EpInput
            value={draft}
            onChange={setDraft}
            label="Name"
            autoComplete="off"
            data-1p-ignore
            data-lpignore="true"
            onKeyDownCapture={event => {
              if (event.key !== 'Enter') return
              event.preventDefault()
              if (draft.trim()) onRename()
            }}
          />
        </EpOverlay>

        <EpOverlay
          visible={deleteOpen}
          onClose={() => setDeleteOpen(false)}
          header={<h2>Delete {noun}?</h2>}
          footer={(
            <>
              <EpButton className="ep-button-var--secondary" autoFocus onClick={() => setDeleteOpen(false)}>Cancel</EpButton>
              <EpButton className="ep-button-var--danger" onClick={onDelete}>Delete</EpButton>
            </>
          )}
        >
          <p>“{target?.label}” and everything in it will be removed. This can’t be undone.</p>
        </EpOverlay>

        <EpToast
          visible={toastOpen}
          onClose={() => setToastOpen(false)}
          placement="bottom-center"
          dismissible={false}
          duration={2000}
        >
          Link to “{target?.label}” copied
        </EpToast>
      </>
    )
  },
}

// Any actions, in any order, split into groups with 'divider'. `disabled` can
// be a function of the option. Each choice is logged below the menu.
export const CustomActions: Story = {
  render: function Render(args) {
    const [selected, setSelected] = useState<string | number>(1)
    const [log, setLog] = useState('Choose an action')

    const actions: (ManageMenuAction | 'divider')[] = [
      { key: 'open', label: 'Open in new tab' },
      { key: 'duplicate', label: 'Duplicate' },
      'divider',
      { key: 'archive', label: 'Archive', disabled: option => option.label.startsWith('Archive') },
      { key: 'share', label: 'Share…', disabled: true },
    ]

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.6rem', alignItems: 'flex-start' }}>
        <EpManageMenu
          {...args}
          value={selected}
          onChange={setSelected}
          options={workspaces()}
          actions={actions}
          creatable={false}
          onAction={(key, option) => setLog(`${key} → ${option.label}`)}
        />
        <code>{log}</code>
      </div>
    )
  },
}

// With no actions, the picker stands alone.
export const PickerOnly: Story = {
  render: function Render(args) {
    const [selected, setSelected] = useState<string | number>(1)
    return (
      <EpManageMenu
        {...args}
        value={selected}
        onChange={setSelected}
        options={workspaces()}
        creatable={false}
      />
    )
  },
}
