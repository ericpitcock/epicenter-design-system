import React, { useEffect, useRef, useState } from 'react'

import { countColors, paletteSize, setChartColors } from '../../utils/chart-colors'
import { legendOptions, type LegendSize } from '../../utils/chart-legend'

export interface EpChartProps {
  /** Custom color overrides for chart series (CSS custom properties) */
  chartColors?: React.CSSProperties
  /** Additional CSS classes */
  className?: string
  /** How many colors to choose for. Defaults to how many the chart draws; set it to keep the colors steady in a chart that gets filtered */
  colorCount?: number
  /** Height of the chart in pixels */
  height?: number
  /** The size of the legend, if the chart shows one. Where it sits is up to `options.legend` */
  legendSize?: LegendSize
  /** Highcharts configuration options object */
  options?: any
}

const chartDefaults: Record<string, unknown> = {
  accessibility: {
    enabled: false
  },
  chart: {
    styledMode: true
  },
  credits: {
    enabled: false
  },
  plotOptions: {
    // Square slices, bars, and columns. Highcharts rounds them by default.
    series: {
      borderRadius: 0
    }
  },
  title: {
    text: undefined
  },
  tooltip: {
    enabled: false
  }
}

// Defaults that are objects have to be one shared reference: a fresh `{}` on
// every render would read as new options and redraw the chart each time.
const NO_OPTIONS = {}
const NO_COLORS: React.CSSProperties = {}

/**
 * EpChart - Highcharts wrapper component
 * 
 * Dynamically loads Highcharts and renders charts with styled mode enabled.
 * Provides chart reflow method for responsive resizing.
 */
export const EpChart = React.forwardRef<{ reflowChart: () => void }, EpChartProps>(
  ({ chartColors = NO_COLORS, colorCount, height = 400, legendSize = 'default', options = NO_OPTIONS, className = '' }, ref) => {
    const chartRef = useRef<any>(null)
    const [chartId] = useState(() => `ep-chart-${Math.random().toString(36).substring(7)}`)

    const reflowChart = () => {
      if (chartRef.current) {
        chartRef.current.reflow()
      }
    }

    // The palette's first few colors are not its best few, so the chart counts
    // what it drew and the stylesheet answers with the most distinguishable
    // set of that size. Again on every render, since data can come and go.
    // Read through a ref, so a new count doesn't redraw the chart.
    const colorCountRef = useRef(colorCount)

    const chooseColors = () => {
      const element = document.getElementById(chartId)
      if (!chartRef.current || !element) return
      setChartColors(element, colorCountRef.current ?? countColors(chartRef.current.series))
    }

    useEffect(() => {
      colorCountRef.current = colorCount
      chooseColors()
    }, [colorCount])

    React.useImperativeHandle(ref, () => ({
      reflowChart
    }))

    // Redraws when options change. Pass a memoized or module-level options
    // object; an inline literal is new on every render.
    useEffect(() => {
      let cancelled = false

      const drawChart = async () => {
        const Highcharts = (await import('highcharts')).default
        const element = document.getElementById(chartId)
        if (cancelled || !element) return

        // A shallow spread would let an options object that names `chart` drop
        // styledMode with it, which turns every series black — the defaults have to
        // merge deeply. Caller options come last so they still win.
        chartRef.current = Highcharts.chart(element, Highcharts.merge(
          chartDefaults,
          { chart: { colorCount: paletteSize(element) }, legend: legendOptions(legendSize) },
          options
        ))
        Highcharts.addEvent(chartRef.current, 'render', chooseColors)
        chooseColors()
      }

      drawChart()

      return () => {
        cancelled = true
        chartRef.current?.destroy()
        chartRef.current = null
      }
    }, [options, legendSize])

    return (
      <div
        id={chartId}
        className={['ep-chart', legendSize === 'small' && 'ep-chart--legend-small', className].filter(Boolean).join(' ')}
        style={{ height: `${height}px`, ...chartColors }}
      />
    )
  }
)

EpChart.displayName = 'EpChart'
