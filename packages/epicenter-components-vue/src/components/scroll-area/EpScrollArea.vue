<script setup lang="ts">
  import { computed, useTemplateRef } from 'vue'

  const {
    label,
    focusable = true,
    flush = false,
    hideScrollbar = false,
  } = defineProps<Props>()

  defineOptions({ name: 'EpScrollArea' })

  interface Props {
    /** Removes the scroll space after the last item. */
    flush?: boolean
    /**
     * Makes the area a tab stop so keyboard users can scroll it. Turn off
     * when the content has its own focusable items, such as a menu.
     */
    focusable?: boolean
    /** Hides the scrollbar while keeping the area scrollable. */
    hideScrollbar?: boolean
    /** Names the region for assistive tech. Adds role="region" when set. */
    label?: string
  }

  const scrollArea = useTemplateRef<HTMLDivElement>('scrollArea')

  const classes = computed(() => [
    'ep-scroll-area',
    flush && 'ep-scroll-area--flush',
    hideScrollbar && 'ep-scroll-area--no-scrollbar',
  ])

  defineExpose({
    scrollArea,
  })
</script>

<template>
  <div
    ref="scrollArea"
    :class="classes"
    :role="label ? 'region' : undefined"
    :aria-label="label"
    :tabindex="focusable ? 0 : undefined"
  >
    <div class="ep-scroll-area__content">
      <!-- @slot Scrollable content -->
      <slot />
    </div>
  </div>
</template>
