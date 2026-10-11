<script setup lang="ts">
  import { computed } from 'vue'

  interface Props {
    /** Hides the amount and animates a sweep instead, for work of unknown length. */
    indeterminate?: boolean
    /** Accessible name. Required unless the bar is labelled by aria-labelledby. */
    label?: string
    /** The value that means complete. */
    max?: number
    /** The size of the bar. */
    size?: 'small' | 'default' | 'large'
    /** Fill color. */
    status?: 'primary' | 'success' | 'warning' | 'danger'
    /** Current progress, from 0 to `max`. Clamped. */
    value?: number
  }

  const {
    indeterminate = false,
    label = undefined,
    max = 100,
    size = 'default',
    status = 'primary',
    value = 0,
  } = defineProps<Props>()

  defineOptions({ name: 'EpProgressBar' })

  const clamped = computed(() => Math.min(Math.max(value, 0), max))

  const fraction = computed(() => (max > 0 ? clamped.value / max : 0))

  const classes = computed(() => ({
    [`ep-progress-bar--${size}`]: size !== 'default',
    [`ep-progress-bar--${status}`]: status !== 'primary',
    'ep-progress-bar--indeterminate': indeterminate,
  }))
</script>

<template>
  <div
    :class="['ep-progress-bar', classes]"
    role="progressbar"
    :aria-label="label"
    aria-valuemin="0"
    :aria-valuemax="max"
    :aria-valuenow="indeterminate ? undefined : clamped"
    :style="{ '--ep-progress-bar-fill-scale': fraction }"
  >
    <div class="ep-progress-bar__fill" />
  </div>
</template>
