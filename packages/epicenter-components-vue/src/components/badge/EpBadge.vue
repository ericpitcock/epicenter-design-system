<script setup lang="ts">
  interface Props {
    /**
     * The label to display in the badge.
     */
    label?: string
    /**
     * The size of the badge. `default` matches a small button’s height, `large` a default button’s.
     */
    size?: 'default' | 'large'
  }

  const { label = '', size = 'default' } = defineProps<Props>()

  defineOptions({ name: 'EpBadge' })
</script>

<template>
  <div :class="['ep-badge', { [`ep-badge--${size}`]: size !== 'default' }]">
    <span
      v-if="$slots['icon-left']"
      class="ep-badge__icon ep-badge__icon--left"
    >
      <!-- @slot Icon displayed on the left side of the badge label -->
      <slot name="icon-left" />
    </span>
    <span
      v-if="$slots.default || label"
      class="ep-badge__label"
    >
      <!-- @slot Default slot for badge content. Falls back to label prop if not provided. -->
      <slot>{{ label }}</slot>
    </span>
    <span
      v-if="$slots['icon-right']"
      class="ep-badge__icon ep-badge__icon--right"
    >
      <!-- @slot Icon displayed on the right side of the badge label -->
      <slot name="icon-right" />
    </span>
  </div>
</template>
