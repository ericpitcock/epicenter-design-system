import { Add01 } from '@ericpitcock/epicenter-icons-react/Add01.jsx'
import { ArrowDown01 } from '@ericpitcock/epicenter-icons-react/ArrowDown01.jsx'
import { MoreHorizontal } from '@ericpitcock/epicenter-icons-react/MoreHorizontal.jsx'
import { Tick02 } from '@ericpitcock/epicenter-icons-react/Tick02.jsx'
import { type KeyboardEvent, type MouseEvent, useEffect, useMemo, useRef, useState } from 'react'

import { EpButton, type EpButtonProps } from '../button/EpButton'
import { EpDialog } from '../dialog/EpDialog'
import { EpDivider } from '../divider/EpDivider'
import { EpDropdown, EpDropdownContent, EpDropdownTrigger } from '../dropdown/EpDropdown'
import { EpInput } from '../input/EpInput'
import { EpMenu } from '../menu/EpMenu'
import { EpMenuItem } from '../menu/EpMenuItem'

/** An option in EpManageMenu */
export interface ManageMenuOption {
  /** Display name, shown in the bar and the picker */
  label: string
  /** Unique identifier, bound with `value` */
  value: string | number
}

/** An entry in EpManageMenu's actions menus. The consumer handles each one through `onAction`. */
export interface ManageMenuAction {
  /** Also offer the action on several options at once, from select mode (see `bulkSelect`) */
  bulk?: boolean
  /** Disables the item, for every option or per option. In select mode, options it disables are left out. */
  disabled?: boolean | ((option: ManageMenuOption) => boolean)
  /** Identifies the action in `onAction` */
  key: string
  /** Text of the menu item */
  label: string
}

type Entry = ManageMenuAction | 'divider'

export interface EpManageMenuProps {
  /** The actions menu every option carries, in order. `'divider'` separates groups. Each choice calls `onAction`; with none, no actions menu renders. */
  actions?: Entry[]
  /** Offer Select in the picker, which checks several options and runs the `bulk` actions on them at once. */
  bulkSelect?: boolean
  /** Offer New… in the picker, which creates an option. */
  creatable?: boolean
  /** Disables every control. */
  disabled?: boolean
  /** Show the dot before the selected option's name. */
  indicator?: boolean
  /** What one option is, e.g. "Workspace". Names the control for assistive tech and words its buttons and dialogs. */
  label?: string
  /** Called with the key of the chosen action and the options it was chosen for: one from a ⋯ menu, or every checked option it applies to from select mode. */
  onAction?: (key: string, options: ManageMenuOption[]) => void
  /** Called with the selected option's value. */
  onChange?: (value: string | number) => void
  /** Called with the name of a new option. The consumer adds it, and should also select it. */
  onCreate?: (label: string) => void
  /** The options, in order. */
  options: ManageMenuOption[]
  /** The size of every control, as on EpButton. Select and the select-mode controls beside it are always small. */
  size?: EpButtonProps['size']
  /** The button variant of the bar: the picker and the actions button beside it. */
  variant?: 'primary' | 'secondary'
  /** The selected option's value. */
  value: string | number
}

// A shared default: a fresh [] per render would re-run the entry memos below
const NO_ACTIONS: Entry[] = []

// Splits an action label from a trailing ellipsis
const TRAILING_ELLIPSIS = /^(.*?)(…)?$/

type Size = NonNullable<EpButtonProps['size']>

// A row's ⋯ is a size down from the rest, so it sits inside the row.
const smaller: Record<Size, Size> = { small: 'small', default: 'small', large: 'default', xlarge: 'large' }

// Dividers only ever sit between actions: leading, trailing and repeated
// ones are dropped.
const trimDividers = (source: Entry[]) => {
  const list: Entry[] = []
  for (const entry of source) {
    if (entry === 'divider' && (list.length === 0 || list[list.length - 1] === 'divider')) continue
    list.push(entry)
  }
  if (list[list.length - 1] === 'divider') list.pop()
  return list
}

/**
 * EpManageMenu - A picker whose every option carries its own actions menu,
 * then the selected option's actions. The component owns picking and
 * creating; the consumer owns the list and every action on an option.
 */
export function EpManageMenu({
  actions = NO_ACTIONS,
  bulkSelect = false,
  creatable = true,
  disabled = false,
  indicator = false,
  label = 'Workspace',
  onAction,
  onChange,
  onCreate,
  options,
  size = 'default',
  variant = 'primary',
  value,
}: EpManageMenuProps) {
  const [draft, setDraft] = useState('')
  const [draftOpen, setDraftOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [selecting, setSelecting] = useState(false)
  const [checked, setChecked] = useState<(string | number)[]>([])

  const selected = options.find(option => option.value === value) ?? options[0]
  const noun = label.toLowerCase()
  const draftValid = draft.trim().length > 0

  const entries = useMemo(() => trimDividers(actions), [actions])
  const bulkEntries = useMemo(
    () => trimDividers(actions.filter(entry => entry === 'divider' || entry.bulk)),
    [actions],
  )

  const isCurrent = (option: ManageMenuOption) => option.value === selected?.value

  // The selected option can't be checked, so there must be another to check.
  const checkable = options.filter(option => !isCurrent(option))
  const canSelect = bulkSelect && bulkEntries.length > 0 && checkable.length > 0
  // Looked up once per option per render, in several places
  const checkedSet = new Set(checked)
  const checkedOptions = checkable.filter(option => checkedSet.has(option.value))
  const allChecked = checkedOptions.length === checkable.length
  const someChecked = checkedOptions.length > 0 && !allChecked

  const isChecked = (option: ManageMenuOption) => checkedSet.has(option.value)

  const isDisabled = (action: ManageMenuAction, option: ManageMenuOption | undefined) => {
    if (!option) return true
    return typeof action.disabled === 'function' ? action.disabled(option) : Boolean(action.disabled)
  }

  // A bulk action runs on the checked options it isn't disabled for.
  const applicable = (action: ManageMenuAction) =>
    checkedOptions.filter(option => !isDisabled(action, option))

  // The count goes before a trailing ellipsis: "Delete (2)…".
  const bulkLabel = (action: ManageMenuAction) => {
    const [, name, ellipsis = ''] = TRAILING_ELLIPSIS.exec(action.label) ?? []
    return `${name} (${applicable(action).length})${ellipsis}`
  }

  const releaseFocus = () => {
    const focused = document.activeElement
    if (focused instanceof HTMLElement && root.current?.contains(focused)) {
      focused.blur()
    }
  }

  // A dialog the consumer opens for an action (rename, say) hands focus back
  // to the ⋯ that opened it when it closes, and a close from the keyboard
  // leaves a focus ring there. Its `close` event can't be used to catch that:
  // it is queued, and only fires once the page next renders. As with create, let it go. An action that opens
  // no dialog leaves focus on ⋯.
  const releaseFocusAfterDialog = () => {
    setTimeout(() => {
      const dialog = document.querySelector('dialog:modal')
      if (!dialog) return

      // Closing removes `open` and restores focus in the same step, so by the
      // time this sees the change, focus is back on ⋯.
      const observer = new MutationObserver(() => {
        if (dialog.hasAttribute('open')) return
        observer.disconnect()
        releaseFocus()
      })
      observer.observe(dialog, { attributes: true, attributeFilter: ['open'] })
    })
  }

  const onToggle = (option: ManageMenuOption) => {
    if (isCurrent(option)) return

    setChecked(list => (list.includes(option.value)
      ? list.filter(value => value !== option.value)
      : [...list, option.value]))
  }

  const onToggleAll = () => {
    setChecked(allChecked ? [] : checkable.map(option => option.value))
  }

  // The list opens with the selected option in the middle of it, or as near as
  // the list's ends allow. Only the list is scrolled, never the page.
  // EpDropdown shows its panel in an effect of its own, which runs before this one.
  useEffect(() => {
    if (!pickerOpen) return

    const rows = panel.current?.querySelector('.ep-manage-menu__rows')
    const row = rows?.querySelector('[aria-current]')?.closest('.ep-manage-menu__row')
    if (!rows || !row) return

    const list = rows.getBoundingClientRect()
    const target = row.getBoundingClientRect()
    rows.scrollTop += target.top + target.height / 2 - (list.top + list.height / 2)
  }, [pickerOpen])

  const focusIn = (selector: string) => {
    setTimeout(() => panel.current?.querySelector<HTMLElement>(selector)?.focus())
  }

  // Moving the pointer to another item closes the open ⋯ menu. The menu is
  // inside its own row, so the pointer can cross into it without closing it.
  const onPanelMouseOver = (event: MouseEvent<HTMLDivElement>) => {
    const row = panel.current?.querySelector(':popover-open')?.closest('.ep-manage-menu__row')
    const item = (event.target as Element).closest('.ep-manage-menu__row, .ep-manage-menu__new')
    if (!row || !item || item === row) return

    // EpDropdown follows its popover's state. Nested popovers don't restore
    // focus when hidden, so hand it back to ⋯ rather than lose it.
    row.querySelector<HTMLElement>(':popover-open')?.hidePopover()
    row.querySelector<HTMLElement>('.ep-manage-menu__more')?.focus({ preventScroll: true })
  }

  // Entering select mode removes the Select button, so focus moves to the
  // first option that can be checked; leaving it puts focus back on Select.
  const startSelecting = () => {
    setSelecting(true)
    focusIn('.ep-manage-menu__option:not(.ep-manage-menu__option--disabled) .ep-button')
  }

  const stopSelecting = () => {
    setSelecting(false)
    setChecked([])
  }

  const onCancel = () => {
    stopSelecting()
    focusIn('.ep-manage-menu__select')
  }

  const onNew = () => {
    if (disabled) return

    setDraft('')
    setDraftOpen(true)
  }

  const onSave = () => {
    const name = draft.trim()
    setDraftOpen(false)
    if (!name) return

    onCreate?.(name)

    // The closing dialog hands focus back to the button that opened it, but
    // the new option is somewhere else entirely, so let it go once the dialog
    // has closed.
    setTimeout(releaseFocus)
  }

  // Enter's default is cancelled: saving closes the dialog and returns focus
  // to a button, which the same keypress would then click. Capture, because an
  // onKeyDown would replace EpInput's own handler.
  const onDraftKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return
    event.preventDefault()
    if (draftValid) onSave()
  }

  // `close` closes every menu the action was chosen from, before the consumer
  // acts, so a dialog it opens takes focus from a settled page.
  const choose = (action: ManageMenuAction, option: ManageMenuOption | undefined, close: () => void) => {
    close()
    if (!option) return

    onAction?.(action.key, [option])
    releaseFocusAfterDialog()
  }

  const chooseBulk = (action: ManageMenuAction, close: () => void) => {
    const list = applicable(action)
    close()
    stopSelecting()
    if (!list.length) return

    onAction?.(action.key, list)
    releaseFocusAfterDialog()
  }

  const renderActions = (option: ManageMenuOption | undefined, close: () => void) => (
    <EpMenu onEscape={close} onTab={close}>
      {entries.map((entry, index) =>
        entry === 'divider'
          ? <EpMenuItem key={`divider-${index}`} type="divider" />
          : (
            <EpMenuItem
              key={entry.key}
              disabled={isDisabled(entry, option)}
              onSelect={() => choose(entry, option, close)}
            >
              <EpButton
                className="ep-button--menu-item"
                size={size}
                disabled={isDisabled(entry, option)}
                tabIndex={-1}
              >
                {entry.label}
              </EpButton>
            </EpMenuItem>
          ),
      )}
    </EpMenu>
  )

  // `closeAll` closes the Actions menu and the picker; Escape and Tab close
  // only the Actions menu.
  const renderBulkActions = (closeAll: () => void, closeBulk: () => void) => (
    <EpMenu onEscape={closeBulk} onTab={closeBulk}>
      {bulkEntries.map((entry, index) =>
        entry === 'divider'
          ? <EpMenuItem key={`divider-${index}`} type="divider" />
          : (
            <EpMenuItem
              key={entry.key}
              disabled={!applicable(entry).length}
              onSelect={() => chooseBulk(entry, closeAll)}
            >
              <EpButton
                className="ep-button--menu-item"
                size={size}
                disabled={!applicable(entry).length}
                tabIndex={-1}
              >
                {bulkLabel(entry)}
              </EpButton>
            </EpMenuItem>
          ),
      )}
    </EpMenu>
  )

  const renderNew = (close: () => void) => (
    <EpButton
      className="ep-button-var--ghost ep-manage-menu__new"
      size={size}
      iconLeft={<Add01 />}
      onClick={() => {
        close()
        onNew()
      }}
    >
      New {noun}…
    </EpButton>
  )

  return (
    <div
      ref={root}
      className={`ep-manage-menu${size !== 'default' ? ` ep-manage-menu--${size}` : ''}${disabled ? ' ep-manage-menu--disabled' : ''}`}
    >
      <div className="ep-manage-menu__bar" role="group" aria-label={label}>
        {/* The picker and the selected option's actions join as a split button */}
        <div className="ep-split-button">
          <EpDropdown
            disabled={disabled}
            autoFocus={false}
            onOpenChange={open => {
              setPickerOpen(open)
              if (!open) stopSelecting()
            }}
          >
            <EpDropdownTrigger>
              {({ props }) => (
                <EpButton
                  {...props}
                  className={`ep-button-var--${variant}`}
                  size={size}
                  disabled={disabled}
                  iconLeft={indicator ? <span className="ep-manage-menu__indicator" aria-hidden="true" /> : undefined}
                  iconRight={<ArrowDown01 />}
                >
                  {selected?.label}
                </EpButton>
              )}
            </EpDropdownTrigger>
            <EpDropdownContent>
              {({ close }) => (
                <div
                  ref={panel}
                  className={`ep-manage-menu__panel${selecting ? ' ep-manage-menu__panel--selecting' : ''}`}
                  onMouseOver={onPanelMouseOver}
                >
                  {/* Select, or in select mode the select-all checkbox and Cancel. Both groups always render, stacked, so switching modes never
                      changes the panel's width. */}
                  {canSelect && (
                    <>
                      <div className="ep-manage-menu__header">
                        <div className={`ep-manage-menu__header-group${selecting ? '' : ' ep-manage-menu__header-group--hidden'}`}>
                          {/* Lines up with the rows' checkboxes; named for assistive tech only */}
                          <label className="ep-checkbox ep-manage-menu__select-all">
                            <input
                              // `indeterminate` is a DOM property with no attribute, so it is set on the element.
                              ref={input => {
                                if (input) input.indeterminate = someChecked
                              }}
                              type="checkbox"
                              aria-label="Select all"
                              checked={allChecked}
                              onChange={onToggleAll}
                            />
                          </label>
                          <EpButton className="ep-button-var--ghost" size="small" onClick={onCancel}>
                            Cancel
                          </EpButton>
                        </div>
                        <div className={`ep-manage-menu__header-group${selecting ? ' ep-manage-menu__header-group--hidden' : ''}`}>
                          <EpButton
                            className="ep-button-var--ghost ep-manage-menu__select"
                            size="small"
                            onClick={startSelecting}
                          >
                            Select
                          </EpButton>
                        </div>
                      </div>
                      <EpDivider />
                    </>
                  )}
                  <ul className="ep-manage-menu__rows">
                    {options.map(option => (
                      <li key={option.value} className="ep-manage-menu__row">
                        {/* The click lives on the wrapper so the check is part of the target;
                            the button's own click, from pointer or keyboard, bubbles here. */}
                        <span
                          className={`ep-manage-menu__option${selecting && isCurrent(option) ? ' ep-manage-menu__option--disabled' : ''}`}
                          onClick={() => {
                            if (selecting) {
                              onToggle(option)
                              return
                            }
                            onChange?.(option.value)
                            close()
                          }}
                        >
                          {selecting
                            ? (
                              // In select mode the button is the checkbox; the box only shows its state.
                              <span className="ep-checkbox ep-manage-menu__checkbox" aria-hidden="true">
                                <input
                                  type="checkbox"
                                  tabIndex={-1}
                                  checked={isChecked(option)}
                                  disabled={isCurrent(option)}
                                  readOnly
                                />
                              </span>
                            )
                            : (
                              // Always rendered, so every name lines up; only the selected option shows it.
                              <Tick02
                                className={`ep-manage-menu__check${isCurrent(option) ? '' : ' ep-manage-menu__check--hidden'}`}
                                aria-hidden="true"
                              />
                            )}
                          <EpButton
                            className="ep-button-var--ghost"
                            size={size}
                            aria-current={isCurrent(option) || undefined}
                            role={selecting ? 'checkbox' : undefined}
                            aria-checked={selecting ? isChecked(option) : undefined}
                            disabled={selecting && isCurrent(option)}
                          >
                            {option.label}
                          </EpButton>
                        </span>
                        {/* Hidden, not removed, in select mode, so the rows keep their width */}
                        {entries.length > 0 && (
                          <EpDropdown>
                            <EpDropdownTrigger>
                              {({ props: rowProps }) => (
                                <EpButton
                                  {...rowProps}
                                  className="ep-button-var--ghost ep-manage-menu__more"
                                  size={smaller[size]}
                                  ariaLabel={`More actions for ${option.label}`}
                                  iconLeft={<MoreHorizontal />}
                                />
                              )}
                            </EpDropdownTrigger>
                            <EpDropdownContent>
                              {({ close: closeRow }) => renderActions(option, () => {
                                closeRow()
                                close()
                              })}
                            </EpDropdownContent>
                          </EpDropdown>
                        )}
                      </li>
                    ))}
                  </ul>
                  {/* New…, or in select mode the bulk actions. Both render, stacked, so
                      switching modes never changes the panel's size. */}
                  {(creatable || selecting) && (
                    <>
                      <EpDivider />
                      <div className="ep-manage-menu__footer">
                        {creatable && renderNew(close)}
                        {canSelect && (
                          <div className="ep-manage-menu__bulk">
                            <EpDropdown disabled={!checkedOptions.length}>
                              <EpDropdownTrigger>
                                {({ props: bulkProps }) => (
                                  <EpButton
                                    {...bulkProps}
                                    className="ep-button-var--secondary"
                                    size={size}
                                    disabled={!checkedOptions.length}
                                    iconRight={<ArrowDown01 />}
                                  >
                                    Actions
                                  </EpButton>
                                )}
                              </EpDropdownTrigger>
                              <EpDropdownContent>
                                {({ close: closeBulk }) => renderBulkActions(() => {
                                  closeBulk()
                                  close()
                                }, closeBulk)}
                              </EpDropdownContent>
                            </EpDropdown>
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>
              )}
            </EpDropdownContent>
          </EpDropdown>
          {/* Quick access to the selected option's actions, the same menu every row has */}
          {entries.length > 0 && (
            <EpDropdown disabled={disabled}>
              <EpDropdownTrigger>
                {({ props }) => (
                  <EpButton
                    {...props}
                    className={`ep-button-var--${variant}`}
                    size={size}
                    disabled={disabled}
                    ariaLabel={`Actions for ${selected?.label}`}
                    iconLeft={<MoreHorizontal />}
                  />
                )}
              </EpDropdownTrigger>
              <EpDropdownContent>
                {({ close }) => renderActions(selected, close)}
              </EpDropdownContent>
            </EpDropdown>
          )}
        </div>
      </div>

      {creatable && (
        <EpDialog
          visible={draftOpen}
          onClose={() => setDraftOpen(false)}
          header={<h2>New {noun}</h2>}
          footer={(
            <>
              <EpButton className="ep-button-var--secondary" onClick={() => setDraftOpen(false)}>
                Cancel
              </EpButton>
              <EpButton className="ep-button-var--primary" disabled={!draftValid} onClick={onSave}>
                Create
              </EpButton>
            </>
          )}
        >
          <EpInput
            value={draft}
            onChange={setDraft}
            label="Name"
            onKeyDownCapture={onDraftKeyDown}
          />
        </EpDialog>
      )}
    </div>
  )
}

EpManageMenu.displayName = 'EpManageMenu'
