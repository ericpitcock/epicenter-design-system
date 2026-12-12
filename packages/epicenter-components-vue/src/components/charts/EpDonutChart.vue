<script setup lang="ts">
  import { computed } from 'vue'

  import EpChart from './EpChart.vue'

  interface Props {
    /** Sweeps the ring in when it is first drawn. */
    animate?: boolean
    data: number[]
    height?: number
    /** What the chart shows, for screen readers. */
    label?: string
    /** A name for each number in `data`, shown in the tooltip. */
    labels: string[]
    margin?: number
    /** Tells slices apart by pattern as well as color. */
    patterns?: boolean
    /** The text in the middle. */
    value?: string
    valueTextClass?: string
    width?: number
  }

  const {
    data,
    labels,
    animate = true,
    height = 200,
    label = undefined,
    margin = 0,
    patterns = false,
    value = 'Value',
    valueTextClass = 'font-size--jumbo',
    width = 200,
  } = defineProps<Props>()

  defineOptions({ name: 'EpDonutChart' })

  const RING = 26

  const options = computed(() => {
    const size = Math.min(width, height) - margin * 2

    return {
      chart: { type: 'pie', margin: 0, spacing: [0, 0, 0, 0] },
      plotOptions: {
        pie: {
          ...(!animate && { animation: false }),
          center: ['50%', '50%'],
          dataLabels: { enabled: false },
          innerSize: Math.max(0, size - RING * 2),
          size,
          states: { inactive: { enabled: false } },
        },
      },
      series: [{ data: data.map((y, i) => ({ name: labels[i], y })) }],
      tooltip: {
        enabled: true,
        headerFormat: '',
        outside: true,
        pointFormat: '{point.name}: <b>{point.y}</b>',
        // Beside its slice, away from the value in the middle
        positioner: (w: number, h: number, { plotX, plotY }: { plotX: number, plotY: number }) => ({
          x: plotX < width / 2 ? plotX - w - RING : plotX + RING,
          y: plotY - h / 2,
        }),
      },
    }
  })
</script>

<template>
  <div
    class="ep-donut-chart"
    :style="{ width: `${width}px`, height: `${height}px` }"
  >
    <ep-chart
      :height="height"
      :label="label"
      :options="options"
      :patterns="patterns"
    />
    <div :class="['ep-donut-chart__value', valueTextClass]">
      {{ value }}
    </div>
  </div>
</template>
