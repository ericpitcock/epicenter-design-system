# Migrating to 2.0.0-beta.16

One breaking change, to `EpManageMenu`'s action event in both
`@ericpitcock/epicenter-components-vue` and `@ericpitcock/epicenter-components-react`.
Everything else in this release is new and opt-in.

## 1. EpManageMenu: an action now gets a list of options

`EpManageMenu` gained bulk selection, so one action can now run on several options at
once. To give every action one shape, the event now always passes an **array**, even
when the action comes from an option's ⋯ menu or the bar's ⋯ button, which pass a list
of one.

| | beta.15 | beta.16 |
|---|---|---|
| Vue | `action: [key: string, option: ManageMenuOption]` | `action: [key: string, options: ManageMenuOption[]]` |
| React | `onAction?: (key: string, option: ManageMenuOption) => void` | `onAction?: (key: string, options: ManageMenuOption[]) => void` |

A handler written for beta.15 still runs, but its `option` is now an array, so
`option.value` and `option.label` are `undefined`. Vue's template type-checking may not
flag the mismatch, so check every `@action` / `onAction` handler by hand:

```bash
grep -rnE "@action=|onAction=" src/
```

If you don't turn on bulk selection, destructure the first option and nothing else
changes:

```diff
-const onAction = (key: string, option: ManageMenuOption) => {
+const onAction = (key: string, [option]: ManageMenuOption[]) => {
```

## 2. New: bulk selection (opt-in)

Nothing changes until you set `bulkSelect`:

```vue
<ep-manage-menu
  v-model="selected"
  :options="options"
  :actions="actions"
  bulk-select
  @action="onAction"
/>
```

```ts
const actions = [
  { key: 'rename', label: 'Rename…' },
  { key: 'archive', label: 'Archive', bulk: true, disabled: option => isArchived(option) },
  { key: 'delete', label: 'Delete…', bulk: true },
]
```

- **`bulkSelect`** adds Select to the top of the picker panel. In select mode every
  option gets a checkbox, though the selected option can't be checked, and the header
  has a select-all checkbox and Cancel.
- **`bulk: true`** on an action lists it in the Actions menu, which takes New…'s place
  in the footer during select mode. It also stays in the ⋯ menus. An action without
  `bulk` stays one option at a time.
- A bulk action gets only the checked options its `disabled` rule allows. Its label
  shows how many, e.g. "Archive (2)", and it is disabled when that number is 0.
- Select mode ends after any bulk action, on Cancel, and when the panel closes.

With bulk selection on, a handler has to treat `options` as a list:

```ts
const onAction = (key: string, options: ManageMenuOption[]) => {
  if (key === 'archive') archive(options.map(option => option.value))
}
```

## 3. React only: EpCheckbox now shows `indeterminate`

React's `EpCheckbox` accepted `indeterminate` but never set it on the input, so the
partly-checked state never rendered. It does now, matching Vue. Anywhere you pass
`indeterminate` to the React checkbox, it may now show a dash where it showed an empty
box before.
