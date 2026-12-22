<script setup lang="ts">
  import ArrowTurnBackward from '@ericpitcock/epicenter-icons-vue/ArrowTurnBackward'
  import Cancel01 from '@ericpitcock/epicenter-icons-vue/Cancel01'
  import {
    computed,
    getCurrentInstance,
    nextTick,
    onBeforeUnmount,
    onMounted,
    ref,
    shallowRef,
    useId,
    useTemplateRef,
    watch,
  } from 'vue'

  import type {
    EpCommandContext,
    EpCommandFilter,
    EpCommandGroup,
    EpCommandItem,
    EpCommandRecentsOptions,
    EpCommandResultItem,
    EpCommandScope,
    EpCommandSearch,
    EpCommandViewAction,
  } from '../../types'
  import { autofillAttrs } from '../../utils/autofill'
  import {
    buildResults,
    clearRecents as clearStoredRecents,
    cycleScope,
    defaultActionLabel,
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
  import EpKbd from '../kbd/EpKbd.vue'
  import EpLoaderSpin from '../loaders/EpLoaderSpin.vue'

  interface Props {
    /** Focus the input on mount (skipped on touch devices) */
    autofocus?: boolean
    /** Show a Close button in the footer on phones */
    closable?: boolean
    /** Footer text when a search finds nothing */
    emptyText?: string
    /** Replaces the built-in fuzzy matcher */
    filter?: EpCommandFilter
    /** Rows, in groups */
    groups?: EpCommandGroup[]
    /** Accessible name for the input and list */
    label?: string
    /** Queries shorter than this show the home view, as if empty */
    minQueryLength?: number
    /** Called with each item's `to`; defaults to the app's vue-router */
    navigate?: (to: string | Record<string, unknown>) => unknown
    placeholder?: string
    /** Keep a "Recent" group, stored in localStorage under `storageKey` */
    recents?: EpCommandRecentsOptions
    /** Narrow the search to a subset of groups (chips, prefixes, Tab) */
    scopes?: EpCommandScope[]
    /** Fetches extra groups for a query, debounced and aborted on change */
    search?: EpCommandSearch
    /** Debounce for `search`, in ms */
    searchDebounce?: number
    /** False hands filtering to the consumer: groups render as given */
    shouldFilter?: boolean
  }

  const {
    autofocus = false,
    closable = false,
    emptyText = 'No results',
    filter = undefined,
    groups = [],
    label = 'Command palette',
    minQueryLength = 1,
    navigate = undefined,
    placeholder = 'Search…',
    recents = undefined,
    scopes = [],
    search = undefined,
    searchDebounce = 200,
    shouldFilter = true,
  } = defineProps<Props>()

  const emit = defineEmits<{
    close: []
    'page-change': [item: EpCommandItem | null]
    select: [item: EpCommandItem, ctx: EpCommandContext]
    'view-change': [view: string | null]
  }>()

  const slots = defineSlots<{
    /** Leading icon in the input row */
    'input-icon'?: () => unknown
    /** Footer, left: a logo or icon */
    brand?: () => unknown
    /** Replaces a row's content */
    item?: (props: {
      item: EpCommandItem
      selected: boolean
      segments: { text: string, match: boolean }[]
    }) => unknown
    /** Extra content before a row's meta, e.g. a favourite star */
    'item-trailing'?: (props: { item: EpCommandItem, selected: boolean }) => unknown
    /** Custom views: `#view-<key>` for an item with `view: '<key>'` */
    [view: `view-${string}`]: (props: EpCommandContext) => unknown
  }>()
  /** The query, without any scope prefix */
  const query = defineModel<string>('query', { default: '' })
  /** The active scope's id */
  const scope = defineModel<string | null>('scope', { default: null })

  defineOptions({ name: 'EpCommand' })

  const id = useId()
  const listId = `${id}-list`
  const optionId = (index: number): string => `${id}-option-${index}`
  const groupLabelId = (groupId: string): string => `${id}-group-${groupId}`

  const rootEl = useTemplateRef<HTMLDivElement>('root')
  const inputEl = useTemplateRef<HTMLInputElement>('input')
  const listEl = useTemplateRef<HTMLDivElement>('list')
  const viewEl = useTemplateRef<HTMLDivElement>('view')

  // --- Pages and views -----------------------------------------------------

  interface Page {
    groups: EpCommandGroup[]
    item: EpCommandItem
  }

  const pages = ref<Page[]>([])
  const view = shallowRef<{ item: EpCommandItem, key: string } | null>(null)
  const viewAction = shallowRef<EpCommandViewAction | null>(null)

  const currentGroups = computed(() => {
    return pages.value.at(-1)?.groups ?? groups
  })

  // --- Async search --------------------------------------------------------

  const asyncGroups = shallowRef<EpCommandGroup[]>([])
  const loading = ref(false)
  let controller: AbortController | null = null
  let debounceTimer: ReturnType<typeof setTimeout> | undefined

  const cancelSearch = (): void => {
    clearTimeout(debounceTimer)
    controller?.abort()
    controller = null
    loading.value = false
  }

  const runSearch = (): void => {
    cancelSearch()

    const q = query.value.trim()
    const canSearch = search
      && pages.value.length === 0
      && q.length > 0
      && q.length >= minQueryLength

    if (!canSearch) {
      asyncGroups.value = []
      return
    }

    loading.value = true
    debounceTimer = setTimeout(() => {
      const current = new AbortController()
      controller = current

      Promise.resolve(search(q, { scope: scope.value, signal: current.signal }))
        .then(result => {
          if (!current.signal.aborted) asyncGroups.value = result ?? []
        })
        .catch(() => {
          if (!current.signal.aborted) asyncGroups.value = []
        })
        .finally(() => {
          if (controller === current) {
            controller = null
            loading.value = false
          }
        })
    }, searchDebounce)
  }

  watch([query, scope, () => pages.value.length], runSearch)
  onBeforeUnmount(cancelSearch)

  // --- Results -------------------------------------------------------------

  const recentSnapshots = ref(recents ? readRecents(recents.storageKey) : [])

  const recentGroup = computed(() => {
    if (!recents || pages.value.length > 0 || scope.value) return null
    return recentGroupFor(recentSnapshots.value, groups, recents.label)
  })

  const results = computed(() => buildResults({
    groups: currentGroups.value,
    asyncGroups: asyncGroups.value,
    query: query.value,
    scope: scope.value,
    minQueryLength,
    shouldFilter,
    filter,
    recentGroup: recentGroup.value,
  }))

  const flat = computed(() => results.value.flat)

  const activeScope = computed(() => {
    return scopes.find(s => s.id === scope.value) ?? null
  })

  /** Scopes worth a chip: they have matches, or they are the active one */
  const chipScopes = computed(() => {
    if (!results.value.searching && !scope.value) return []

    return scopes.filter(s => {
      return (results.value.scopeCounts[s.id] ?? 0) > 0 || s.id === scope.value
    })
  })

  const showChips = computed(() => {
    return chipScopes.value.length > 1 || (scope.value !== null && chipScopes.value.length > 0)
  })

  const hasNoResults = computed(() => {
    return results.value.searching && flat.value.length === 0 && !loading.value
  })

  // Typing a scope's prefix (`>`) at the start of the query enters the scope.
  watch(query, value => {
    if (scope.value) return

    const parsed = parsePrefix(value, scopes)

    if (parsed) {
      scope.value = parsed.scope.id
      query.value = parsed.query
    }
  })

  // --- Highlight -----------------------------------------------------------

  const highlighted = ref(-1)
  const keyboardMode = ref(false)
  let lastPointer = { x: -1, y: -1 }

  const highlightedEntry = computed(() => flat.value[highlighted.value])

  // The first row is highlighted whenever the results change, so Enter and the
  // footer label always agree. If the query is unchanged (async results
  // landing) the highlighted row keeps its place.
  let lastQueryKey = ''

  watch(flat, list => {
    const queryKey = `${pages.value.length}|${scope.value}|${query.value}`
    const previous = highlightedEntry.value

    if (queryKey === lastQueryKey && previous) {
      const kept = list.findIndex(entry => {
        return entry.item.id === previous.item.id && entry.groupId === previous.groupId
      })

      if (kept !== -1) {
        highlighted.value = kept
        return
      }
    }

    lastQueryKey = queryKey
    highlighted.value = firstEnabledIndex(list)
  }, { immediate: true })

  const scrollToHighlighted = (): void => {
    nextTick(() => {
      const list = listEl.value
      const index = highlighted.value

      if (!list || index < 0) return

      if (index === firstEnabledIndex(flat.value)) {
        list.scrollTop = 0
      } else if (index === flat.value.length - 1) {
        list.scrollTop = list.scrollHeight
      } else {
        list.querySelector(`#${CSS.escape(optionId(index))}`)
          ?.scrollIntoView({ block: 'nearest' })
      }
    })
  }

  const move = (delta: 1 | -1): void => {
    keyboardMode.value = true
    highlighted.value = stepIndex(flat.value, highlighted.value, delta)
    scrollToHighlighted()
  }

  // A resting cursor fires mouse events while the list scrolls under it, so
  // only real pointer movement takes the highlight from the keyboard.
  const onPointerMove = (event: PointerEvent, entry: EpCommandResultItem): void => {
    if (event.clientX === lastPointer.x && event.clientY === lastPointer.y) return

    lastPointer = { x: event.clientX, y: event.clientY }
    keyboardMode.value = false

    if (!entry.item.disabled) highlighted.value = entry.index
  }

  // --- Navigation ----------------------------------------------------------

  const focusInput = (): void => {
    nextTick(() => inputEl.value?.focus())
  }

  const reset = (): void => {
    cancelSearch()
    asyncGroups.value = []
    pages.value = []
    view.value = null
    viewAction.value = null
    query.value = ''
    scope.value = null
  }

  const close = (): void => {
    reset()
    emit('close')
  }

  const closeView = (): void => {
    view.value = null
    viewAction.value = null
    emit('view-change', null)
    focusInput()
  }

  const back = (): void => {
    if (view.value) {
      closeView()
      return
    }

    if (pages.value.length === 0) return

    pages.value = pages.value.slice(0, -1)
    query.value = ''
    scope.value = null
    emit('page-change', pages.value.at(-1)?.item ?? null)
    focusInput()
  }

  const makeContext = (item: EpCommandItem): EpCommandContext => ({
    item,
    query: query.value,
    scope: scope.value,
    close,
    back,
    setQuery: (value: string) => {
      query.value = value
    },
    setAction: (action: EpCommandViewAction | null) => {
      viewAction.value = action
    },
  })

  const viewContext = computed(() => {
    return view.value ? makeContext(view.value.item) : null
  })

  const instance = getCurrentInstance()

  // No vue-router import: the package does not depend on it. The app's router,
  // when there is one, is on the global properties.
  const goTo = (to: string | Record<string, unknown>): void => {
    if (navigate) {
      navigate(to)
      return
    }

    const router = instance?.appContext.config.globalProperties.$router as
      | { push: (to: unknown) => unknown }
      | undefined

    if (router) {
      router.push(to)
    } else if (typeof to === 'string') {
      window.location.assign(to)
    }
  }

  const openLink = (item: EpCommandItem, newTab: boolean): void => {
    if (!item.href) return

    if (newTab || item.target === '_blank') {
      window.open(item.href, '_blank', 'noopener')
    } else if (item.target) {
      window.open(item.href, item.target)
    } else {
      window.location.assign(item.href)
    }
  }

  const focusView = (): void => {
    nextTick(() => {
      const target = viewEl.value?.querySelector<HTMLElement>(
        'input, textarea, select, button, [href], [tabindex]:not([tabindex="-1"])',
      )
      ;(target ?? rootEl.value)?.focus()
    })
  }

  const select = async (
    item: EpCommandItem,
    { newTab = false }: { newTab?: boolean } = {},
  ): Promise<void> => {
    if (item.disabled) return

    const kind = itemKind(item)
    const ctx = makeContext(item)

    emit('select', item, ctx)

    if (kind === 'page') {
      pages.value = [...pages.value, { item, groups: item.children ?? [] }]
      query.value = ''
      scope.value = null
      emit('page-change', item)
      focusInput()
      return
    }

    if (recents) {
      recentSnapshots.value = writeRecent(recents.storageKey, item, recents.limit)
    }

    if (kind === 'view' && item.view) {
      view.value = { item, key: item.view }
      viewAction.value = null
      emit('view-change', item.view)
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

  const runViewAction = (): void => {
    const action = viewAction.value
    if (action && !action.disabled) action.run()
  }

  const clearQuery = (): void => {
    query.value = ''
    focusInput()
  }

  const onChipClick = (scopeId: string): void => {
    scope.value = scope.value === scopeId ? null : scopeId
  }

  // --- Keyboard ------------------------------------------------------------

  const onInputKeydown = (event: KeyboardEvent): void => {
    if (event.isComposing) return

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
        const entry = highlightedEntry.value
        if (entry) select(entry.item, { newTab: event.metaKey || event.ctrlKey })
        break
      }
      case 'Tab':
        if (!showChips.value) return
        event.preventDefault()
        scope.value = cycleScope(
          chipScopes.value.map(s => s.id),
          scope.value,
          event.shiftKey ? -1 : 1,
        )
        break
      case 'Backspace': {
        const input = event.target as HTMLInputElement
        if (query.value !== '' || input.selectionStart !== 0) return

        if (scope.value) {
          event.preventDefault()
          scope.value = null
        } else if (pages.value.length > 0) {
          event.preventDefault()
          back()
        }
        break
      }
    }
  }

  // Escape steps back one level at a time: view, page, query, scope, then
  // closes. Calling preventDefault lets a host's own Escape handler tell that
  // the palette used the key.
  const escape = (): void => {
    if (view.value || pages.value.length > 0) back()
    else if (query.value) query.value = ''
    else if (scope.value) scope.value = null
    else close()
  }

  const onRootKeydown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || event.isComposing) return

    if (event.key === 'Escape') {
      event.preventDefault()
      escape()
      return
    }

    if (view.value) {
      if (matchesShortcut(event, viewAction.value?.shortcut ?? ['mod', 'enter'])) {
        event.preventDefault()
        runViewAction()
      }
      return
    }

    // Item shortcuts, only with a modifier so they never swallow typing.
    for (const group of currentGroups.value) {
      for (const item of group.items) {
        if (
          item.shortcut
          && !item.disabled
          && hasModifier(item.shortcut)
          && matchesShortcut(event, item.shortcut)
        ) {
          event.preventDefault()
          select(item)
          return
        }
      }
    }
  }

  // --- Display -------------------------------------------------------------

  const tokens = computed(() => {
    const list = pages.value.map(page => page.item.label)
    if (activeScope.value) list.push(activeScope.value.label)
    return list
  })

  const inputLabel = computed(() => [label, ...tokens.value].join(', '))

  const footerLabel = computed(() => {
    return highlightedEntry.value
      ? defaultActionLabel(highlightedEntry.value.item)
      : ''
  })

  const status = computed(() => {
    if (!results.value.searching) return ''
    if (loading.value && flat.value.length === 0) return ''
    if (flat.value.length === 0) return emptyText
    return `${flat.value.length} ${flat.value.length === 1 ? 'result' : 'results'}`
  })

  const singleCount = computed(() => {
    if (showChips.value || chipScopes.value.length !== 1) return ''
    const only = chipScopes.value[0]
    return `${results.value.scopeCounts[only.id] ?? 0} ${only.label}`
  })

  const isCoarsePointer = (): boolean => {
    return typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches
  }

  const focus = (): void => {
    if (view.value) focusView()
    else focusInput()
  }

  const clearRecents = (): void => {
    if (!recents) return
    clearStoredRecents(recents.storageKey)
    recentSnapshots.value = []
  }

  onMounted(() => {
    // Phones would raise the keyboard over the list.
    if (autofocus && !isCoarsePointer()) inputEl.value?.focus()
  })

  defineExpose({ back, clearRecents, close, focus, reset, select })
</script>

<template>
  <div
    ref="root"
    :class="['ep-command', { 'ep-command--view': view }]"
    tabindex="-1"
    @keydown="onRootKeydown"
  >
    <div class="ep-command__header">
      <span
        v-if="slots['input-icon'] && !view"
        class="ep-command__header-icon"
      >
        <!-- @slot Leading icon in the input row -->
        <slot name="input-icon" />
      </span>
      <template v-if="view">
        <span class="ep-command__title">
          {{ view.item.viewTitle ?? view.item.label }}
        </span>
      </template>
      <template v-else>
        <span
          v-for="(token, index) in tokens"
          :key="index"
          class="ep-command__token"
        >{{ token }}</span>
        <input
          ref="input"
          v-model="query"
          class="ep-command__input"
          type="text"
          role="combobox"
          v-bind="autofillAttrs()"
          autocapitalize="off"
          spellcheck="false"
          enterkeyhint="go"
          aria-autocomplete="list"
          data-focus-ring="none"
          :aria-label="inputLabel"
          :aria-expanded="flat.length > 0"
          :aria-controls="listId"
          :aria-activedescendant="highlightedEntry ? optionId(highlighted) : undefined"
          :placeholder="activeScope?.placeholder ?? placeholder"
          :autofocus="autofocus || undefined"
          @keydown="onInputKeydown"
        >
        <span
          v-if="loading"
          class="ep-command__loader"
        >
          <ep-loader-spin />
        </span>
      </template>
      <button
        v-if="query && !view"
        type="button"
        class="ep-command__clear"
        aria-label="Clear search"
        tabindex="-1"
        @mousedown.prevent
        @click="clearQuery"
      >
        <cancel01 />
      </button>
      <span
        v-else
        class="ep-command__header-spacer"
      />
    </div>

    <div
      v-if="view && viewContext"
      ref="view"
      :class="['ep-command__view', { 'ep-command__view--compact': view.item.viewCompact }]"
    >
      <!-- @slot `view-<key>`: the custom view for an item with `view: '<key>'`; receives the context (close, back, setAction…) -->
      <slot
        :name="`view-${view.key}`"
        v-bind="viewContext"
      />
    </div>

    <div
      v-show="!view && results.groups.length > 0"
      :id="listId"
      ref="list"
      role="listbox"
      class="ep-command__list"
      :aria-label="label"
    >
      <div
        v-for="group in results.groups"
        :key="group.id"
        role="group"
        class="ep-command__group"
        :aria-labelledby="group.label ? groupLabelId(group.id) : undefined"
      >
        <div
          v-if="group.label"
          :id="groupLabelId(group.id)"
          class="ep-command__group-label"
          role="presentation"
        >
          {{ group.label }}
        </div>
        <div
          v-for="entry in group.items"
          :id="optionId(entry.index)"
          :key="`${group.id}:${entry.item.id}`"
          role="option"
          :aria-selected="entry.index === highlighted"
          :aria-disabled="entry.item.disabled || undefined"
          :class="[
            'ep-command__item',
            {
              'ep-command__item--selected': entry.index === highlighted,
              'ep-command__item--disabled': entry.item.disabled,
            },
          ]"
          @mousedown.prevent
          @pointermove="onPointerMove($event, entry)"
          @click="select(entry.item, { newTab: $event.metaKey || $event.ctrlKey })"
        >
          <!-- @slot Replaces a row's content -->
          <slot
            name="item"
            :item="entry.item"
            :selected="entry.index === highlighted"
            :segments="segmentLabel(entry.item.label, entry.ranges)"
          >
            <span
              v-if="entry.item.icon"
              class="ep-command__item-icon"
            >
              <component :is="entry.item.icon" />
            </span>
            <span class="ep-command__item-text">
              <span class="ep-command__item-label">
                <template
                  v-for="(segment, i) in segmentLabel(entry.item.label, entry.ranges)"
                  :key="i"
                >
                  <mark
                    v-if="segment.match"
                    class="ep-command__match"
                  >{{ segment.text }}</mark>
                  <template v-else>{{ segment.text }}</template>
                </template>
              </span>
              <span
                v-if="entry.item.description"
                class="ep-command__item-description"
              >{{ entry.item.description }}</span>
            </span>
            <span
              v-if="slots['item-trailing']"
              class="ep-command__item-trailing"
            >
              <!-- @slot Extra content before a row's meta, e.g. a favourite star -->
              <slot
                name="item-trailing"
                :item="entry.item"
                :selected="entry.index === highlighted"
              />
            </span>
            <span
              v-if="entry.item.meta"
              class="ep-command__item-meta"
            >{{ entry.item.meta }}</span>
            <ep-kbd
              v-if="entry.item.shortcut"
              class="ep-command__item-shortcut"
              :keys="entry.item.shortcut"
            />
          </slot>
        </div>
      </div>
    </div>

    <div class="ep-command__footer">
      <div class="ep-command__footer-info">
        <!-- @slot Footer, left: a logo or icon -->
        <slot
          v-if="!showChips"
          name="brand"
        />
        <span v-if="hasNoResults">{{ emptyText }}</span>
        <div
          v-else-if="showChips"
          class="ep-command__scopes"
          role="group"
          aria-label="Filter results"
        >
          <button
            v-for="chip in chipScopes"
            :key="chip.id"
            type="button"
            tabindex="-1"
            :class="['ep-command__chip', { 'ep-command__chip--selected': chip.id === scope }]"
            :aria-pressed="chip.id === scope"
            @mousedown.prevent
            @click="onChipClick(chip.id)"
          >
            {{ results.scopeCounts[chip.id] ?? 0 }} {{ chip.label }}
          </button>
          <ep-kbd
            class="ep-command__scopes-hint"
            :keys="['tab']"
          />
        </div>
        <span v-else-if="singleCount">{{ singleCount }}</span>
      </div>

      <button
        v-if="closable || view || pages.length > 0"
        type="button"
        class="ep-command__footer-close"
        @click="view || pages.length > 0 ? back() : close()"
      >
        {{ view || pages.length > 0 ? 'Back' : 'Close' }}
      </button>

      <button
        v-if="view"
        type="button"
        class="ep-command__footer-action ep-command__footer-action--button"
        :disabled="viewAction?.disabled"
        @click="viewAction ? runViewAction() : back()"
      >
        {{ viewAction?.label ?? 'Back' }}
        <ep-kbd :keys="viewAction ? (viewAction.shortcut ?? ['mod', 'enter']) : ['esc']" />
      </button>
      <div
        v-else-if="footerLabel"
        class="ep-command__footer-action"
        aria-hidden="true"
      >
        {{ footerLabel }}
        <arrow-turn-backward />
      </div>
    </div>

    <div
      class="ep-command__status"
      role="status"
      aria-live="polite"
    >
      {{ status }}
    </div>
  </div>
</template>
