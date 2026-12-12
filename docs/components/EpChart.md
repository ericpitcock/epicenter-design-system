# EpChart



`EpChart` draws a [Highcharts](https://api.highcharts.com/highcharts/) chart in Epicenter’s colors and type. Pass it Highcharts options. It handles the theme, the palette, the legend, and updates.

## Setup

Install `highcharts`, then register the parts your app uses beyond the basics. Do it once, at startup. Nothing loads until a chart is about to be drawn.

```js
import { registerChartModules } from '@ericpitcock/epicenter-components-vue'

registerChartModules([
  () => import('highcharts/modules/heatmap'),
  // Last, so it covers the others
  () => import('highcharts/modules/accessibility'),
])
```

Always register `accessibility`. Without it, a chart is a single image to a screen reader and can’t be used from the keyboard. Lines, areas, columns, bars, pies, and scatter plots need nothing else.

| For | Register |
|---|---|
| Ranges, bubbles, and waterfalls | `highcharts/highcharts-more` |
| Heatmaps | `highcharts/modules/heatmap` |
| Treemaps | `highcharts/modules/treemap` |
| Sankeys | `highcharts/modules/sankey` |

Use these paths, not the ones under `highcharts/esm`, which would load a second copy of Highcharts.

## Usage

```vue
<template>
  <ep-chart
    :options="options"
    label="Cases by quarter"
  />
</template>

<script setup>
  import { EpChart } from '@ericpitcock/epicenter-components-vue'

  const options = {
    chart: { type: 'column' },
    xAxis: { categories: ['Q1', 'Q2', 'Q3', 'Q4'] },
    yAxis: { title: { text: 'Cases' } },
    tooltip: { enabled: true, shared: true },
    series: [
      { name: 'Opened', data: [412, 468, 521, 496] },
      { name: 'Resolved', data: [351, 407, 476, 482] },
    ],
  }
</script>
```

### Updating

Pass a new `options` object and the chart updates in place. Changing the old object does nothing. Give each series an `id` if they come and go, so the ones that stay move to their new values.

An option that is missing from the new object keeps its last value. To start over, change the chart’s `key`.

### Tooltips

Tooltips are off until you set `tooltip: { enabled: true }`.

### Accessibility

- `label` says what the chart shows. If the chart has a visible `title`, that is used instead.
- `accessibility: { linkedDescription: '#some-id' }` in the options reads out a description from elsewhere on the page. Sum up what the chart shows, not how it looks.
- `patterns` tells series apart by more than color: patterns in fills, and dashes and point shapes on lines. It turns on by itself for readers whose system asks for more contrast.

### Colors

The chart counts its series or slices and takes the colors that are easiest to tell apart. Past eight or so, some will look alike, so combine the smallest into “Other.” Set `colorCount` to keep the colors steady in a chart that gets filtered.

A chart with a `colorAxis`, such as a heatmap, shades one hue from `--chart-scale--min` to `--chart-scale--max`.

Data labels that sit on a color, such as inside a column, need `dataLabels: { className: 'ep-chart__label--on-color' }` to turn black or white to suit it. Treemaps do this on their own.

    

## Props
| Name | Description | Type | Default |
|------|-------------|------|---------|
| `chartColors` | Color overrides, as `--highcharts-color-N` custom properties. | `Record` | `-` |
| `colorCount` | How many colors to choose for. Defaults to how many the chart draws; set it to keep the colors steady in a chart that gets filtered. | `number` | `-` |
| `height` | - | `number` | `-` |
| `label` | What the chart shows, for screen readers. A visible `options.title` takes its place. | `string` | `-` |
| `legendSize` | The size of the legend, if the chart shows one. Where it sits is up to `options.legend`. | `LegendSize` | `-` |
| `options` | Highcharts options. Pass a new object to update the chart. | `Record` | `-` |
| `patterns` | Tells series apart by more than color: patterns in fills, dashes and point shapes on lines. Always on for readers whose system asks for more contrast. | `boolean` | `-` |


::: info
This component does not use events, slots.
:::

## CSS Custom Properties

Set any of these with a selector that matches `.ep-chart` itself. The published
stylesheet is wrapped in a cascade layer, so a plain selector in your own CSS wins —
no `!important`, no `:deep()`, no need to out-specify.

Target the component's own element, not an ancestor: the component declares these
defaults on its root class, and a declaration on the element beats an inherited one.

```css
.my-app .ep-chart {
  --ep-chart-area-opacity: /* … */;
}
```

### Effect

| Property | Default | State |
|---|---|---|
| `--ep-chart-area-opacity` | `0.7` | — |
| `--ep-chart-bubble-opacity` | `0.8` | — |
| `--ep-chart-focus-outline-color` | `var(--focus-outline-color)` | focus |
| `--ep-chart-focus-outline-width` | `var(--focus-outline-width)` | focus |
| `--ep-chart-range-opacity` | `0.25` | — |

### Border

| Property | Default | State |
|---|---|---|
| `--ep-chart-axis-border-color` | `var(--border-color--lighter)` | — |
| `--ep-chart-grid-border-color` | `var(--border-color)` | — |
| `--ep-chart-label-border-width` | `0.5rem` | — |
| `--ep-chart-line-border-width` | `var(--border-width--thick)` | — |
| `--ep-chart-pattern-border-width` | `0.2rem` | — |
| `--ep-chart-point-border-color` | `var(--interface-surface)` | — |
| `--ep-chart-point-border-width` | `var(--border-width--hairline)` | — |
| `--ep-chart-tooltip-border-color` | `var(--border-color--lighter)` | — |
| `--ep-chart-tooltip-border-width` | `var(--border-width--hairline)` | — |

### Text

| Property | Default | State |
|---|---|---|
| `--ep-chart-axis-font-size` | `var(--font-size--small)` | — |
| `--ep-chart-axis-text-color` | `var(--text-color--subtle)` | — |
| `--ep-chart-label-font-size` | `var(--font-size--small)` | — |
| `--ep-chart-label-text-color` | `var(--text-color)` | — |
| `--ep-chart-legend-font-size` | `var(--font-size--default)` | — |
| `--ep-chart-legend-hover-text-color` | `var(--text-color--loud)` | hover |
| `--ep-chart-legend-text-color` | `var(--text-color)` | — |
| `--ep-chart-tooltip-font-size` | `var(--font-size--small)` | — |
| `--ep-chart-tooltip-header-text-color` | `var(--text-color--subtle)` | — |
| `--ep-chart-tooltip-text-color` | `var(--text-color)` | — |

### Surface

| Property | Default | State |
|---|---|---|
| `--ep-chart-tooltip-bg-color` | `var(--interface-overlay)` | — |

## Component Code

```vue
<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, ref, shallowRef, useId, useTemplateRef, watch } from 'vue'

  import { countColors, paletteSize, resetColorCounters, setChartColors } from '../../utils/chart-colors'
  import { type LegendSize, markLegendHover } from '../../utils/chart-legend'
  import { loadHighcharts } from '../../utils/chart-modules'
  import { chartOptions, nameImage } from '../../utils/chart-options'
  import { setPatterns, watchContrast } from '../../utils/chart-patterns'

  interface Props {
    /** Color overrides, as `--highcharts-color-N` custom properties. */
    chartColors?: Record<string, string>
    /** How many colors to choose for. Defaults to how many the chart draws; set it to keep the colors steady in a chart that gets filtered. */
    colorCount?: number
    height?: number
    /** What the chart shows, for screen readers. A visible `options.title` takes its place. */
    label?: string
    /** The size of the legend, if the chart shows one. Where it sits is up to `options.legend`. */
    legendSize?: LegendSize
    /** Highcharts options. Pass a new object to update the chart. */
    options?: Record<string, unknown>
    /** Tells series apart by more than color: patterns in fills, dashes and point shapes on lines. Always on for readers whose system asks for more contrast. */
    patterns?: boolean
  }

  const {
    chartColors = {},
    colorCount = undefined,
    height = 400,
    label = undefined,
    legendSize = 'default',
    options = {},
    patterns = false,
  } = defineProps<Props>()

  defineOptions({ name: 'EpChart' })

  const chartId = `ep-chart-${useId()}`
  const element = useTemplateRef<HTMLDivElement>('element')

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let Highcharts: any
  // The Highcharts chart
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const chart = shallowRef<any>(null)
  let unmounted = false

  const moreContrast = ref(false)
  const patterned = computed(() => patterns || moreContrast.value)

  // The palette's first few colors are not its best few, so the chart counts
  // what it drew and the stylesheet answers with the most distinguishable set
  // of that size. Again on every render, since data can come and go.
  const chooseColors = (): void => {
    if (!chart.value || !element.value) return
    setChartColors(element.value, colorCount ?? countColors(chart.value.series))
  }

  const currentOptions = (container: HTMLElement): Record<string, unknown> => {
    const count = paletteSize(container)
    setPatterns(container, count, patterned.value)
    return chartOptions(Highcharts, {
      id: chartId,
      label,
      legendSize,
      options,
      paletteSize: count,
      patterns: patterned.value,
    })
  }

  const drawChart = async (): Promise<void> => {
    Highcharts = await loadHighcharts()
    // Unmounted while Highcharts loaded: there is nothing left to draw into
    if (unmounted || !element.value) return

    chart.value = Highcharts.chart(element.value, currentOptions(element.value))
    Highcharts.addEvent(chart.value, 'render', chooseColors)
    nameImage(chart.value, label)
    chooseColors()
  }

  // Series are matched by `id`, or by position, so the ones that stay move to
  // their new values rather than being drawn again.
  const updateChart = (): void => {
    if (!chart.value || !element.value) return
    resetColorCounters(chart.value.series)
    chart.value.update(currentOptions(element.value), true, true)
    nameImage(chart.value, label)
  }

  const reflowChart = (): void => {
    if (chart.value) {
      chart.value.reflow()
    }
  }

  defineExpose({
    reflowChart
  })

  watch(() => colorCount, chooseColors)
  // After the DOM, so the chart measures legend text at its new size
  watch([() => options, () => legendSize, () => label, patterned], updateChart, { flush: 'post' })

  let stopWatchingContrast: (() => void) | undefined

  onMounted(() => {
    stopWatchingContrast = watchContrast((more) => {
      moreContrast.value = more
    })
    if (element.value) markLegendHover(element.value)
    drawChart()
  })

  onBeforeUnmount(() => {
    unmounted = true
    stopWatchingContrast?.()
    if (chart.value) {
      chart.value.destroy()
    }
  })
</script>

<template>
  <div
    :id="chartId"
    ref="element"
    :class="['ep-chart', {
      'ep-chart--legend-small': legendSize === 'small',
      'ep-chart--patterns': patterned,
    }]"
    :style="[{ height: `${height}px` }, chartColors]"
  />
</template>

```