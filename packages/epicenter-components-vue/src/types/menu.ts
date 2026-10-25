/** Represents an item in EpMenu */
export interface MenuItem {
  /** Optional child menu items */
  children?: MenuItem[]
  /** Whether the menu item is disabled */
  disabled?: boolean
  /** Optional icon name */
  icon?: string
  /** Display label for the menu item */
  label?: string
  /** Optional arbitrary metadata */
  meta?: Record<string, unknown>
  /** Optional keyboard shortcut text */
  shortcut?: string
  /** The type of menu item */
  type?: 'item' | 'divider' | 'section'
}

/** An option in EpManageMenu */
export interface ManageMenuOption {
  /** Display name, shown in the bar and the picker */
  label: string
  /** Unique identifier, bound with v-model */
  value: string | number
}

/** An entry in EpManageMenu's actions menus. The consumer handles each one through the `action` event. */
export interface ManageMenuAction {
  /** Also offer the action on several options at once, from select mode (see `bulkSelect`) */
  bulk?: boolean
  /** Disables the item, for every option or per option. In select mode, options it disables are left out. */
  disabled?: boolean | ((option: ManageMenuOption) => boolean)
  /** Identifies the action in the `action` event */
  key: string
  /** Text of the menu item */
  label: string
}
