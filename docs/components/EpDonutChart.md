# EpDonutChart



`EpDonutChart` is a ring with a value in the middle. It is drawn by `EpChart`, so it needs `highcharts` and the same [setup](./EpChart).

It has no legend, so its names only show on hover. Put a list beside it, or use a pie chart with labels, when readers need to know which slice is which.

## Usage
```vue
<template>
  <ep-donut-chart v-bind="chartProps" />
</template>

<script setup>
import { EpDonutChart } from '@ericpitcock/epicenter-components-vue'

const chartProps = {
  data: [28, 33, 44, 51],
  label: 'Accounts by status',
  labels: ['Active', 'Inactive', 'Archived', 'Unknown'],
  value: '156',
}
</script>
```

    

## Props
| Name | Description | Type | Default |
|------|-------------|------|---------|
| `animate` | Sweeps the ring in when it is first drawn. | `boolean` | `-` |
| `data` | - | `Array` | `-` |
| `height` | - | `number` | `-` |
| `label` | What the chart shows, for screen readers. | `string` | `-` |
| `labels` | A name for each number in `data`, shown in the tooltip. | `Array` | `-` |
| `margin` | - | `number` | `-` |
| `patterns` | Tells slices apart by pattern as well as color. | `boolean` | `-` |
| `value` | The text in the middle. | `string` | `-` |
| `valueTextClass` | - | `string` | `-` |
| `width` | - | `number` | `-` |


::: info
This component does not use events, slots.
:::

## CSS Custom Properties

Set any of these with a selector that matches `.ep-donut-chart` itself. The published
stylesheet is wrapped in a cascade layer, so a plain selector in your own CSS wins —
no `!important`, no `:deep()`, no need to out-specify.

Target the component's own element, not an ancestor: the component declares these
defaults on its root class, and a declaration on the element beats an inherited one.

```css
.my-app .ep-donut-chart {
  --ep-donut-chart-value-z-index: /* … */;
}
```

### Layout

| Property | Default | State |
|---|---|---|
| `--ep-donut-chart-value-z-index` | `var(--z-index--negative)` | — |
| `--ep-donut-chart-z-index` | `var(--z-index--overlap)` | — |

## Component Code

```vue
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

```

## Styles (SCSS)

```scss
// The ring, its colors, and its tooltip are EpChart's, in _charts.scss. This
// only puts a value in the middle.
.ep-donut-chart {
  --ep-donut-chart-z-index: var(--z-index--overlap);
  --ep-donut-chart-value-z-index: var(--z-index--negative);

  position: relative;
  z-index: var(--ep-donut-chart-z-index);

  // Behind the chart, so the tooltip passes over it.
  &__value {
    position: absolute;
    z-index: var(--ep-donut-chart-value-z-index);
    top: 0;
    left: 0;
    display: flex;
    width: 100%;
    height: 100%;
    align-items: center;
    justify-content: center;
  }
}

```