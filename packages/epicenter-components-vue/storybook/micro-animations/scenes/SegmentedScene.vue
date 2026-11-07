<script setup>
  import { EpSegmentedControl } from '@ericpitcock/epicenter-components-vue'
  import { computed, ref, watch } from 'vue'

  import { useMicroScript, useTween } from '../useMicroScript.js'

  const ranges = {
    day: { total: 4280, bars: [30, 52, 41, 66, 48, 72, 58] },
    week: { total: 31940, bars: [44, 61, 55, 70, 82, 64, 90] },
    month: { total: 128600, bars: [62, 48, 75, 58, 88, 79, 96] },
    year: { total: 1462000, bars: [38, 50, 61, 72, 69, 84, 100] },
  }

  const options = [
    { label: 'Day', value: 'day' },
    { label: 'Week', value: 'week' },
    { label: 'Month', value: 'month' },
    { label: 'Year', value: 'year' },
  ]

  const range = ref('day')
  const total = useTween(ranges.day.total)

  watch(range, value => total.to(ranges[value].total))

  const bars = computed(() => ranges[range.value].bars)

  const formatted = computed(() => `$${Math.round(total.value.value).toLocaleString('en-US')}`)

  useMicroScript(async ({ click, wait }) => {
    await wait(600)
    for (const value of ['week', 'month', 'year', 'day']) {
      await click(`.micro-segmented-scene [role="radio"]:nth-child(${options.findIndex(o => o.value === value) + 1})`)
      await wait(1300)
    }
  })
</script>

<template>
  <div class="micro-segmented-scene">
    <header class="micro-scene__header">
      <div>
        <div class="micro-scene__muted">
          Revenue
        </div>
        <div class="micro-segmented-scene__total">
          {{ formatted }}
        </div>
      </div>
    </header>
    <ep-segmented-control
      v-model="range"
      :options="options"
      aria-label="Range"
    />
    <div
      class="micro-segmented-scene__chart"
      aria-hidden="true"
    >
      <span
        v-for="(bar, i) in bars"
        :key="i"
        class="micro-segmented-scene__bar"
        :style="{ '--h': bar / 100, transitionDelay: `${i * 35}ms` }"
      />
    </div>
  </div>
</template>

<style lang="scss">
  .micro-segmented-scene {
    &__total {
      font-size: 3.6rem;
      font-variant-numeric: tabular-nums;
      font-variation-settings: var(--font-weight--semi-bold);
      letter-spacing: -0.02em;
    }

    &__chart {
      display: flex;
      height: 14rem;
      align-items: flex-end;
      margin-top: 2.4rem;
      gap: 1rem;
    }

    &__bar {
      height: 100%;
      flex: 1;
      border-radius: var(--border-radius--small) var(--border-radius--small) 0 0;
      background: linear-gradient(
        to top,
        var(--primary-color),
        oklch(from var(--primary-color) calc(l + 0.12) c h)
      );
      scale: 1 var(--h);
      transform-origin: bottom;
      transition: scale var(--duration--slow) var(--ease--out);
    }
  }
</style>
