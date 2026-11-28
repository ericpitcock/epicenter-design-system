import type { Component } from 'vue'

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

/** An app in EpAppMenu */
export interface AppMenuItem {
  /** The app's color, as any CSS color. Its icon takes it, and its tile is tinted with it while it's the current app. Defaults to the primary color. */
  accent?: string
  /** Shows the app dimmed and not linked, e.g. one that isn't live yet. Screen readers hear `disabledLabel` after its name. */
  disabled?: boolean
  /** A plain link to the app, e.g. on another domain */
  href?: string
  /** The app's icon component */
  icon?: Component
  /** Identifies the app, matched against `current` */
  key: string
  /** The app's name */
  label: string
  /** A vue-router location for the app, rendered as a router-link */
  to?: string | Record<string, unknown>
}
