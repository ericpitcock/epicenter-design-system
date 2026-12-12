import React, { useEffect, useRef, useState } from 'react'

import { countColors, paletteSize, resetColorCounters, setChartColors } from '../../utils/chart-colors'
import { type LegendSize, markLegendHover } from '../../utils/chart-legend'
import { loadHighcharts } from '../../utils/chart-modules'
import { chartOptions, nameImage } from '../../utils/chart-options'
import { setPatterns, watchContrast } from '../../utils/chart-patterns'

export interface EpChartProps {
  /** Custom color overrides for chart series (CSS custom properties) */
  chartColors?: React.CSSProperties
  /** Additional CSS classes */
  className?: string
  /** How many colors to choose for. Defaults to how many the chart draws; set it to keep the colors steady in a chart that gets filtered */
  colorCount?: number
  /** Height of the chart in pixels */
  height?: number
  /** What the chart shows, for screen readers. A visible `options.title` takes its place */
  label?: string
  /** The size of the legend, if the chart shows one. Where it sits is up to `options.legend` */
  legendSize?: LegendSize
  /** Highcharts options. Pass a new object to update the chart */
  options?: any
  /** Tells series apart by more than color: patterns in fills, dashes and point shapes on lines. Always on for readers whose system asks for more contrast */
  patterns?: boolean
}

// Defaults that are objects have to be one shared reference: a fresh `{}` on
// every render would read as new options and update the chart each time.
const NO_OPTIONS = {}
const NO_COLORS: React.CSSProperties = {}

/**
 * EpChart - Highcharts wrapper component
 *
 * Loads Highcharts, and whatever was passed to `registerChartModules`, when the
 * first chart is drawn. New options update the chart in place.
 */
export const EpChart = React.forwardRef<{ reflowChart: () => void }, EpChartProps>(
  ({ chartColors = NO_COLORS, colorCount, height = 400, label, legendSize = 'default', options = NO_OPTIONS, patterns = false, className = '' }, ref) => {
    const elementRef = useRef<HTMLDivElement>(null)
    const highchartsRef = useRef<any>(null)
    const chartRef = useRef<any>(null)
    const [chartId] = useState(() => `ep-chart-${Math.random().toString(36).substring(7)}`)

    const [moreContrast, setMoreContrast] = useState(false)
    const patterned = patterns || moreContrast

    // What the chart should look like as of the latest render. Highcharts loads
    // after the first one, and its render event outlives them all.
    const latest = useRef({ colorCount, label, legendSize, options, patterned })
    latest.current = { colorCount, label, legendSize, options, patterned }

    const reflowChart = () => {
      if (chartRef.current) {
        chartRef.current.reflow()
      }
    }

    // The palette's first few colors are not its best few, so the chart counts
    // what it drew and the stylesheet answers with the most distinguishable
    // set of that size. Again on every render, since data can come and go.
    const chooseColors = () => {
      if (!chartRef.current || !elementRef.current) return
      setChartColors(
        elementRef.current,
        latest.current.colorCount ?? countColors(chartRef.current.series),
      )
    }

    const currentOptions = (element: HTMLElement) => {
      const count = paletteSize(element)
      const { patterned: on, ...settings } = latest.current
      setPatterns(element, count, on)
      return chartOptions(highchartsRef.current, {
        id: chartId,
        label: settings.label,
        legendSize: settings.legendSize,
        options: settings.options,
        paletteSize: count,
        patterns: on,
      })
    }

    useEffect(chooseColors, [colorCount])

    useEffect(() => watchContrast(setMoreContrast), [])

    useEffect(() => {
      if (elementRef.current) markLegendHover(elementRef.current)
    }, [])

    React.useImperativeHandle(ref, () => ({
      reflowChart
    }))

    useEffect(() => {
      let cancelled = false

      const drawChart = async () => {
        highchartsRef.current = await loadHighcharts()
        const element = elementRef.current
        if (cancelled || !element) return

        chartRef.current = highchartsRef.current.chart(element, currentOptions(element))
        highchartsRef.current.addEvent(chartRef.current, 'render', chooseColors)
        nameImage(chartRef.current, latest.current.label)
        chooseColors()
      }

      drawChart()

      return () => {
        cancelled = true
        chartRef.current?.destroy()
        chartRef.current = null
      }
    }, [])

    // Series are matched by `id`, or by position, so the ones that stay move to
    // their new values rather than being drawn again. Pass a memoized or
    // module-level options object: an inline literal is new on every render.
    useEffect(() => {
      if (!chartRef.current || !elementRef.current) return
      resetColorCounters(chartRef.current.series)
      chartRef.current.update(currentOptions(elementRef.current), true, true)
      nameImage(chartRef.current, label)
    }, [options, legendSize, label, patterned])

    return (
      <div
        ref={elementRef}
        id={chartId}
        className={[
          'ep-chart',
          legendSize === 'small' && 'ep-chart--legend-small',
          patterned && 'ep-chart--patterns',
          className,
        ].filter(Boolean).join(' ')}
        style={{ height: `${height}px`, ...chartColors }}
      />
    )
  }
)

EpChart.displayName = 'EpChart'
