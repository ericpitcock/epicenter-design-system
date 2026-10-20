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
  /** Disables the item, for every option or per option */
  disabled?: boolean | ((option: ManageMenuOption) => boolean)
  /** Identifies the action in the `action` event */
  key: string
  /** Text of the menu item */
  label: string
}
