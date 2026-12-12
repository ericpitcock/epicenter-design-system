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
