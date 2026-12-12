import React, { useMemo } from 'react'

import { EpChart } from './EpChart'

export interface EpDonutChartProps {
  /** If true, sweeps the ring in when it is first drawn */
  animate?: boolean
  /** Additional CSS classes */
  className?: string
  /** Array of numeric values for each segment */
  data: number[]
  /** Height of the chart in pixels */
  height?: number
  /** What the chart shows, for screen readers */
  label?: string
  /** A name for each number in `data`, shown in the tooltip */
  labels: string[]
  /** Margin around the chart in pixels */
  margin?: number
  /** Tells slices apart by pattern as well as color */
  patterns?: boolean
  /** Text or number to display in the center */
  value?: string
  /** CSS class for styling the center value text */
  valueTextClass?: string
  /** Width of the chart in pixels */
  width?: number
}

const RING = 26

/**
 * EpDonutChart - An EpChart ring with a value in the middle
 */
export const EpDonutChart: React.FC<EpDonutChartProps> = ({
  animate = true,
  className = '',
  data,
  height = 200,
  label,
  labels,
  margin = 0,
  patterns = false,
  value = 'Value',
  valueTextClass = 'font-size--jumbo',
  width = 200,
}) => {
  // Parents usually pass these as fresh array literals. Keying on their contents
  // keeps a re-render with the same numbers from updating the chart.
  const contents = JSON.stringify([data, labels])

  const options = useMemo(() => {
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
  }, [animate, contents, height, margin, width])

  return (
    <div
      className={['ep-donut-chart', className].filter(Boolean).join(' ')}
      style={{ width: `${width}px`, height: `${height}px` }}
    >
      <EpChart height={height} label={label} options={options} patterns={patterns} />
      <div className={`ep-donut-chart__value ${valueTextClass}`}>
        {value}
      </div>
    </div>
  )
}
