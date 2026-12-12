<script setup lang="ts">
  import { onBeforeUnmount, onMounted, shallowRef, useId, watch } from 'vue'

  import { countColors, paletteSize, setChartColors } from '../../utils/chart-colors'
  import { legendOptions, type LegendSize } from '../../utils/chart-legend'

  interface Props {
    /** Color overrides, as `--highcharts-color-N` custom properties. */
    chartColors?: Record<string, string>
    /** How many colors to choose for. Defaults to how many the chart draws; set it to keep the colors steady in a chart that gets filtered. */
    colorCount?: number
    height?: number
    /** The size of the legend, if the chart shows one. Where it sits is up to `options.legend`. Read when the chart is drawn. */
    legendSize?: LegendSize
    options?: Record<string, unknown>
  }

  const {
    chartColors = {},
    colorCount = undefined,
    height = 400,
    legendSize = 'default',
    options = {},
  } = defineProps<Props>()

  defineOptions({ name: 'EpChart' })

  // Highcharts chart instance
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const chart = shallowRef<any>(null)

  const chartDefaults: Record<string, unknown> = {
    accessibility: {
      enabled: false,
    },
    chart: {
      styledMode: true,
    },
    credits: {
      enabled: false
    },
    plotOptions: {
      // Square slices, bars, and columns. Highcharts rounds them by default.
      series: {
        borderRadius: 0
      },
    },
    title: {
      text: undefined
    },
    tooltip: {
      enabled: false
    },
  }
  const chartId = `ep-chart-${useId()}`
  let unmounted = false

  // The palette's first few colors are not its best few, so the chart counts
  // what it drew and the stylesheet answers with the most distinguishable set
  // of that size. Again on every render, since data can come and go.
  const chooseColors = (): void => {
    const element = document.getElementById(chartId)
    if (!chart.value || !element) return
    setChartColors(element, colorCount ?? countColors(chart.value.series))
  }

  watch(() => colorCount, chooseColors)

  const drawChart = async (): Promise<void> => {
    const Highcharts = (await import('highcharts')).default
    // Unmounted while highcharts loaded: there is nothing left to draw into
    if (unmounted) return

    const element = document.getElementById(chartId)!

    // A shallow spread would let an options object that names `chart` drop
    // styledMode with it, which turns every series black — the defaults have to
    // merge deeply. Caller options come last so they still win.
    chart.value = Highcharts.chart(chartId, Highcharts.merge(
      chartDefaults,
      { chart: { colorCount: paletteSize(element) }, legend: legendOptions(legendSize) },
      options
    ))
    Highcharts.addEvent(chart.value, 'render', chooseColors)
    chooseColors()
  }

  const reflowChart = (): void => {
    if (chart.value) {
      chart.value.reflow()
    }
  }

  defineExpose({
    reflowChart
  })

  onMounted(() => {
    drawChart()
  })

  onBeforeUnmount(() => {
    unmounted = true
    if (chart.value) {
      chart.value.destroy()
    }
  })
</script>

<template>
  <div
    :id="chartId"
    :class="['ep-chart', { 'ep-chart--legend-small': legendSize === 'small' }]"
    :style="[{ height: `${height}px` }, chartColors]"
  />
</template>
