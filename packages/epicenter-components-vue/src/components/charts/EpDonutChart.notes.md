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
