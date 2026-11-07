<script setup>
  import { EpTimeline } from '@ericpitcock/epicenter-components-vue'
  import { ref } from 'vue'

  import { useMicroScript } from '../useMicroScript.js'

  const milestones = [
    { date: 'Sep 2', title: 'Design tokens v3', description: 'OKLCH ramps derived at runtime.' },
    { date: 'Sep 30', title: 'Accessibility audit', description: 'WCAG 2.2 AA across the library.', variant: 'info' },
    { date: 'Oct 21', title: 'Release candidate', description: 'React parity for every component.', variant: 'primary' },
    { date: 'Nov 5', title: 'v2.0 released', description: 'Seed-based theming ships.', variant: 'success', tags: ['major'] },
  ]

  const items = ref([])

  // EpTimeline keys entries by index, so only appending creates a new <li> —
  // which is what lets a plain CSS entry animation play once per milestone.
  useMicroScript(async ({ hideCursor, wait }) => {
    hideCursor()
    items.value = []
    await wait(500)
    for (const milestone of milestones) {
      items.value = [...items.value, milestone]
      await wait(800)
    }
    await wait(2400)
  }, { loopDelay: 0 })
</script>

<template>
  <div class="micro-timeline-scene">
    <header class="micro-scene__header">
      <h3>Road to 2.0</h3>
    </header>
    <ep-timeline
      :items="items"
      :semantic-dates="false"
    />
  </div>
</template>

<style lang="scss">
  .micro-timeline-scene {
    min-height: 42rem;

    .ep-timeline__item {
      animation: micro-rise var(--duration--slow) var(--ease--out) both;
    }
  }
</style>
