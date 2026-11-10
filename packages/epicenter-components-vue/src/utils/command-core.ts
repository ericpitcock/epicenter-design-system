/*
 * EpCommand core: framework-agnostic search, scoping, recents and shortcuts.
 *
 * MIRRORED FILE. An identical copy lives at
 *   packages/epicenter-components-react/src/utils/command-core.ts
 * The two packages share no runtime module, so the logic is copied rather than
 * imported. Change both, and keep them byte-for-byte identical.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** What happens when an item is chosen, in resolution order. */
export type EpCommandItemKind =
  | 'page'
  | 'view'
  | 'action'
  | 'route'
  | 'link'
  | 'none'

/**
 * A row in EpCommand. `TIcon` is the framework's renderable icon: a Vue
 * `Component` or a React `ReactNode`.
 */
export interface EpCommandItemBase<TIcon = unknown> {
  /** Footer verb while highlighted, e.g. "Open recipe" */
  actionLabel?: string
  /** 1. Opens a nested page with these groups */
  children?: EpCommandGroupBase<TIcon>[]
  /**
   * Close the palette after the item runs. Defaults to true for actions,
   * routes, links and items handled only through the `select` event.
   */
  closeOnSelect?: boolean
  /** Anything the consumer wants back in `select` */
  data?: unknown
  /** Second line under the label */
  description?: string
  /** Shown but not selectable */
  disabled?: boolean
  /** 5. Plain link. mod+Enter or mod+click opens it in a new tab */
  href?: string
  /** Leading icon */
  icon?: TIcon
  /** Unique within the palette; also the key recents are stored under */
  id: string
  /** Extra terms that match but are not shown (synonyms, ingredients) */
  keywords?: string[]
  /** Main text, and the main thing the query matches against */
  label: string
  /** Trailing text, e.g. the item's type ("Recipe", "Link") */
  meta?: string
  /** 3. Runs an action */
  onSelect?: (ctx: EpCommandContext<TIcon>) => void | Promise<void>
  /**
   * Keys shown as EpKbd, e.g. `['mod', 'shift', 'p']`. While the palette is
   * open, pressing them selects the item. Only combinations with a modifier
   * fire, so a shortcut can never swallow typing.
   */
  shortcut?: string[]
  /** Link target, e.g. `_blank` */
  target?: string
  /** 4. Router location; handed to the router's `push` */
  to?: string | Record<string, unknown>
  /** 2. Swaps the body for the custom view registered under this key */
  view?: string
  /** Size the view to its content instead of the default minimum height */
  viewCompact?: boolean
  /** Title shown in the input row while the view is open; defaults to label */
  viewTitle?: string
}

export interface EpCommandGroupBase<TIcon = unknown> {
  id: string
  items: EpCommandItemBase<TIcon>[]
  /** Heading above the group; omit for an unlabelled group */
  label?: string
  /** Show at most this many items */
  limit?: number
  /** The scope this group belongs to (an `EpCommandScope` id) */
  scope?: string
  /** Hidden until there is a query or its scope is entered */
  searchOnly?: boolean
}

export interface EpCommandScope {
  id: string
  /** Chip text; the count is prefixed: "3 Recipes" */
  label: string
  /** Input placeholder while the scope is active */
  placeholder?: string
  /** Typing this at the start of the query enters the scope, e.g. `>` */
  prefix?: string
}

/** The footer button a custom view sets with `setAction`. */
export interface EpCommandViewAction {
  disabled?: boolean
  label: string
  run: () => void | Promise<void>
  /** Shown next to the label; mod+Enter always runs the action */
  shortcut?: string[]
}

export interface EpCommandContext<TIcon = unknown> {
  back: () => void
  close: () => void
  item: EpCommandItemBase<TIcon>
  query: string
  scope: string | null
  /** Custom views only: set or clear the footer action */
  setAction: (action: EpCommandViewAction | null) => void
  setQuery: (query: string) => void
}

export interface EpCommandSearchOptions {
  scope: string | null
  signal: AbortSignal
}

/** Returns a score above 0 to keep the item, or false / 0 / null to drop it. */
export type EpCommandFilter<TIcon = unknown> = (
  item: EpCommandItemBase<TIcon>,
  query: string,
) => number | boolean | null | undefined

export interface EpCommandRecentsOptions {
  label?: string
  limit?: number
  storageKey: string
}

/** [start, end) offsets into a label, for highlighting. */
export type EpCommandRange = [number, number]

export interface EpCommandResultItem<TIcon = unknown> {
  groupId: string
  /** Position in the flat, navigable list */
  index: number
  item: EpCommandItemBase<TIcon>
  ranges: EpCommandRange[]
}

export interface EpCommandResultGroup<TIcon = unknown> {
  id: string
  items: EpCommandResultItem<TIcon>[]
  label?: string
  scope?: string
}

export interface EpCommandSegment {
  match: boolean
  text: string
}

// ---------------------------------------------------------------------------
// Scoring
// ---------------------------------------------------------------------------

const SCORE_EXACT = 1000
const SCORE_PREFIX = 800
const SCORE_WORD_START = 600
const SCORE_SUBSTRING = 400
const SCORE_SUBSEQUENCE = 200
// Low enough that an exact keyword (450) still ranks below a label word match
// (500+): "bread" puts Banana bread above recipes that only contain bread.
const KEYWORD_WEIGHT = 0.45

interface TextMatch {
  ranges: EpCommandRange[]
  score: number
}

const isWordChar = (char: string): boolean => /[\p{L}\p{N}]/u.test(char)

const normalize = (value: string): string => value.toLocaleLowerCase()

/**
 * Scores one query token against one string: exact, prefix, word-start,
 * substring, then subsequence ("gcb" in "Grilled cheese bread"). Earlier
 * positions score slightly higher within a tier.
 */
export const scoreText = (token: string, text: string): TextMatch | null => {
  if (!token) return { score: 0, ranges: [] }

  const haystack = normalize(text)
  const needle = normalize(token)

  if (haystack === needle) {
    return { score: SCORE_EXACT, ranges: [[0, text.length]] }
  }

  if (haystack.startsWith(needle)) {
    return { score: SCORE_PREFIX, ranges: [[0, needle.length]] }
  }

  let index = haystack.indexOf(needle)
  let firstSubstring = -1

  while (index !== -1) {
    if (firstSubstring === -1) firstSubstring = index

    if (!isWordChar(haystack[index - 1] ?? ' ')) {
      return {
        score: SCORE_WORD_START - Math.min(index, 100),
        ranges: [[index, index + needle.length]],
      }
    }

    index = haystack.indexOf(needle, index + 1)
  }

  if (firstSubstring !== -1) {
    return {
      score: SCORE_SUBSTRING - Math.min(firstSubstring, 100),
      ranges: [[firstSubstring, firstSubstring + needle.length]],
    }
  }

  // Subsequence: every query character, in order. Prefer characters that
  // start a word, so "gcb" lands on G-rilled C-heese B-read. One or two
  // scattered letters match nearly everything, so short tokens stop here.
  if (needle.length < 3) return null

  const ranges: EpCommandRange[] = []
  let cursor = 0
  let gaps = 0

  for (const char of needle) {
    let found = -1

    for (let i = cursor; i < haystack.length; i++) {
      if (haystack[i] !== char) continue

      if (!isWordChar(haystack[i - 1] ?? ' ')) {
        found = i
        break
      }

      if (found === -1) found = i
    }

    if (found === -1) return null

    gaps += found - cursor
    const last = ranges[ranges.length - 1]

    if (last && last[1] === found) {
      last[1] = found + 1
    } else {
      ranges.push([found, found + 1])
    }

    cursor = found + 1
  }

  return {
    score: Math.max(1, SCORE_SUBSEQUENCE - gaps - ranges.length * 5),
    ranges,
  }
}

/**
 * Scores an item: every whitespace-separated token has to match the label or
 * a keyword. Only label matches are highlighted.
 */
export const matchItem = <TIcon>(
  item: EpCommandItemBase<TIcon>,
  query: string,
): TextMatch | null => {
  const tokens = query.trim().split(/\s+/).filter(Boolean)

  if (tokens.length === 0) return { score: 0, ranges: [] }

  let total = 0
  const ranges: EpCommandRange[] = []

  for (const token of tokens) {
    const label = scoreText(token, item.label)
    let best = label ? label.score : 0

    for (const keyword of item.keywords ?? []) {
      const match = scoreText(token, keyword)
      if (match) best = Math.max(best, match.score * KEYWORD_WEIGHT)
    }

    if (best <= 0) return null

    total += best
    if (label && label.score >= best) ranges.push(...label.ranges)
  }

  return { score: total, ranges: mergeRanges(ranges) }
}

export const mergeRanges = (ranges: EpCommandRange[]): EpCommandRange[] => {
  const sorted = [...ranges].sort((a, b) => a[0] - b[0])
  const merged: EpCommandRange[] = []

  for (const [start, end] of sorted) {
    const last = merged[merged.length - 1]

    if (last && start <= last[1]) {
      last[1] = Math.max(last[1], end)
    } else {
      merged.push([start, end])
    }
  }

  return merged
}

/** Splits a label into plain and matched runs for rendering `<mark>`. */
export const segmentLabel = (
  text: string,
  ranges: EpCommandRange[],
): EpCommandSegment[] => {
  if (ranges.length === 0) return [{ text, match: false }]

  const segments: EpCommandSegment[] = []
  let cursor = 0

  for (const [start, end] of ranges) {
    if (start > cursor) {
      segments.push({ text: text.slice(cursor, start), match: false })
    }
    segments.push({ text: text.slice(start, end), match: true })
    cursor = end
  }

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), match: false })
  }

  return segments
}

// ---------------------------------------------------------------------------
// Scopes and the result pipeline
// ---------------------------------------------------------------------------

/**
 * If the query starts with a scope's prefix, returns that scope and the query
 * with the prefix removed.
 */
export const parsePrefix = (
  raw: string,
  scopes: EpCommandScope[],
): { scope: EpCommandScope, query: string } | null => {
  for (const scope of scopes) {
    if (scope.prefix && raw.startsWith(scope.prefix)) {
      return { scope, query: raw.slice(scope.prefix.length).trimStart() }
    }
  }

  return null
}

export interface BuildResultsOptions<TIcon> {
  /** Groups returned by `onSearch`; already filtered by the server */
  asyncGroups?: EpCommandGroupBase<TIcon>[]
  filter?: EpCommandFilter<TIcon>
  groups: EpCommandGroupBase<TIcon>[]
  minQueryLength?: number
  query: string
  /** Prepended on the home view */
  recentGroup?: EpCommandGroupBase<TIcon> | null
  scope: string | null
  shouldFilter?: boolean
}

export interface BuildResultsOutput<TIcon> {
  flat: EpCommandResultItem<TIcon>[]
  groups: EpCommandResultGroup<TIcon>[]
  /** Matches per scope id, counted before the active scope is applied */
  scopeCounts: Record<string, number>
  /** True when a query long enough to search is in effect */
  searching: boolean
}

export const isSearching = (query: string, minQueryLength = 1): boolean => {
  const length = query.trim().length
  return length > 0 && length >= minQueryLength
}

export const buildResults = <TIcon>({
  groups,
  asyncGroups = [],
  query,
  scope,
  minQueryLength = 1,
  shouldFilter = true,
  filter,
  recentGroup = null,
}: BuildResultsOptions<TIcon>): BuildResultsOutput<TIcon> => {
  const searching = isSearching(query, minQueryLength)
  const scopeCounts: Record<string, number> = {}
  const unscoped: EpCommandResultGroup<TIcon>[] = []

  const sources = searching
    ? [...groups, ...asyncGroups]
    : [...(recentGroup ? [recentGroup] : []), ...groups]

  sources.forEach((group, sourceIndex) => {
    const isAsync = searching && sourceIndex >= groups.length

    // A search-only group also shows when its scope is entered: choosing a
    // scope with nothing typed means "browse these".
    if (!searching && group.searchOnly && !(scope && group.scope === scope)) {
      return
    }

    let items: EpCommandResultItem<TIcon>[]

    if (searching && shouldFilter && !isAsync) {
      const scored: { entry: EpCommandResultItem<TIcon>, score: number }[] = []

      group.items.forEach(item => {
        let score = 0
        let ranges: EpCommandRange[] = []

        if (filter) {
          const result = filter(item, query)
          score = result === true ? 1 : Number(result) || 0
        } else {
          const match = matchItem(item, query)
          if (match) {
            score = match.score
            ranges = match.ranges
          }
        }

        if (score > 0) {
          scored.push({
            entry: { item, groupId: group.id, ranges, index: -1 },
            score,
          })
        }
      })

      // Array.prototype.sort is stable, so equal scores keep consumer order.
      scored.sort((a, b) => b.score - a.score)
      items = scored.map(({ entry }) => entry)
    } else {
      items = group.items.map(item => ({
        item,
        groupId: group.id,
        ranges: [],
        index: -1,
      }))
    }

    if (group.limit != null) items = items.slice(0, group.limit)
    if (items.length === 0) return

    if (group.scope) {
      scopeCounts[group.scope] = (scopeCounts[group.scope] ?? 0) + items.length
    }

    unscoped.push({
      id: group.id,
      label: group.label,
      scope: group.scope,
      items,
    })
  })

  const scoped = scope
    ? unscoped.filter(group => group.scope === scope)
    : unscoped

  const flat: EpCommandResultItem<TIcon>[] = []
  const resultGroups = scoped.map(group => ({
    ...group,
    items: group.items.map(entry => {
      const indexed = { ...entry, index: flat.length }
      flat.push(indexed)
      return indexed
    }),
  }))

  return { groups: resultGroups, flat, scopeCounts, searching }
}

/** Next enabled index in a direction, wrapping at the ends. */
export const stepIndex = <TIcon>(
  flat: EpCommandResultItem<TIcon>[],
  current: number,
  delta: 1 | -1,
): number => {
  const count = flat.length
  if (count === 0) return -1

  let index = current

  for (let i = 0; i < count; i++) {
    index = index === -1
      ? (delta === 1 ? 0 : count - 1)
      : (index + delta + count) % count

    if (!flat[index].item.disabled) return index
  }

  return -1
}

export const firstEnabledIndex = <TIcon>(
  flat: EpCommandResultItem<TIcon>[],
): number => flat.findIndex(entry => !entry.item.disabled)

/** Steps through `[none, ...scopes]`, the order Tab cycles chips in. */
export const cycleScope = (
  available: string[],
  current: string | null,
  delta: 1 | -1,
): string | null => {
  const order: (string | null)[] = [null, ...available]
  const index = Math.max(0, order.indexOf(current))
  return order[(index + delta + order.length) % order.length]
}

// ---------------------------------------------------------------------------
// Items
// ---------------------------------------------------------------------------

export const itemKind = <TIcon>(
  item: EpCommandItemBase<TIcon>,
): EpCommandItemKind => {
  if (item.children?.length) return 'page'
  if (item.view) return 'view'
  if (item.onSelect) return 'action'
  if (item.to != null) return 'route'
  if (item.href) return 'link'
  return 'none'
}

export const defaultActionLabel = <TIcon>(
  item: EpCommandItemBase<TIcon> | undefined,
): string => {
  if (!item) return 'Open'
  if (item.actionLabel) return item.actionLabel

  switch (itemKind(item)) {
    case 'page':
    case 'view':
      return 'Open'
    case 'link':
      return 'Open link'
    case 'route':
      return 'Go to'
    default:
      return 'Run command'
  }
}

/** Every item reachable from these groups, including nested pages. */
export const flattenItems = <TIcon>(
  groups: EpCommandGroupBase<TIcon>[],
): EpCommandItemBase<TIcon>[] => {
  const out: EpCommandItemBase<TIcon>[] = []

  const walk = (list: EpCommandGroupBase<TIcon>[]) => {
    for (const group of list) {
      for (const item of group.items) {
        out.push(item)
        if (item.children) walk(item.children)
      }
    }
  }

  walk(groups)
  return out
}

// ---------------------------------------------------------------------------
// Recents
// ---------------------------------------------------------------------------

/** The serializable part of an item, kept so a recent survives a reload. */
export interface EpCommandRecentSnapshot {
  description?: string
  href?: string
  id: string
  label: string
  meta?: string
  target?: string
  to?: string | Record<string, unknown>
}

export const RECENT_GROUP_ID = '__ep-command-recent'

// Reading localStorage throws in some privacy modes, so even the accessor is
// guarded.
const storage = (): Storage | null => {
  try {
    return typeof window === 'undefined' ? null : window.localStorage
  } catch {
    return null
  }
}

export const readRecents = (storageKey: string): EpCommandRecentSnapshot[] => {
  try {
    const raw = storage()?.getItem(storageKey)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed)
      ? parsed.filter(entry => entry && typeof entry.id === 'string')
      : []
  } catch {
    return []
  }
}

export const writeRecent = <TIcon>(
  storageKey: string,
  item: EpCommandItemBase<TIcon>,
  limit = 5,
): EpCommandRecentSnapshot[] => {
  const snapshot: EpCommandRecentSnapshot = {
    id: item.id,
    label: item.label,
    description: item.description,
    meta: item.meta,
    to: item.to,
    href: item.href,
    target: item.target,
  }
  const next = [
    snapshot,
    ...readRecents(storageKey).filter(entry => entry.id !== item.id),
  ].slice(0, limit)

  try {
    storage()?.setItem(storageKey, JSON.stringify(next))
  } catch {
    // Storage can be full, blocked or absent; recents are a convenience.
  }

  return next
}

export const clearRecents = (storageKey: string): void => {
  try {
    storage()?.removeItem(storageKey)
  } catch {
    // See writeRecent.
  }
}

/**
 * Builds the "Recent" group. A recent resolves to the live item when it still
 * exists, so it keeps its icon and action; otherwise a navigable snapshot is
 * used and anything else is dropped.
 */
export const recentGroupFor = <TIcon>(
  snapshots: EpCommandRecentSnapshot[],
  groups: EpCommandGroupBase<TIcon>[],
  label = 'Recent',
): EpCommandGroupBase<TIcon> | null => {
  if (snapshots.length === 0) return null

  const live = new Map(flattenItems(groups).map(item => [item.id, item]))
  const items: EpCommandItemBase<TIcon>[] = []

  for (const snapshot of snapshots) {
    const item = live.get(snapshot.id)

    if (item) {
      if (!item.disabled) items.push(item)
    } else if (snapshot.to != null || snapshot.href) {
      items.push({ ...snapshot })
    }
  }

  return items.length
    ? { id: RECENT_GROUP_ID, label, items }
    : null
}

// ---------------------------------------------------------------------------
// Keys
// ---------------------------------------------------------------------------

export const isApplePlatform = (): boolean => {
  if (typeof navigator === 'undefined') return false
  const platform =
    (navigator as Navigator & { userAgentData?: { platform?: string } })
      .userAgentData?.platform ?? navigator.platform ?? navigator.userAgent
  return /mac|iphone|ipad|ipod/i.test(platform)
}

const MODIFIERS = new Set([
  'mod',
  'ctrl',
  'control',
  'meta',
  'cmd',
  'command',
  'alt',
  'option',
  'shift',
])

const KEY_ALIASES: Record<string, string> = {
  esc: 'escape',
  return: 'enter',
  up: 'arrowup',
  down: 'arrowdown',
  left: 'arrowleft',
  right: 'arrowright',
  space: ' ',
  del: 'delete',
}

/** `'mod+k'` → `['mod', 'k']` */
export const parseHotkey = (hotkey: string): string[] =>
  hotkey.split('+').map(key => key.trim().toLowerCase()).filter(Boolean)

export const hasModifier = (keys: string[]): boolean =>
  keys.some(key => {
    const k = key.toLowerCase()
    return MODIFIERS.has(k) && k !== 'shift'
  })

/** True when the event is exactly this combination: no extra modifiers. */
export const matchesShortcut = (
  event: KeyboardEvent,
  keys: string[],
): boolean => {
  const apple = isApplePlatform()
  const want = { ctrl: false, meta: false, alt: false, shift: false }
  let main = ''

  for (const raw of keys) {
    const key = raw.toLowerCase()

    if (key === 'mod') want[apple ? 'meta' : 'ctrl'] = true
    else if (key === 'ctrl' || key === 'control') want.ctrl = true
    else if (key === 'meta' || key === 'cmd' || key === 'command') {
      want.meta = true
    } else if (key === 'alt' || key === 'option') want.alt = true
    else if (key === 'shift') want.shift = true
    else main = KEY_ALIASES[key] ?? key
  }

  if (
    event.ctrlKey !== want.ctrl
    || event.metaKey !== want.meta
    || event.altKey !== want.alt
    || event.shiftKey !== want.shift
  ) {
    return false
  }

  if (!main) return false

  const pressed = (event.key ?? '').toLowerCase()
  if (pressed === main) return true

  // Shift and Option change event.key ("!" for shift+1, "π" for alt+p), so
  // single letters and digits also compare the physical key.
  if (/^[a-z]$/.test(main)) return event.code === `Key${main.toUpperCase()}`
  if (/^[0-9]$/.test(main)) return event.code === `Digit${main}`

  return false
}

const APPLE_LABELS: Record<string, string> = {
  mod: '⌘',
  meta: '⌘',
  cmd: '⌘',
  command: '⌘',
  ctrl: '⌃',
  control: '⌃',
  alt: '⌥',
  option: '⌥',
  shift: '⇧',
}

const OTHER_LABELS: Record<string, string> = {
  mod: 'Ctrl',
  meta: 'Win',
  cmd: 'Win',
  command: 'Win',
  ctrl: 'Ctrl',
  control: 'Ctrl',
  alt: 'Alt',
  option: 'Alt',
  shift: 'Shift',
}

const SHARED_LABELS: Record<string, string> = {
  enter: '↵',
  return: '↵',
  escape: 'Esc',
  esc: 'Esc',
  tab: 'Tab',
  backspace: '⌫',
  delete: 'Del',
  arrowup: '↑',
  up: '↑',
  arrowdown: '↓',
  down: '↓',
  arrowleft: '←',
  left: '←',
  arrowright: '→',
  right: '→',
  space: 'Space',
  ' ': 'Space',
}

/** Display text for one key: `mod` → ⌘ on Apple platforms, Ctrl elsewhere. */
export const formatKey = (key: string, apple = isApplePlatform()): string => {
  const k = key.toLowerCase()
  const platformLabel = (apple ? APPLE_LABELS : OTHER_LABELS)[k]

  if (platformLabel) return platformLabel
  if (SHARED_LABELS[k]) return SHARED_LABELS[k]

  return key.length === 1 ? key.toUpperCase() : key
}

/** Spoken form for aria-label: "Command K", "Control Shift P". */
export const describeKeys = (keys: string[], apple = isApplePlatform()) => {
  const names: Record<string, string> = apple
    ? { mod: 'Command', meta: 'Command', cmd: 'Command', ctrl: 'Control' }
    : { mod: 'Control', meta: 'Windows', cmd: 'Windows', ctrl: 'Control' }

  return keys
    .map(key => {
      const k = key.toLowerCase()
      if (names[k]) return names[k]
      if (k === 'alt' || k === 'option') return apple ? 'Option' : 'Alt'
      if (k === 'shift') return 'Shift'
      return formatKey(key, apple)
    })
    .join(' ')
}

/** Matches the typing targets a global hotkey should not hijack. */
export const isEditableTarget = (target: EventTarget | null): boolean => {
  if (!(target instanceof HTMLElement)) return false
  if (target.isContentEditable) return true
  return ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
}
