# EpMultiSearch



## Usage

Each term becomes a pill when Enter is pressed. An operator sits between every two
terms; it starts as `OR`, and clicking it switches it. Typing `AND` or `OR` before a
term sets the operator directly. Clicking a term removes it, and so does Backspace in
an empty input.

`search` fires whenever the terms or an operator change. It carries groups of terms: an
item matches when every term in at least one group matches, so `a AND b OR c` is
`[['a', 'b'], ['c']]`. `useSearch` takes that value as is, and `matchesSearchTerms`
applies it to a string.

```vue
<script setup>
  import { EpMultiSearch, useSearch } from '@ericpitcock/epicenter-components-vue'

  const { onSearchUpdate, searchedData } = useSearch(data)
</script>

<template>
  <ep-multi-search
    placeholder="Search alerts…"
    @search="onSearchUpdate"
  />
</template>
```

Bind `v-model:queries` to set or read the terms from outside. Each one is
`{ text, operator }`, where `operator` joins it to the term before.

    

## Props
| Name | Description | Type | Default |
|------|-------------|------|---------|
| `addPlaceholder` | Placeholder shown once there is at least one term. | `string` | `-` |
| `autofocus` | Focuses the input on mount. | `boolean` | `-` |
| `disabled` | Disables the input, the pills, and the clear button. | `boolean` | `-` |
| `hideIcon` | Hides the leading search icon. | `boolean` | `-` |
| `label` | Accessible name of the input. | `string` | `-` |
| `placeholder` | Placeholder shown while there are no terms. | `string` | `-` |
| `size` | The size variant, matching EpInput. | `union` | `-` |

## Events
| Name    | Description                 | Payload    |
|---------|-----------------------------|------------|
| `search` | The terms or an operator changed. Carries AND groups, joined by OR. | - |
| `esc` | Escape was pressed in the input. | - |
| `focus` | The input gained focus. | - |
| `blur` | The input lost focus. | - |

## Slots
| Name | Description |
|------|-------------|
| `icon-left` | Replaces the leading search icon |

## CSS Custom Properties

Set any of these with a selector that matches `.ep-multi-search` itself. The published
stylesheet is wrapped in a cascade layer, so a plain selector in your own CSS wins —
no `!important`, no `:deep()`, no need to out-specify.

Target the component's own element, not an ancestor: the component declares these
defaults on its root class, and a declaration on the element beats an inherited one.

```css
.my-app .ep-multi-search {
  --ep-multi-search-bg-color: /* … */;
}
```

### Surface

| Property | Default | State |
|---|---|---|
| `--ep-multi-search-bg-color` | `var(--interface-foreground)` | — |
| `--ep-multi-search-operator-bg-color` | `var(--amber-300)` | — |
| `--ep-multi-search-operator-hover-bg-color` | `var(--amber-400)` | hover |
| `--ep-multi-search-query-bg-color` | `var(--primary-color)` | — |
| `--ep-multi-search-query-hover-bg-color` | `var(--primary-color--600)` | hover |

### Border

| Property | Default | State |
|---|---|---|
| `--ep-multi-search-border-color` | `var(--border-color)` | — |
| `--ep-multi-search-border-radius` | `var(--border-radius--default)` | — |
| `--ep-multi-search-border-style` | `solid` | — |
| `--ep-multi-search-border-width` | `var(--border-width--hairline)` | — |
| `--ep-multi-search-disabled-border-color` | `var(--border-color--disabled)` | disabled |
| `--ep-multi-search-query-border-radius` | `var(--border-radius--default)` | — |

### Text

| Property | Default | State |
|---|---|---|
| `--ep-multi-search-caret-color` | `var(--primary-color)` | — |
| `--ep-multi-search-clear-hover-text-color` | `var(--text-color--loud)` | hover |
| `--ep-multi-search-clear-text-color` | `var(--text-color)` | — |
| `--ep-multi-search-disabled-text-color` | `var(--text-color--disabled)` | disabled |
| `--ep-multi-search-font-size` | `var(--font-size--default)` | — |
| `--ep-multi-search-icon-text-color` | `var(--text-color)` | — |
| `--ep-multi-search-operator-font-size` | `var(--font-size--tiny)` | — |
| `--ep-multi-search-operator-text-color` | `hsl(var(--gray-500))` | — |
| `--ep-multi-search-placeholder-text-color` | `var(--text-color--subtle)` | — |
| `--ep-multi-search-query-font-size` | `var(--font-size--small)` | — |
| `--ep-multi-search-query-text-color` | `var(--primary-color--contrast)` | — |
| `--ep-multi-search-text-color` | `var(--text-color--loud)` | — |

### Spacing

| Property | Default | State |
|---|---|---|
| `--ep-multi-search-gap` | `var(--space--1)` | — |
| `--ep-multi-search-padding-block` | `calc(var(--ep-multi-search-min-height) / 2 - var(--ep-multi-search-border-width) - var(--ep-multi-search-query-height) / 2)` | — |
| `--ep-multi-search-padding-inline` | `var(--control-padding-inline--default)` | — |
| `--ep-multi-search-query-gap` | `0.5rem` | — |
| `--ep-multi-search-query-padding-inline` | `var(--space--2)` | — |

### Box

| Property | Default | State |
|---|---|---|
| `--ep-multi-search-icon-width` | `var(--control-icon-width--default)` | — |
| `--ep-multi-search-input-min-width` | `14rem` | — |
| `--ep-multi-search-min-height` | `var(--control-height--default)` | — |
| `--ep-multi-search-query-height` | `2rem` | — |
| `--ep-multi-search-query-icon-size` | `1em` | — |
| `--ep-multi-search-width` | `100%` | — |

### Effect

| Property | Default | State |
|---|---|---|
| `--ep-multi-search-query-disabled-opacity` | `0.5` | disabled |

### Layout

| Property | Default | State |
|---|---|---|
| `--ep-multi-search-query-icon-stroke-width` | `3px` | — |

## Component Code

```vue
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

```

## Styles (SCSS)

```scss
@use '../mixins/mixins' as *;

.ep-multi-search {
  // Box. The height is a minimum: the control grows as its pills wrap.
  --ep-multi-search-width: 100%;
  --ep-multi-search-min-height: var(--control-height--default);
  // Centers one row of pills in the minimum height, so the first row keeps its
  // place beside the icon when more rows follow.
  --ep-multi-search-padding-block: calc(var(--ep-multi-search-min-height) / 2 - var(--ep-multi-search-border-width) - var(--ep-multi-search-query-height) / 2);
  --ep-multi-search-padding-inline: var(--control-padding-inline--default);
  --ep-multi-search-gap: var(--space--1);

  // Surface
  --ep-multi-search-bg-color: var(--interface-foreground);

  // Border
  --ep-multi-search-border-width: var(--border-width--hairline);
  --ep-multi-search-border-style: solid;
  --ep-multi-search-border-color: var(--border-color);
  --ep-multi-search-border-radius: var(--border-radius--default);
  --ep-multi-search-disabled-border-color: var(--border-color--disabled);

  // Text
  --ep-multi-search-font-size: var(--font-size--default);
  --ep-multi-search-text-color: var(--text-color--loud);
  --ep-multi-search-caret-color: var(--primary-color);
  --ep-multi-search-placeholder-text-color: var(--text-color--subtle);
  --ep-multi-search-disabled-text-color: var(--text-color--disabled);

  // The field wraps to a new row before the input gets narrower than this.
  --ep-multi-search-input-min-width: 14rem;

  // The leading icon and the clear button
  --ep-multi-search-icon-width: var(--control-icon-width--default);
  --ep-multi-search-icon-text-color: var(--text-color);
  --ep-multi-search-clear-text-color: var(--text-color);
  --ep-multi-search-clear-hover-text-color: var(--text-color--loud);

  // Pills: one per term, with an operator between each pair
  --ep-multi-search-query-height: 2rem;
  --ep-multi-search-query-gap: 0.5rem;
  --ep-multi-search-query-padding-inline: var(--space--2);
  --ep-multi-search-query-border-radius: var(--border-radius--default);
  --ep-multi-search-query-font-size: var(--font-size--small);
  --ep-multi-search-query-bg-color: var(--primary-color);
  --ep-multi-search-query-text-color: var(--primary-color--contrast);
  --ep-multi-search-query-hover-bg-color: var(--primary-color--600);
  --ep-multi-search-query-icon-size: 1em;
  // In the icon's own viewBox units, so it scales with the icon.
  // stylelint-disable-next-line unit-disallowed-list
  --ep-multi-search-query-icon-stroke-width: 3px;
  --ep-multi-search-query-disabled-opacity: 0.5;
  --ep-multi-search-operator-font-size: var(--font-size--tiny);
  --ep-multi-search-operator-bg-color: var(--amber-300);
  --ep-multi-search-operator-text-color: hsl(var(--gray-500));
  --ep-multi-search-operator-hover-bg-color: var(--amber-400);

  display: flex;
  width: var(--ep-multi-search-width);
  // Not auto, so a flex row or grid cell can't stretch it taller than its pills.
  height: fit-content;
  min-height: var(--ep-multi-search-min-height);
  align-items: flex-start;
  border-width: var(--ep-multi-search-border-width);
  border-style: var(--ep-multi-search-border-style);
  border-color: var(--ep-multi-search-border-color);
  border-radius: var(--ep-multi-search-border-radius);
  background: var(--ep-multi-search-bg-color);
  color: var(--ep-multi-search-text-color);
  font-size: var(--ep-multi-search-font-size);

  // Only the input's focus rings the whole control. The buttons inside draw
  // their own ring, so the two never stack.
  &:has(.ep-multi-search__input:focus-visible) {
    outline: var(--focus-outline);
    outline-offset: var(--focus-outline-offset);
  }

  &--large {
    --ep-multi-search-min-height: var(--control-height--large);
    --ep-multi-search-padding-inline: var(--control-padding-inline--large);
    --ep-multi-search-icon-width: var(--control-icon-width--large);
  }

  &--xlarge {
    --ep-multi-search-min-height: var(--control-height--xlarge);
    --ep-multi-search-padding-inline: var(--control-padding-inline--xlarge);
    --ep-multi-search-icon-width: var(--control-icon-width--xlarge);
  }

  // As tall as a one-row control, so both stay on the first row as it grows.
  &__icon,
  &__clear {
    display: flex;
    width: var(--ep-multi-search-icon-width);
    height: calc(var(--ep-multi-search-min-height) - 2 * var(--ep-multi-search-border-width));
    flex: none;
    align-items: center;
    justify-content: center;
  }

  &__icon {
    color: var(--ep-multi-search-icon-text-color);
  }

  &__clear {
    border-radius: var(--ep-multi-search-border-radius);
    color: var(--ep-multi-search-clear-text-color);
    cursor: pointer;

    @include hover {
      color: var(--ep-multi-search-clear-hover-text-color);
    }
  }

  &__field {
    display: flex;
    min-width: 0;
    min-height: calc(var(--ep-multi-search-min-height) - 2 * var(--ep-multi-search-border-width));
    flex: 1;
    flex-wrap: wrap;
    align-content: center;
    align-items: center;
    cursor: text;
    gap: var(--ep-multi-search-gap);
    padding-block: var(--ep-multi-search-padding-block);
    padding-inline: var(--ep-multi-search-padding-inline);
  }

  &__icon + &__field {
    padding-inline-start: 0;
  }

  &__query,
  &__operator {
    display: inline-flex;
    max-width: 100%;
    height: var(--ep-multi-search-query-height);
    align-items: center;
    border-radius: var(--ep-multi-search-query-border-radius);
    cursor: pointer;
    font-size: var(--ep-multi-search-query-font-size);
    gap: var(--ep-multi-search-query-gap);
    padding-inline: var(--ep-multi-search-query-padding-inline);

    &:disabled {
      cursor: default;
      opacity: var(--ep-multi-search-query-disabled-opacity);
      pointer-events: none;
    }
  }

  &__query {
    // --ep-icon-size is declared by the icon's own unlayered rule, which beats
    // this one; width and height are the properties it reads from outside.
    --ep-icon-width: var(--ep-multi-search-query-icon-size);
    --ep-icon-height: var(--ep-multi-search-query-icon-size);
    --ep-icon-stroke-width: var(--ep-multi-search-query-icon-stroke-width);

    background: var(--ep-multi-search-query-bg-color);
    color: var(--ep-multi-search-query-text-color);

    @include hover {
      background: var(--ep-multi-search-query-hover-bg-color);
    }

    .ep-icon {
      flex: none;
    }
  }

  &__query-text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__operator {
    background: var(--ep-multi-search-operator-bg-color);
    color: var(--ep-multi-search-operator-text-color);
    font-size: var(--ep-multi-search-operator-font-size);

    @include hover {
      background: var(--ep-multi-search-operator-hover-bg-color);
    }
  }

  // The wrapper owns the focus ring, so the input opts out of the global one
  // with data-focus-ring="none" (see utilities/_accessibility.scss).
  &__input {
    min-width: 0;
    height: var(--ep-multi-search-query-height);
    // A basis rather than a min-width, so it still fits a narrower container.
    flex: 1 1 var(--ep-multi-search-input-min-width);
    caret-color: var(--ep-multi-search-caret-color);

    &::placeholder {
      color: var(--ep-multi-search-placeholder-text-color);
    }
  }

  &--disabled {
    --ep-multi-search-border-color: var(--ep-multi-search-disabled-border-color);
    --ep-multi-search-text-color: var(--ep-multi-search-disabled-text-color);
    --ep-multi-search-icon-text-color: var(--ep-multi-search-disabled-text-color);
    --ep-multi-search-placeholder-text-color: var(--ep-multi-search-disabled-text-color);

    .ep-multi-search__field {
      cursor: default;
    }
  }
}

```