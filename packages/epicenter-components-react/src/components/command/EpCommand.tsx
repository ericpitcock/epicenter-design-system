import { ArrowTurnBackward } from '@ericpitcock/epicenter-icons-react/ArrowTurnBackward.jsx'
import { Cancel01 } from '@ericpitcock/epicenter-icons-react/Cancel01.jsx'
import {
  ChangeEvent,
  forwardRef,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { To, useInRouterContext, useNavigate } from 'react-router-dom'

import { useLatest } from '../../hooks/useLatest'
import { autofillAttrs } from '../../utils/autofill'
import {
  buildResults,
  clearRecents as clearStoredRecents,
  cycleScope,
  defaultActionLabel,
  EpCommandContext as CommandContext,
  EpCommandFilter as CommandFilter,
  EpCommandGroupBase,
  EpCommandItemBase,
  EpCommandRecentsOptions,
  EpCommandResultItem,
  EpCommandScope,
  EpCommandSegment,
  EpCommandViewAction,
  firstEnabledIndex,
  hasModifier,
  itemKind,
  matchesShortcut,
  parsePrefix,
  readRecents,
  recentGroupFor,
  segmentLabel,
  stepIndex,
  writeRecent,
} from '../../utils/command-core'
import { EpKbd } from '../kbd/EpKbd'
import { EpLoaderSpin } from '../loaders/EpLoaderSpin'

export type {
  EpCommandItemKind,
  EpCommandRange,
  EpCommandRecentsOptions,
  EpCommandScope,
  EpCommandSearchOptions,
  EpCommandSegment,
  EpCommandViewAction,
} from '../../utils/command-core'

/** A row in EpCommand. Selecting it opens `children`, a `view`, runs `onSelect`, navigates to `to`, or opens `href`, in that order. */
export type EpCommandItem = EpCommandItemBase<ReactNode>

/** A titled set of rows, optionally tied to a scope or hidden until searched */
export type EpCommandGroup = EpCommandGroupBase<ReactNode>

/** Handed to an item's `onSelect`, the component's `onSelect` and custom views */
export type EpCommandContext = CommandContext<ReactNode>

/** Replaces the built-in fuzzy matcher */
export type EpCommandFilter = CommandFilter<ReactNode>

/** Fetches extra groups for a query; aborted when the query changes */
export type EpCommandSearch = (
  query: string,
  options: { scope: string | null, signal: AbortSignal },
) => Promise<EpCommandGroup[]>

export interface EpCommandRenderItemProps {
  item: EpCommandItem
  segments: EpCommandSegment[]
  selected: boolean
}

export interface EpCommandProps {
  /** Focus the input on mount (skipped on touch devices) */
  autofocus?: boolean
  /** Footer, left: a logo or icon */
  brand?: ReactNode
  className?: string
  /** Show a Close button in the footer on phones */
  closable?: boolean
  /** Initial query when uncontrolled */
  defaultQuery?: string
  /** Initial scope when uncontrolled */
  defaultScope?: string | null
  /** Footer text when a search finds nothing */
  emptyText?: string
  /** Replaces the built-in fuzzy matcher */
  filter?: EpCommandFilter
  /** Rows, in groups */
  groups?: EpCommandGroup[]
  /** Leading icon in the input row */
  inputIcon?: ReactNode
  /** Accessible name for the input and list */
  label?: string
  /** Queries shorter than this show the home view, as if empty */
  minQueryLength?: number
  /** Called with each item's `to`; defaults to react-router's navigate */
  navigate?: (to: string | Record<string, unknown>) => unknown
  /** Called when the palette closes (Escape on an empty query, or an item ran) */
  onClose?: () => void
  /** Called when a nested page opens or closes */
  onPageChange?: (item: EpCommandItem | null) => void
  /** Called with the query, without any scope prefix */
  onQueryChange?: (query: string) => void
  /** Called with the active scope's id */
  onScopeChange?: (scope: string | null) => void
  /** Called for every selection, before the item's own behavior runs */
  onSelect?: (item: EpCommandItem, ctx: EpCommandContext) => void
  /** Called when a custom view opens or closes */
  onViewChange?: (view: string | null) => void
  placeholder?: string
  /** The query, controlled */
  query?: string
  /** Keep a "Recent" group, stored in localStorage under `storageKey` */
  recents?: EpCommandRecentsOptions
  /** Replaces a row's content */
  renderItem?: (props: EpCommandRenderItemProps) => ReactNode
  /** Extra content before a row's meta, e.g. a favourite star */
  renderItemTrailing?: (item: EpCommandItem, selected: boolean) => ReactNode
  /** Renders the custom view for an item with `view: key` */
  renderView?: (key: string, ctx: EpCommandContext) => ReactNode
  /** The active scope, controlled */
  scope?: string | null
  /** Narrow the search to a subset of groups (chips, prefixes, Tab) */
  scopes?: EpCommandScope[]
  /** Fetches extra groups for a query, debounced and aborted on change */
  search?: EpCommandSearch
  /** Debounce for `search`, in ms */
  searchDebounce?: number
  /** False hands filtering to the consumer: groups render as given */
  shouldFilter?: boolean
}

export interface EpCommandHandle {
  back: () => void
  clearRecents: () => void
  close: () => void
  focus: () => void
  reset: () => void
  select: (item: EpCommandItem, options?: { newTab?: boolean }) => Promise<void>
}

const EMPTY_GROUPS: EpCommandGroup[] = []
const EMPTY_SCOPES: EpCommandScope[] = []

const useControllable = <T,>(
  value: T | undefined,
  defaultValue: T,
  onChange?: (value: T) => void,
): [T, (next: T) => void] => {
  const [inner, setInner] = useState(defaultValue)
  const controlled = value !== undefined
  const onChangeRef = useLatest(onChange)

  const set = useCallback((next: T) => {
    if (!controlled) setInner(next)
    onChangeRef.current?.(next)
  }, [controlled, onChangeRef])

  return [controlled ? value : inner, set]
}

interface Page {
  groups: EpCommandGroup[]
  item: EpCommandItem
}

const isCoarsePointer = () =>
  typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches

const EpCommandInner = forwardRef<EpCommandHandle, EpCommandProps>(({
  autofocus = false,
  brand,
  className,
  closable = false,
  defaultQuery = '',
  defaultScope = null,
  emptyText = 'No results',
  filter,
  groups = EMPTY_GROUPS,
  inputIcon,
  label = 'Command palette',
  minQueryLength = 1,
  navigate,
  onClose,
  onPageChange,
  onQueryChange,
  onScopeChange,
  onSelect,
  onViewChange,
  placeholder = 'Search…',
  query: queryProp,
  recents,
  renderItem,
  renderItemTrailing,
  renderView,
  scope: scopeProp,
  scopes = EMPTY_SCOPES,
  search,
  searchDebounce = 200,
  shouldFilter = true,
}, ref) => {
  const [query, setQueryState] = useControllable(queryProp, defaultQuery, onQueryChange)
  const [scope, setScope] = useControllable<string | null>(scopeProp, defaultScope, onScopeChange)

  const id = useId()
  const listId = `${id}-list`
  const optionId = (index: number) => `${id}-option-${index}`
  const groupLabelId = (groupId: string) => `${id}-group-${groupId}`

  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<HTMLDivElement>(null)

  // --- Pages and views -----------------------------------------------------

  const [pages, setPages] = useState<Page[]>([])
  const [view, setView] = useState<{ item: EpCommandItem, key: string } | null>(null)
  const [viewAction, setViewAction] = useState<EpCommandViewAction | null>(null)

  const currentGroups = pages.length ? pages[pages.length - 1].groups : groups

  // Typing a scope's prefix (`>`) at the start of the query enters the scope.
  const setQuery = useCallback((value: string) => {
    if (!scope) {
      const parsed = parsePrefix(value, scopes)
      if (parsed) {
        setScope(parsed.scope.id)
        setQueryState(parsed.query)
        return
      }
    }
    setQueryState(value)
  }, [scope, scopes, setScope, setQueryState])

  // --- Async search --------------------------------------------------------

  const [asyncGroups, setAsyncGroups] = useState<EpCommandGroup[]>(EMPTY_GROUPS)
  const [loading, setLoading] = useState(false)
  const searchRef = useLatest(search)

  useEffect(() => {
    const q = query.trim()
    const fn = searchRef.current
    const canSearch = fn
      && pages.length === 0
      && q.length > 0
      && q.length >= minQueryLength

    if (!canSearch) {
      setAsyncGroups(EMPTY_GROUPS)
      setLoading(false)
      return
    }

    const controller = new AbortController()
    setLoading(true)

    const timer = setTimeout(() => {
      Promise.resolve(fn(q, { scope, signal: controller.signal }))
        .then(result => {
          if (!controller.signal.aborted) setAsyncGroups(result ?? EMPTY_GROUPS)
        })
        .catch(() => {
          if (!controller.signal.aborted) setAsyncGroups(EMPTY_GROUPS)
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false)
        })
    }, searchDebounce)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [query, scope, pages.length, minQueryLength, searchDebounce, searchRef])

  // --- Results -------------------------------------------------------------

  const [recentSnapshots, setRecentSnapshots] = useState(() => {
    return recents ? readRecents(recents.storageKey) : []
  })

  const recentGroup = useMemo(() => {
    if (!recents || pages.length > 0 || scope) return null
    return recentGroupFor(recentSnapshots, groups, recents.label)
  }, [recents, pages.length, scope, recentSnapshots, groups])

  const results = useMemo(() => buildResults({
    groups: currentGroups,
    asyncGroups,
    query,
    scope,
    minQueryLength,
    shouldFilter,
    filter,
    recentGroup,
  }), [currentGroups, asyncGroups, query, scope, minQueryLength, shouldFilter, filter, recentGroup])

  const flat = results.flat
  const activeScope = scopes.find(s => s.id === scope) ?? null

  /** Scopes worth a chip: they have matches, or they are the active one */
  const chipScopes = useMemo(() => {
    if (!results.searching && !scope) return EMPTY_SCOPES
    return scopes.filter(s => (results.scopeCounts[s.id] ?? 0) > 0 || s.id === scope)
  }, [results, scope, scopes])

  const showChips = chipScopes.length > 1 || (scope !== null && chipScopes.length > 0)
  const hasNoResults = results.searching && flat.length === 0 && !loading

  // --- Highlight -----------------------------------------------------------

  const [highlighted, setHighlightedState] = useState(-1)
  // Mirrors the state synchronously: key repeat can deliver several keydowns
  // before React re-renders, and each has to step from the last one.
  const highlightedIndex = useRef(-1)
  const setHighlighted = (index: number) => {
    highlightedIndex.current = index
    setHighlightedState(index)
  }
  const keyboardMode = useRef(false)
  const lastPointer = useRef({ x: -1, y: -1 })
  const lastQueryKey = useRef<string | null>(null)
  const highlightedEntry: EpCommandResultItem<ReactNode> | undefined = flat[highlighted]
  const highlightedRef = useLatest(highlightedEntry)

  // The first row is highlighted whenever the results change, so Enter and the
  // footer label always agree. If the query is unchanged (async results
  // landing) the highlighted row keeps its place.
  useLayoutEffect(() => {
    const queryKey = `${pages.length}|${scope}|${query}`
    const previous = highlightedRef.current

    if (queryKey === lastQueryKey.current && previous) {
      const kept = flat.findIndex(entry => {
        return entry.item.id === previous.item.id && entry.groupId === previous.groupId
      })

      if (kept !== -1) {
        setHighlighted(kept)
        return
      }
    }

    lastQueryKey.current = queryKey
    setHighlighted(firstEnabledIndex(flat))
    // Only a new result list resets the highlight.
  }, [flat])

  const scrollToIndex = (index: number) => {
    requestAnimationFrame(() => {
      const list = listRef.current
      if (!list || index < 0) return

      if (index === firstEnabledIndex(flat)) {
        list.scrollTop = 0
      } else if (index === flat.length - 1) {
        list.scrollTop = list.scrollHeight
      } else {
        list.querySelector(`#${CSS.escape(optionId(index))}`)
          ?.scrollIntoView({ block: 'nearest' })
      }
    })
  }

  const move = (delta: 1 | -1) => {
    keyboardMode.current = true
    const next = stepIndex(flat, highlightedIndex.current, delta)
    setHighlighted(next)
    scrollToIndex(next)
  }

  // A resting cursor fires mouse events while the list scrolls under it, so
  // only real pointer movement takes the highlight from the keyboard.
  const onPointerMove = (event: ReactPointerEvent, entry: EpCommandResultItem<ReactNode>) => {
    const { clientX: x, clientY: y } = event
    if (x === lastPointer.current.x && y === lastPointer.current.y) return

    lastPointer.current = { x, y }
    keyboardMode.current = false

    if (!entry.item.disabled) setHighlighted(entry.index)
  }

  // --- Navigation ----------------------------------------------------------

  const focusInput = () => {
    setTimeout(() => inputRef.current?.focus())
  }

  const onCloseRef = useLatest(onClose)
  const onPageChangeRef = useLatest(onPageChange)
  const onViewChangeRef = useLatest(onViewChange)

  const reset = useCallback(() => {
    setAsyncGroups(EMPTY_GROUPS)
    setPages([])
    setView(null)
    setViewAction(null)
    setQueryState('')
    setScope(null)
  }, [setQueryState, setScope])

  const close = useCallback(() => {
    reset()
    onCloseRef.current?.()
  }, [reset, onCloseRef])

  const stateRef = useLatest({ view, pages })

  const back = useCallback(() => {
    const { view: currentView, pages: currentPages } = stateRef.current

    if (currentView) {
      setView(null)
      setViewAction(null)
      onViewChangeRef.current?.(null)
      setTimeout(() => inputRef.current?.focus())
      return
    }

    if (currentPages.length === 0) return

    const next = currentPages.slice(0, -1)
    setPages(next)
    setQueryState('')
    setScope(null)
    onPageChangeRef.current?.(next.length ? next[next.length - 1].item : null)
    setTimeout(() => inputRef.current?.focus())
  }, [stateRef, onViewChangeRef, onPageChangeRef, setQueryState, setScope])

  const valuesRef = useLatest({ query, scope })

  const makeContext = useCallback((item: EpCommandItem): EpCommandContext => ({
    item,
    query: valuesRef.current.query,
    scope: valuesRef.current.scope,
    close,
    back,
    setQuery: (value: string) => setQueryState(value),
    setAction: (action: EpCommandViewAction | null) => setViewAction(action),
  }), [valuesRef, close, back, setQueryState])

  // Stable for the life of a view, so a view can call setAction in an effect.
  const viewContext = useMemo(() => {
    return view ? makeContext(view.item) : null
  }, [view, makeContext])

  const goTo = (to: string | Record<string, unknown>) => {
    if (navigate) {
      navigate(to)
    } else if (typeof to === 'string') {
      window.location.assign(to)
    }
  }

  const openLink = (item: EpCommandItem, newTab: boolean) => {
    if (!item.href) return

    if (newTab || item.target === '_blank') {
      window.open(item.href, '_blank', 'noopener')
    } else if (item.target) {
      window.open(item.href, item.target)
    } else {
      window.location.assign(item.href)
    }
  }

  const focusView = () => {
    setTimeout(() => {
      const target = viewRef.current?.querySelector<HTMLElement>(
        'input, textarea, select, button, [href], [tabindex]:not([tabindex="-1"])',
      )
      ;(target ?? rootRef.current)?.focus()
    })
  }

  const select = async (item: EpCommandItem, { newTab = false } = {}) => {
    if (item.disabled) return

    const kind = itemKind(item)
    const ctx = makeContext(item)

    onSelect?.(item, ctx)

    if (kind === 'page') {
      setPages(current => [...current, { item, groups: item.children ?? [] }])
      setQueryState('')
      setScope(null)
      onPageChange?.(item)
      focusInput()
      return
    }

    if (recents) {
      setRecentSnapshots(writeRecent(recents.storageKey, item, recents.limit))
    }

    if (kind === 'view' && item.view) {
      setView({ item, key: item.view })
      setViewAction(null)
      onViewChange?.(item.view)
      focusView()
      return
    }

    await item.onSelect?.(ctx)

    if (item.to != null) {
      goTo(item.to)
    } else if (item.href) {
      openLink(item, newTab)
    }

    if (item.closeOnSelect ?? true) close()
  }

  const runViewAction = () => {
    if (viewAction && !viewAction.disabled) viewAction.run()
  }

  // --- Keyboard ------------------------------------------------------------

  const onInputKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        move(1)
        break
      case 'ArrowUp':
        event.preventDefault()
        move(-1)
        break
      case 'Enter': {
        event.preventDefault()
        const entry = flat[highlightedIndex.current]
        if (entry) select(entry.item, { newTab: event.metaKey || event.ctrlKey })
        break
      }
      case 'Tab':
        if (!showChips) return
        event.preventDefault()
        setScope(cycleScope(chipScopes.map(s => s.id), scope, event.shiftKey ? -1 : 1))
        break
      case 'Backspace':
        if (query !== '' || event.currentTarget.selectionStart !== 0) return

        if (scope) {
          event.preventDefault()
          setScope(null)
        } else if (pages.length > 0) {
          event.preventDefault()
          back()
        }
        break
    }
  }

  // Escape steps back one level at a time: view, page, query, scope, then
  // closes. Calling preventDefault lets a host's own Escape handler tell that
  // the palette used the key.
  const escape = () => {
    if (view || pages.length > 0) back()
    else if (query) setQueryState('')
    else if (scope) setScope(null)
    else close()
  }

  const onRootKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const native = event.nativeEvent
    if (event.defaultPrevented || native.isComposing) return

    if (event.key === 'Escape') {
      event.preventDefault()
      escape()
      return
    }

    if (view) {
      if (matchesShortcut(native, viewAction?.shortcut ?? ['mod', 'enter'])) {
        event.preventDefault()
        runViewAction()
      }
      return
    }

    // Item shortcuts, only with a modifier so they never swallow typing.
    for (const group of currentGroups) {
      for (const item of group.items) {
        if (
          item.shortcut
          && !item.disabled
          && hasModifier(item.shortcut)
          && matchesShortcut(native, item.shortcut)
        ) {
          event.preventDefault()
          select(item)
          return
        }
      }
    }
  }

  // --- Display -------------------------------------------------------------

  const tokens = pages.map(page => page.item.label)
  if (activeScope) tokens.push(activeScope.label)

  const inputLabel = [label, ...tokens].join(', ')
  const footerLabel = highlightedEntry ? defaultActionLabel(highlightedEntry.item) : ''

  let status = ''
  if (results.searching && !(loading && flat.length === 0)) {
    status = flat.length === 0
      ? emptyText
      : `${flat.length} ${flat.length === 1 ? 'result' : 'results'}`
  }

  let singleCount = ''
  if (!showChips && chipScopes.length === 1) {
    const only = chipScopes[0]
    singleCount = `${results.scopeCounts[only.id] ?? 0} ${only.label}`
  }

  const clearRecents = () => {
    if (!recents) return
    clearStoredRecents(recents.storageKey)
    setRecentSnapshots([])
  }

  useImperativeHandle(ref, () => ({
    back,
    clearRecents,
    close,
    focus: () => (view ? focusView() : focusInput()),
    reset,
    select,
  }))

  useEffect(() => {
    // Phones would raise the keyboard over the list.
    if (autofocus && !isCoarsePointer()) inputRef.current?.focus()
    // Mount only.
  }, [])

  const inPageOrView = view != null || pages.length > 0
  const rootClass = [
    'ep-command',
    view ? 'ep-command--view' : '',
    className ?? '',
  ].filter(Boolean).join(' ')

  return (
    <div
      ref={rootRef}
      className={rootClass}
      tabIndex={-1}
      onKeyDown={onRootKeyDown}
    >
      <div className="ep-command__header">
        {inputIcon != null && !view && (
          <span className="ep-command__header-icon">{inputIcon}</span>
        )}
        {view
          ? (
            <span className="ep-command__title">
              {view.item.viewTitle ?? view.item.label}
            </span>
          )
          : (
            <>
              {tokens.map((token, index) => (
                <span key={index} className="ep-command__token">{token}</span>
              ))}
              <input
                ref={inputRef}
                value={query}
                className="ep-command__input"
                type="text"
                role="combobox"
                {...autofillAttrs()}
                autoCapitalize="off"
                spellCheck={false}
                enterKeyHint="go"
                aria-autocomplete="list"
                data-focus-ring="none"
                aria-label={inputLabel}
                aria-expanded={flat.length > 0}
                aria-controls={listId}
                aria-activedescendant={highlightedEntry ? optionId(highlighted) : undefined}
                placeholder={activeScope?.placeholder ?? placeholder}
                autoFocus={autofocus || undefined}
                onChange={(event: ChangeEvent<HTMLInputElement>) => setQuery(event.target.value)}
                onKeyDown={onInputKeyDown}
              />
              {loading && (
                <span className="ep-command__loader"><EpLoaderSpin /></span>
              )}
            </>
          )}
        {query && !view
          ? (
            <button
              type="button"
              className="ep-command__clear"
              aria-label="Clear search"
              tabIndex={-1}
              onMouseDown={event => event.preventDefault()}
              onClick={() => {
                setQueryState('')
                focusInput()
              }}
            >
              <Cancel01 />
            </button>
          )
          : <span className="ep-command__header-spacer" />}
      </div>

      {view && viewContext && (
        <div
          ref={viewRef}
          className={`ep-command__view${view.item.viewCompact ? ' ep-command__view--compact' : ''}`}
        >
          {renderView?.(view.key, viewContext)}
        </div>
      )}

      <div
        id={listId}
        ref={listRef}
        role="listbox"
        className="ep-command__list"
        aria-label={label}
        hidden={view != null || results.groups.length === 0}
      >
        {results.groups.map(group => (
          <div
            key={group.id}
            role="group"
            className="ep-command__group"
            aria-labelledby={group.label ? groupLabelId(group.id) : undefined}
          >
            {group.label && (
              <div
                id={groupLabelId(group.id)}
                className="ep-command__group-label"
                role="presentation"
              >
                {group.label}
              </div>
            )}
            {group.items.map(entry => {
              const { item } = entry
              const selected = entry.index === highlighted
              const segments = segmentLabel(item.label, entry.ranges)
              const itemClass = [
                'ep-command__item',
                selected ? 'ep-command__item--selected' : '',
                item.disabled ? 'ep-command__item--disabled' : '',
              ].filter(Boolean).join(' ')

              return (
                <div
                  key={`${group.id}:${item.id}`}
                  id={optionId(entry.index)}
                  role="option"
                  aria-selected={selected}
                  aria-disabled={item.disabled || undefined}
                  className={itemClass}
                  onMouseDown={event => event.preventDefault()}
                  onPointerMove={event => onPointerMove(event, entry)}
                  onClick={event => select(item, { newTab: event.metaKey || event.ctrlKey })}
                >
                  {renderItem
                    ? renderItem({ item, selected, segments })
                    : (
                      <>
                        {item.icon != null && (
                          <span className="ep-command__item-icon">{item.icon}</span>
                        )}
                        <span className="ep-command__item-text">
                          <span className="ep-command__item-label">
                            {segments.map((segment, i) => segment.match
                              ? <mark key={i} className="ep-command__match">{segment.text}</mark>
                              : <span key={i}>{segment.text}</span>)}
                          </span>
                          {item.description && (
                            <span className="ep-command__item-description">
                              {item.description}
                            </span>
                          )}
                        </span>
                        {renderItemTrailing && (
                          <span className="ep-command__item-trailing">
                            {renderItemTrailing(item, selected)}
                          </span>
                        )}
                        {item.meta && (
                          <span className="ep-command__item-meta">{item.meta}</span>
                        )}
                        {item.shortcut && (
                          <EpKbd className="ep-command__item-shortcut" keys={item.shortcut} />
                        )}
                      </>
                    )}
                </div>
              )
            })}
          </div>
        ))}
      </div>

      <div className="ep-command__footer">
        <div className="ep-command__footer-info">
          {!showChips && brand}
          {hasNoResults
            ? <span>{emptyText}</span>
            : showChips
              ? (
                <div className="ep-command__scopes" role="group" aria-label="Filter results">
                  {chipScopes.map(chip => (
                    <button
                      key={chip.id}
                      type="button"
                      tabIndex={-1}
                      className={`ep-command__chip${chip.id === scope ? ' ep-command__chip--selected' : ''}`}
                      aria-pressed={chip.id === scope}
                      onMouseDown={event => event.preventDefault()}
                      onClick={() => setScope(scope === chip.id ? null : chip.id)}
                    >
                      {results.scopeCounts[chip.id] ?? 0} {chip.label}
                    </button>
                  ))}
                  <EpKbd className="ep-command__scopes-hint" keys={['tab']} />
                </div>
              )
              : singleCount && <span>{singleCount}</span>}
        </div>

        {(closable || inPageOrView) && (
          <button
            type="button"
            className="ep-command__footer-close"
            onClick={() => (inPageOrView ? back() : close())}
          >
            {inPageOrView ? 'Back' : 'Close'}
          </button>
        )}

        {view
          ? (
            <button
              type="button"
              className="ep-command__footer-action ep-command__footer-action--button"
              disabled={viewAction?.disabled}
              onClick={() => (viewAction ? runViewAction() : back())}
            >
              {viewAction?.label ?? 'Back'}
              <EpKbd keys={viewAction ? (viewAction.shortcut ?? ['mod', 'enter']) : ['esc']} />
            </button>
          )
          : footerLabel && (
            <div className="ep-command__footer-action" aria-hidden="true">
              {footerLabel}
              <ArrowTurnBackward />
            </div>
          )}
      </div>

      <div className="ep-command__status" role="status" aria-live="polite">
        {status}
      </div>
    </div>
  )
})

EpCommandInner.displayName = 'EpCommandInner'

const EpCommandWithRouter = forwardRef<EpCommandHandle, EpCommandProps>((props, ref) => {
  const routerNavigate = useNavigate()
  return (
    <EpCommandInner
      {...props}
      ref={ref}
      navigate={to => routerNavigate(to as To)}
    />
  )
})

EpCommandWithRouter.displayName = 'EpCommandWithRouter'

/**
 * A command palette: search, scopes, nested pages, actions, navigation and
 * custom views. Inside a react-router tree, items with `to` navigate through
 * it; outside one, a string `to` falls back to a full page load.
 */
export const EpCommand = forwardRef<EpCommandHandle, EpCommandProps>((props, ref) => {
  // Whether there is a router never changes for a mounted component, so this
  // picks one subtree for good; useNavigate only runs where it can.
  const inRouter = useInRouterContext()

  return inRouter && !props.navigate
    ? <EpCommandWithRouter {...props} ref={ref} />
    : <EpCommandInner {...props} ref={ref} />
})

EpCommand.displayName = 'EpCommand'
