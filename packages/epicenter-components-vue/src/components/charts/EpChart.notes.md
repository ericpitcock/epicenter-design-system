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
