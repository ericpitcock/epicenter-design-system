<script setup lang="ts">
  import { computed } from 'vue'

  interface Props {
    /** Accessible name, for a slider with no visible label. */
    ariaLabel?: string
    /** If true, disables the slider. */
    disabled?: boolean
    /** Words the value, e.g. "7 colors" for 7. It is shown, and read out in place of the number. */
    formatValue?: (value: number) => string
    /** Label text displayed before the track. It is also the slider's accessible name. */
    label?: string
    /** The highest value. */
    max?: number
    /** The lowest value. */
    min?: number
    /** If true, shows the current value after the track. */
    showValue?: boolean
    /** The size variant of the slider. */
    size?: 'small' | 'default' | 'large'
    /** The distance between values. */
    step?: number
  }

  const {
    ariaLabel = undefined,
    disabled = false,
    formatValue = undefined,
    label = '',
    max = 100,
    min = 0,
    showValue = false,
    size = 'default',
    step = 1,
  } = defineProps<Props>()

  const model = defineModel<number>({ required: true })

  defineOptions({ name: 'EpSlider' })

  const classes = computed(() => ({
    [`ep-slider--${size}`]: size !== 'default',
    'ep-slider--disabled': disabled,
  }))

  const toText = (value: number): string => (formatValue ? formatValue(value) : String(value))

  // Where the value sits between min and max, 0 to 1, and room for the longer
  // of the two ends' text. Both are continuous, so they bind as properties.
  const styles = computed(() => {
    const scale = max > min ? (model.value - min) / (max - min) : 0
    const longest = Math.max(toText(min).length, toText(max).length)
    return {
      '--ep-slider-fill-scale': String(Math.min(1, Math.max(0, scale))),
      '--ep-slider-value-min-width': showValue ? `${longest}ch` : undefined,
    }
  })
</script>

<template>
  <!-- A native range input brings dragging, arrow keys, Home, End and the
       slider role with it. The label wraps it, so clicking the text focuses
       the thumb. -->
  <label
    :class="['ep-slider', classes]"
    :style="styles"
  >
    <span
      v-if="label"
      class="ep-slider__label"
    >
      {{ label }}
    </span>
    <input
      v-model.number="model"
      class="ep-slider__input"
      type="range"
      :min="min"
      :max="max"
      :step="step"
      :disabled="disabled"
      :aria-label="ariaLabel || label || undefined"
      :aria-valuetext="formatValue ? toText(model) : undefined"
    >
    <span
      v-if="showValue"
      class="ep-slider__value"
      aria-hidden="true"
    >
      {{ toText(model) }}
    </span>
  </label>
</template>
