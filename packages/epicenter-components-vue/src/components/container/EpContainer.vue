<script setup lang="ts">
  import { normalizeClass, useAttrs, useTemplateRef } from 'vue'

  defineOptions({ name: 'EpContainer' })

  const epContainer = useTemplateRef<HTMLDivElement>('epContainer')

  const attrs = useAttrs()

  // Framed mode is a class, not a prop. Attrs aren't reactive, so this is
  // called from the template, which re-renders when the class changes.
  const isFramed = () => normalizeClass(attrs.class)
    .split(/\s+/)
    .includes('ep-container--framed')

  defineExpose({
    epContainer
  })
</script>

<template>
  <div
    ref="epContainer"
    class="ep-container"
  >
    <div
      v-if="$slots.header"
      class="ep-container__header"
    >
      <!-- @slot Header content of the container -->
      <slot name="header" />
    </div>
    <!-- EpScrollArea's class, not the component, so toggling framed keeps the
         slot content mounted -->
    <div
      class="ep-container__content"
      :class="{ 'ep-scroll-area': isFramed() }"
      :tabindex="isFramed() ? 0 : undefined"
    >
      <!-- @slot Main content of the container -->
      <slot />
    </div>
    <div
      v-if="$slots.footer"
      class="ep-container__footer"
    >
      <!-- @slot Footer content of the container -->
      <slot name="footer" />
    </div>
  </div>
</template>
