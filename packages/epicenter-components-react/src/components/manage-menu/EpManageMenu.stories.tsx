import { EpButton, EpInput, EpManageMenu, EpDialog, EpToast } from '@ericpitcock/epicenter-components-react'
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
    variant: { name: 'Variant', control: 'radio', options: ['primary', 'secondary'] },
    indicator: { name: 'Indicator', control: 'boolean' },
    disabled: { name: 'Disabled', control: 'boolean' },
    creatable: { name: 'Creatable', control: 'boolean' },
    bulkSelect: { name: 'Bulk select', control: 'boolean' },
    options: { table: { disable: true } },
    actions: { table: { disable: true } },
    value: { table: { disable: true } },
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

    // An action always gets a list; a ⋯ menu gives it one option.
    const onAction = (key: string, [option]: ManageMenuOption[]) => {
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

        <EpDialog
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
            onKeyDownCapture={event => {
              if (event.key !== 'Enter') return
              event.preventDefault()
              if (draft.trim()) onRename()
            }}
          />
        </EpDialog>

        <EpDialog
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
        </EpDialog>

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
    const [log, setLog] = useState('')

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
          onAction={(key, [option]) => setLog(`${key} → ${option.label}`)}
        />
        {log && <code>{log}</code>}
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

// Bulk select. Select in the picker checks several options at once, and
// Actions runs any action marked `bulk` on all of them. The action gets the
// checked options it isn't disabled for: Archive skips options already
// archived, and its count says how many it will act on. The selected option
// can't be checked. Rename stays one at a time, in the ⋯ menus only. Select
// and the bulk actions sit at the top of the panel; New… keeps the bottom.
export const BulkSelection: Story = {
  args: {
    bulkSelect: true,
  },
  render: function Render(args) {
    const [options, setOptions] = useState<ManageMenuOption[]>([
      { value: 1, label: 'Personal' },
      { value: 2, label: 'Client work' },
      { value: 3, label: 'Side projects' },
      { value: 4, label: 'Archive 2024' },
      { value: 5, label: 'Archive 2025' },
      { value: 6, label: 'Scratch' },
    ])
    const [selected, setSelected] = useState<string | number>(1)
    const [nextId, setNextId] = useState(7)
    const [archived, setArchived] = useState<(string | number)[]>([4, 5])
    const [log, setLog] = useState('')
    const [targets, setTargets] = useState<ManageMenuOption[]>([])
    const [deleteOpen, setDeleteOpen] = useState(false)

    const actions: (ManageMenuAction | 'divider')[] = [
      { key: 'rename', label: 'Rename…' },
      { key: 'export', label: 'Export', bulk: true },
      { key: 'archive', label: 'Archive', bulk: true, disabled: option => archived.includes(option.value) },
      'divider',
      { key: 'delete', label: 'Delete…', bulk: true },
    ]

    const onAction = (key: string, list: ManageMenuOption[]) => {
      setLog(`${key} → ${list.map(option => option.label).join(', ')}`)
      if (key === 'archive') {
        setArchived([...archived, ...list.map(option => option.value)])
      } else if (key === 'delete') {
        setTargets(list)
        setDeleteOpen(true)
      }
    }

    const onCreate = (label: string) => {
      setOptions([...options, { value: nextId, label }])
      setSelected(nextId)
      setNextId(nextId + 1)
    }

    // A ⋯ menu can delete the selected option, which selects a neighbour first.
    const onDelete = () => {
      setDeleteOpen(false)
      const values = targets.map(option => option.value)
      const remaining = options.filter(o => !values.includes(o.value))
      if (!remaining.length) return
      if (values.includes(selected)) setSelected(remaining[0].value)
      setOptions(remaining)
    }

    const deleteTitle = targets.length === 1 ? 'Delete workspace?' : `Delete ${targets.length} workspaces?`
    const names = targets.map(option => `“${option.label}”`).join(', ')
    const them = targets.length === 1 ? 'it' : 'them'

    return (
      <>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.6rem', alignItems: 'flex-start' }}>
          <EpManageMenu
            {...args}
            value={selected}
            onChange={setSelected}
            options={options}
            actions={actions}
            onAction={onAction}
            onCreate={onCreate}
          />
          {log && <code>{log}</code>}
        </div>

        <EpDialog
          visible={deleteOpen}
          onClose={() => setDeleteOpen(false)}
          header={<h2>{deleteTitle}</h2>}
          footer={(
            <>
              <EpButton className="ep-button-var--secondary" autoFocus onClick={() => setDeleteOpen(false)}>Cancel</EpButton>
              <EpButton className="ep-button-var--danger" onClick={onDelete}>Delete</EpButton>
            </>
          )}
        >
          <p>{names} and everything in {them} will be removed. This can’t be undone.</p>
        </EpDialog>
      </>
    )
  },
}

// More options than the viewport can show. The panel stops at the viewport's
// edge and the options scroll inside it; New… stays in view at the bottom. It
// opens with the selected option in view.
export const Overflow: Story = {
  render: function Render(args) {
    const [options, setOptions] = useState<ManageMenuOption[]>(() =>
      Array.from({ length: 60 }, (_, index) => ({ value: index + 1, label: `Workspace ${index + 1}` })),
    )
    const [selected, setSelected] = useState<string | number>(40)

    const actions: ManageMenuAction[] = [
      { key: 'rename', label: 'Rename…' },
      { key: 'export', label: 'Export', bulk: true },
      { key: 'delete', label: 'Delete…', bulk: true },
    ]

    const onCreate = (label: string) => {
      const value = options.length + 1
      setOptions([...options, { value, label }])
      setSelected(value)
    }

    return (
      <EpManageMenu
        {...args}
        value={selected}
        onChange={setSelected}
        options={options}
        actions={actions}
        onCreate={onCreate}
      />
    )
  },
}
