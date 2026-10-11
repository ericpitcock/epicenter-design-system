# EpSegmentedControl



## Props
| Name | Description | Type | Default |
|------|-------------|------|---------|
| `ariaLabel` | Accessible name for the group. | `string` | `-` |
| `disabled` | Disables every option. | `boolean` | `-` |
| `options` | The choices, in order. | `Array` | `-` |
| `size` | The size of every button, as on EpButton. | `Size` | `-` |
| `variant` | The button variant the selected option takes. | `union` | `-` |


::: info
This component does not use events, slots.
:::

## Component Code

```vue
<script setup lang="ts">
  import { computed, useTemplateRef } from 'vue'

  import type { SegmentedOption, Size } from '../../types'
  import EpButton from '../button/EpButton.vue'

  interface Props {
    /** Accessible name for the group. */
    ariaLabel?: string
    /** Disables every option. */
    disabled?: boolean
    /** The choices, in order. */
    options: SegmentedOption[]
    /** The size of every button, as on EpButton. */
    size?: Size
    /** The button variant the selected option takes. */
    variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger'
  }

  const {
    ariaLabel = undefined,
    disabled = false,
    options,
    size = 'default',
    variant = 'primary',
  } = defineProps<Props>()

  const model = defineModel<string | number>({ required: true })

  defineOptions({ name: 'EpSegmentedControl' })

  // The look is the button-group pattern: joined EpButtons, the selected one
  // in a variant. This component adds what the pattern lacked on its own —
  // radio semantics, a single Tab stop and arrow-key selection.
  const group = useTemplateRef<HTMLDivElement>('group')

  const isEnabled = (option: SegmentedOption): boolean => !disabled && !option.disabled

  // Roving tabindex: the group is one Tab stop, landing on the selected option,
  // or on the first enabled one when nothing selectable is selected.
  const focusIndex = computed(() => {
    const selected = options.findIndex(option => option.value === model.value && isEnabled(option))
    return selected !== -1 ? selected : options.findIndex(isEnabled)
  })

  // Variant first, group marker last: EpButton skips its hover and active
  // styles for a class containing `--selected`.
  const selectedClasses = computed(() => [`ep-button-var--${variant}`, 'ep-button-group--selected'])

  const onSelect = (option: SegmentedOption): void => {
    if (!isEnabled(option)) return
    model.value = option.value
  }

  // Radio-group keyboard model: arrows move and select together, wrapping and
  // skipping disabled options; Home and End jump to the ends.
  const onKeydown = (event: KeyboardEvent, index: number): void => {
    const enabled = options
      .map((option, i) => (isEnabled(option) ? i : -1))
      .filter(i => i !== -1)
    if (enabled.length === 0) return

    const position = enabled.indexOf(index)
    let next: number | undefined

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        next = enabled[(position + 1) % enabled.length]
        break
      case 'ArrowLeft':
      case 'ArrowUp':
        next = enabled[(position - 1 + enabled.length) % enabled.length]
        break
      case 'Home':
        next = enabled[0]
        break
      case 'End':
        next = enabled[enabled.length - 1]
        break
      default:
        return
    }

    event.preventDefault()
    onSelect(options[next])
    // By position in the DOM, not by template ref: refs collected in a v-for
    // are not guaranteed to follow the source order.
    group.value?.querySelectorAll<HTMLElement>('[role="radio"]')[next]?.focus()
  }
</script>

<template>
  <div
    ref="group"
    class="ep-button-group ep-segmented-control"
    role="radiogroup"
    :aria-label="ariaLabel"
    :aria-disabled="disabled || undefined"
  >
    <ep-button
      v-for="(option, index) in options"
      :key="option.value"
      :size="size"
      :disabled="!isEnabled(option)"
      role="radio"
      :aria-checked="option.value === model"
      :tabindex="index === focusIndex ? 0 : -1"
      :class="option.value === model ? selectedClasses : undefined"
      @click="onSelect(option)"
      @keydown="onKeydown($event, index)"
    >
      <template
        v-if="option.icon"
        #icon-left
      >
        <component :is="option.icon" />
      </template>
      {{ option.label }}
    </ep-button>
  </div>
</template>

```