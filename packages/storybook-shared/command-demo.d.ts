// Loose types for the shared EpCommand story data, so the React stories can
// import the plain-JS module under `strict`.
type Icons = Record<string, unknown>
type Log = (message: string) => void
type Groups = any[] // eslint-disable-line @typescript-eslint/no-explicit-any

export const slugify: (text: string) => string
export const recipeItems: () => Groups
export const linkItems: () => Groups
export const demoGroups: (icons: Icons, log: Log) => Groups
export const startsWithFilter: (item: { label: string }, query: string) => boolean
export const scopes: { id: string, label: string, prefix?: string, placeholder?: string }[]
export const fakeSearch: (
  query: string,
  options: { scope: string | null, signal: AbortSignal },
) => Promise<Groups>
export const dialogTransitions: Record<string, Record<string, string>>
export const dialogTransitionRule: (name: string) => string
