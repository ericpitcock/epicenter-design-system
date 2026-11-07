<script setup>
  import { EpDonutChart, EpSegmentedControl } from '@ericpitcock/epicenter-components-vue'
  import { computed, ref } from 'vue'

  import { useMicroScript } from '../useMicroScript.js'

  const labels = ['Organic', 'Direct', 'Referral', 'Social']

  const datasets = {
    web: { data: [46, 28, 16, 10], total: '182K' },
    mobile: { data: [22, 41, 9, 28], total: '96K' },
  }

  const source = ref('web')
  // EpDonutChart draws once, on mount. Re-keying it is what replays the sweep.
  const drawKey = ref(0)

  const current = computed(() => datasets[source.value])

  const options = [
    { label: 'Web', value: 'web' },
    { label: 'Mobile', value: 'mobile' },
  ]

  const onChange = value => {
    source.value = value
    drawKey.value++
  }

  useMicroScript(async ({ click, wait }) => {
    await wait(2200)
    await click('.micro-donut-scene [role="radio"]:nth-child(2)')
    await wait(2600)
    await click('.micro-donut-scene [role="radio"]:nth-child(1)')
    await wait(1600)
  }, { loopDelay: 0 })
</script>

<template>
  <div class="micro-donut-scene">
    <header class="micro-scene__header">
      <h3>Traffic sources</h3>
      <ep-segmented-control
        :model-value="source"
        :options="options"
        size="small"
        aria-label="Platform"
        @update:model-value="onChange"
      />
    </header>
    <div class="micro-donut-scene__body">
      <ep-donut-chart
        :key="drawKey"
        :data="current.data"
        :labels="labels"
        :value="current.total"
        :width="190"
        :height="190"
      />
      <ul class="micro-donut-scene__legend">
        <li
          v-for="(label, i) in labels"
          :key="label"
        >
          <span
            class="micro-donut-scene__swatch"
            :style="{ background: `var(--chart-sequence-0${i})` }"
          />
          <span>{{ label }}</span>
          <strong>{{ current.data[i] }}%</strong>
        </li>
      </ul>
    </div>
  </div>
</template>

<style lang="scss">
  .micro-donut-scene {
    &__body {
      display: flex;
      align-items: center;
      gap: 2.4rem;
    }

    &__legend {
      display: flex;
      flex: 1;
      flex-direction: column;
      padding: 0;
      margin: 0;
      gap: 1.2rem;
      list-style: none;

      li {
        display: flex;
        align-items: center;
        gap: 1rem;
      }

      strong {
        margin-left: auto;
        font-variant-numeric: tabular-nums;
      }
    }

    // Same palette slots the arcs use (ep-donut-chart__arc--N)
    &__swatch {
      width: 1.2rem;
      height: 1.2rem;
      flex: none;
      border-radius: var(--border-radius--small);
    }
  }
</style>
