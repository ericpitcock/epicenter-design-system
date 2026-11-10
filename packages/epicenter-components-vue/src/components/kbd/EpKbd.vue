<script setup lang="ts">
  import { computed } from 'vue'

  import { describeKeys, formatKey } from '../../utils/command-core'

  interface Props {
    /**
     * Keys to show, e.g. `['mod', 'k']`. `mod` is ⌘ on Apple platforms and
     * Ctrl elsewhere. Without it, the default slot is one key.
     */
    keys?: string[]
  }

  const { keys = undefined } = defineProps<Props>()

  defineOptions({ name: 'EpKbd' })

  const labels = computed(() => keys?.map(key => formatKey(key)) ?? [])
  const spoken = computed(() => keys?.length ? describeKeys(keys) : undefined)
</script>

<template>
  <kbd
    class="ep-kbd"
    :aria-label="spoken"
  >
    <template v-if="keys?.length">
      <kbd
        v-for="(label, index) in labels"
        :key="index"
        class="ep-kbd__key"
      >{{ label }}</kbd>
    </template>
    <kbd
      v-else
      class="ep-kbd__key"
    >
      <!-- @slot A single key's text -->
      <slot />
    </kbd>
  </kbd>
</template>
