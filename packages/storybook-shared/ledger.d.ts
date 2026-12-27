export interface Invoice {
  amount: string
  customer: string
  due: string
  id: string
  number: string
  status: string
}

export const NAV: string[]
export const WORKSPACES: { label: string, value: number }[]
export const WORKSPACE_ACTIONS: { key: string, label: string }[]
export const STATS: { badge: string, meta: string, title: string }[]
export const COLUMNS: { key: string, label: string }[]
export const INVOICES: Invoice[]
export const STATUS_CLASS: Record<string, string>
export const ROW_ACTIONS: string[]
export const DETAILS: { data: Record<string, string>, name: string }[]
export const TERMS: { label: string, value: string }[]
export const NOTIFICATIONS: { id: string, message: string }[]
export const searchCustomers: (query: string) => { customer: string, id: string }[]
export const commandGroups: (icons: Record<string, unknown>) => any[] // eslint-disable-line @typescript-eslint/no-explicit-any
export const OPEN_OPTIONS: string[]
export const SURFACE_OPTIONS: string[]
export const LEDGER_DESCRIPTION: string
