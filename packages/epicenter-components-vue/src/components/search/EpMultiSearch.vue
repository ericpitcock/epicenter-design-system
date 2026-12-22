<script setup lang="ts">
  import Cancel01 from '@ericpitcock/epicenter-icons-vue/Cancel01'
  import Search01 from '@ericpitcock/epicenter-icons-vue/Search01'
  import { computed, useTemplateRef } from 'vue'

  import { autofillAttrs } from '../../utils/autofill'
  import { parseSearchInput, type SearchQuery, type SearchTerms, toSearchTerms } from '../../utils/search-terms'

  interface Props {
    /** Placeholder shown once there is at least one term. */
    addPlaceholder?: string
    /** Focuses the input on mount. */
    autofocus?: boolean
    /** Disables the input, the pills, and the clear button. */
    disabled?: boolean
    /** Hides the leading search icon. */
    hideIcon?: boolean
    /** Accessible name of the input. */
    label?: string
    /** Placeholder shown while there are no terms. */
    placeholder?: string
    /** The size variant, matching EpInput. */
    size?: 'default' | 'large' | 'xlarge'
  }

  const {
    addPlaceholder = 'Add to your search',
    autofocus = false,
    disabled = false,
    hideIcon = false,
    label = 'Search',
    placeholder = '',
    size = 'default',
  } = defineProps<Props>()

  const emit = defineEmits<{
    /** The terms or an operator changed. Carries AND groups, joined by OR. */
    search: [terms: SearchTerms]
    /** Escape was pressed in the input. */
    esc: []
    /** The input gained focus. */
    focus: []
    /** The input lost focus. */
    blur: []
  }>()

  /** The text being typed, before it becomes a term. */
  const modelValue = defineModel<string>({ default: '' })
  /** The committed terms, in order. */
  const queries = defineModel<SearchQuery[]>('queries', { default: () => [] })

  defineOptions({ name: 'EpMultiSearch' })

  const input = useTemplateRef<HTMLInputElement>('input')

  const classes = computed(() => ({
    [`ep-multi-search--${size}`]: size !== 'default',
    'ep-multi-search--disabled': disabled,
  }))

  const clearable = computed(() => {
    return !disabled && (queries.value.length > 0 || modelValue.value.length > 0)
  })

  const computedPlaceholder = computed(() => {
    return queries.value.length ? addPlaceholder : placeholder
  })

  const commit = (next: SearchQuery[]): void => {
    queries.value = next
    emit('search', toSearchTerms(next))
  }

  const focusInput = (): void => {
    input.value?.focus()
  }

  const onEnter = (event: KeyboardEvent): void => {
    // Enter that confirms an IME composition is not a submit.
    if (event.isComposing) return

    const { operator, text, typedOperator } = parseSearchInput(modelValue.value, queries.value.length > 0)

    if (text) {
      event.preventDefault()
      modelValue.value = ''
      commit([...queries.value, { operator, text }])
    } else if (typedOperator) {
      // An operator alone waits in the input for its term.
      event.preventDefault()
      modelValue.value = `${operator} `
    }
  }

  const onBackspace = (event: KeyboardEvent): void => {
    // Holding the key to erase text must not run on into the pills.
    if (event.repeat || modelValue.value !== '' || !queries.value.length) return
    commit(queries.value.slice(0, -1))
  }

  const onEsc = (): void => {
    input.value?.blur()
    emit('esc')
  }

  const onRemove = (index: number): void => {
    commit(queries.value.filter((_, i) => i !== index))
    // The button that had focus is gone.
    focusInput()
  }

  const onToggleOperator = (index: number): void => {
    commit(queries.value.map((query, i) => {
      return i === index
        ? { ...query, operator: query.operator === 'AND' ? 'OR' : 'AND' }
        : query
    }))
  }

  const onClear = (): void => {
    const hadQueries = queries.value.length > 0
    modelValue.value = ''
    if (hadQueries) commit([])
    focusInput()
  }

  defineExpose({ focus: focusInput })
</script>

<template>
  <div :class="['ep-multi-search', classes]">
    <div
      v-if="!hideIcon"
      class="ep-multi-search__icon"
      @click="focusInput"
    >
      <!-- @slot Replaces the leading search icon -->
      <slot name="icon-left">
        <search01 />
      </slot>
    </div>
    <div
      class="ep-multi-search__field"
      @click.self="focusInput"
    >
      <template
        v-for="(query, index) in queries"
        :key="index"
      >
        <button
          v-if="index > 0"
          type="button"
          class="ep-multi-search__operator"
          :aria-label="`${query.operator}, switch to ${query.operator === 'AND' ? 'OR' : 'AND'}`"
          :disabled="disabled"
          @click="onToggleOperator(index)"
        >
          {{ query.operator }}
        </button>
        <button
          type="button"
          class="ep-multi-search__query"
          :aria-label="`${query.text}, remove`"
          :disabled="disabled"
          @click="onRemove(index)"
        >
          <span class="ep-multi-search__query-text">{{ query.text }}</span>
          <cancel01 aria-hidden="true" />
        </button>
      </template>
      <input
        ref="input"
        v-model="modelValue"
        class="ep-multi-search__input"
        type="text"
        data-focus-ring="none"
        v-bind="autofillAttrs()"
        :aria-label="label"
        :autofocus="autofocus"
        :disabled="disabled"
        :placeholder="computedPlaceholder"
        @blur="emit('blur')"
        @focus="emit('focus')"
        @keydown.backspace="onBackspace"
        @keydown.enter="onEnter"
        @keydown.esc="onEsc"
      >
    </div>
    <button
      v-if="clearable"
      type="button"
      class="ep-multi-search__clear"
      aria-label="Clear search"
      @click="onClear"
    >
      <cancel01 aria-hidden="true" />
    </button>
  </div>
</template>
