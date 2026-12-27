// Data for the example app in the Layering stories, shared by both Storybooks.

export const NAV = ['Overview', 'Invoices', 'Customers', 'Reports']

export const WORKSPACES = [
  { value: 1, label: 'Northwind Studio' },
  { value: 2, label: 'Harbor Goods' },
  { value: 3, label: 'Personal' },
]

export const WORKSPACE_ACTIONS = [{ key: 'rename', label: 'Rename…' }]

export const STATS = [
  { title: '$48,200', meta: 'Paid this month', badge: '+12%' },
  { title: '$9,640', meta: 'Outstanding', badge: '6 open' },
  { title: '$1,850', meta: 'Overdue', badge: '2 late' },
]

export const COLUMNS = [
  { key: 'number', label: 'Invoice' },
  { key: 'customer', label: 'Customer' },
  { key: 'due', label: 'Due' },
  { key: 'status', label: 'Status' },
  { key: 'amount', label: 'Amount' },
]

export const INVOICES = [
  ['1042', 'Atlas Coffee', 'Jan 14', 'Draft', '$2,400'],
  ['1041', 'Birch & Co', 'Jan 9', 'Sent', '$1,120'],
  ['1040', 'Copper Lane', 'Dec 30', 'Overdue', '$950'],
  ['1039', 'Dune Supply', 'Dec 28', 'Paid', '$3,300'],
  ['1038', 'Ember Labs', 'Dec 22', 'Paid', '$4,800'],
  ['1037', 'Fern & Field', 'Dec 19', 'Overdue', '$900'],
  ['1036', 'Grove Dental', 'Dec 15', 'Paid', '$1,640'],
].map(([number, customer, due, status, amount]) => ({ id: number, number, customer, due, status, amount }))

/** Neutral statuses keep the muted fill; the others are tinted. */
export const STATUS_CLASS = {
  Draft: '',
  Sent: '',
  Overdue: 'ep-tint--soft ep-tone--danger',
  Paid: 'ep-tint--soft ep-tone--success',
}

export const ROW_ACTIONS = ['Open', 'Duplicate', 'Send reminder', 'Delete']

export const DETAILS = [{
  name: 'Invoice',
  data: { Customer: 'Atlas Coffee', Issued: 'Dec 27', Due: 'Jan 14', Total: '$2,400' },
}]

export const TERMS = ['Due on receipt', 'Net 15', 'Net 30'].map(label => ({ label, value: label }))

export const NOTIFICATIONS = [
  { id: 'paid', message: 'Dune Supply paid invoice 1039' },
  { id: 'late', message: 'Invoice 1040 is overdue' },
  { id: 'viewed', message: 'Birch & Co viewed invoice 1041' },
]

export const searchCustomers = query =>
  INVOICES
    .filter(({ customer }) => customer.toLowerCase().includes(query.trim().toLowerCase()))
    .map(({ id, customer }) => ({ id, customer }))

/** Icons are framework components, so each Storybook passes its own. */
export const commandGroups = icons => [
  {
    id: 'actions',
    label: 'Actions',
    items: [
      { id: 'new', label: 'New invoice', icon: icons.add, shortcut: ['mod', 'n'] },
      { id: 'find', label: 'Find a customer', icon: icons.search },
      { id: 'settings', label: 'Settings', icon: icons.settings, shortcut: ['mod', ','] },
    ],
  },
  {
    id: 'invoices',
    label: 'Invoices',
    items: INVOICES.slice(0, 4).map(({ id, customer, number }) => ({
      id, label: customer, meta: `Invoice ${number}`,
    })),
  },
]

/** What the Open control shows on load. The popover and dialogs can't overlap. */
export const OPEN_OPTIONS = ['Filters popover', 'Notifications popover', 'New invoice dialog', 'Command palette', 'Nothing']

/** Which colors the app is shown in. */
export const SURFACE_OPTIONS = ['Three values', 'Automatic layering', 'Current defaults']

export const LEDGER_DESCRIPTION =
  'A made-up invoicing app that uses every layer at once: the page, raised ' +
  'panels and cards, a table, tinted panels, and every kind of floating panel. ' +
  'The Open control picks which panel is showing. Everything on screen works, ' +
  'so open the menus and tooltips to compare them. Surfaces switches between ' +
  'three fixed values, the automatic layering theme, and the package as it is.'
