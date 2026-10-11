# EpThemeToggle




::: info
This component does not use props, events, slots.
:::

## Component Code

```vue
<script setup lang="ts">
  import Moon02 from '@ericpitcock/epicenter-icons-vue/Moon02'
  import Sun02 from '@ericpitcock/epicenter-icons-vue/Sun02'
  import { computed } from 'vue'

  import { useTheme } from '../../composables/useTheme'
  import EpButton from '../button/EpButton.vue'

  defineOptions({ name: 'EpThemeToggle' })

  const { theme, toggleTheme } = useTheme()

  const iconComponent = computed(() => theme.value === 'dark' ? Sun02 : Moon02)

  // Icon-only, so the label says what pressing it will do rather than what the
  // theme is now.
  const label = computed(() => `Switch to ${theme.value === 'dark' ? 'light' : 'dark'} theme`)
</script>

<template>
  <ep-button
    :aria-label="label"
    :title="label"
    @click="toggleTheme"
  >
    <template #icon-left>
      <!-- @slot Icon to display for theme toggle (typically a sun or moon icon) -->
      <component :is="iconComponent" />
    </template>
  </ep-button>
</template>

```