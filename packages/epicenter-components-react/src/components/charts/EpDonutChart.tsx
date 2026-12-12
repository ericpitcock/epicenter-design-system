import React, { useEffect, useRef } from 'react'

import { paletteSize, setChartColors } from '../../utils/chart-colors'

export interface EpDonutChartProps {
  /** If true, animates the chart on initial render */
  animate?: boolean
  /** Additional CSS classes */
  className?: string
  /** Array of numeric values for each segment */
  data: number[]
  /** Height of the chart in pixels */
  height?: number
  /** Array of label strings corresponding to each data segment */
  labels: string[]
  /** Margin around the chart in pixels */
  margin?: number
  /** Text or number to display in the center */
  value?: string
  /** CSS class for styling the center value text */
  valueTextClass?: string
  /** Width of the chart in pixels */
  width?: number
}

/**
 * EpDonutChart - D3-powered donut chart with tooltips
 * 
 * Renders an interactive donut chart using D3.js with hover tooltips
 * and optional animation on mount.
 */
export const EpDonutChart: React.FC<EpDonutChartProps> = ({
  animate = true,
  width = 200,
  height = 200,
  margin = 0,
  data,
  value = 'Value',
  valueTextClass = 'font-size--jumbo',
  className = ''
}) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const tooltipRef = useRef<HTMLDivElement>(null)
  const epDonutRef = useRef<HTMLDivElement>(null)
  // Parents usually pass `data` as a fresh array literal. Keying the draw on its
  // contents keeps a re-render with the same numbers from replaying the
  // 700ms entrance animation.
  const dataKey = data.join(',')

  useEffect(() => {
    let cancelled = false

    const drawChart = async () => {
      const d3 = await import('d3')

      if (cancelled || !epDonutRef.current || !containerRef.current || !tooltipRef.current) return

      // Clear any existing SVG
      d3.select(epDonutRef.current).selectAll('*').remove()

      const radius = Math.min(width, height) / 2 - margin

      const svg = d3.select(epDonutRef.current)
        .append('svg')
        .attr('width', width)
        .attr('height', height)

      const g = svg.append('g')
        .attr('transform', `translate(${width / 2}, ${height / 2})`)

      // The palette lives in CSS: _donut-chart.scss defines one arc class per
      // --chart-sequence-NN token and publishes how many there are. Reading the
      // count is all this needs to know to wrap around, and the colors stay
      // overridable and theme-aware because they never leave the stylesheet.
      const colorCount = paletteSize(containerRef.current, 1)

      // The stylesheet holds the most distinguishable set for each number of
      // colors, so the donut says how many it has.
      setChartColors(containerRef.current, data.length)

      const arc = d3.arc<any>()
        .innerRadius(radius - 26)
        .outerRadius(radius)

      const pie = d3.pie<number>()
        .sort(null)
        .value((d) => d)

      // The tooltip follows the pointer on every mousemove, so it is written
      // straight to the DOM rather than through state, which would re-render
      // the component per pixel. Showing it before measuring gives the first
      // hover a real size to place against.
      const handleMouseOver = (event: MouseEvent, d: any) => {
        const tooltip = tooltipRef.current!
        tooltip.textContent = String(d.data)
        tooltip.style.display = 'block'
        const containerRect = containerRef.current!.getBoundingClientRect()
        const tooltipRect = tooltip.getBoundingClientRect()
        const x = event.clientX - containerRect.left
        const y = event.clientY - containerRect.top
        let tooltipX = x + 10
        let tooltipY = y + 10
        if (x > containerRect.width / 2) {
          tooltipX = x + 10
        } else {
          tooltipX = x - tooltipRect.width - 10
        }
        if (y > containerRect.height / 2) {
          tooltipY = y + 10
        } else {
          tooltipY = y - tooltipRect.height - 10
        }
        tooltip.style.top = `${tooltipY}px`
        tooltip.style.left = `${tooltipX}px`
      }

      const handleMouseOut = () => {
        tooltipRef.current!.style.display = 'none'
      }

      const arcs = g.selectAll('arc')
        .data(pie(data))
        .enter()
        .append('g')
        .attr('class', 'arc')

      arcs.append('path')
        .attr('d', arc as any)
        .attr('class', (_d: unknown, i: number) => `ep-donut-chart__arc--${i % colorCount}`)
        .attr('stroke', 'var(--interface-surface)')
        .attr('stroke-width', '0.3rem')
        .on('mouseover', handleMouseOver)
        .on('mousemove', handleMouseOver)
        .on('mouseout', handleMouseOut)

      if (animate) {
        arcs.select('path')
          .attr('d', arc as any)
          .transition()
          .duration(700)
          .attrTween('d', function(d: any) {
            const interpolate = d3.interpolate(d.startAngle, d.endAngle)
            return function(t: number) {
              d.endAngle = interpolate(t)
              return arc(d) as string
            }
          })
      }
    }

    drawChart()

    return () => {
      cancelled = true
    }
    // `data` is read through `dataKey`; see above.
  }, [dataKey, animate, width, height, margin])

  return (
    <div
      ref={containerRef}
      className={`ep-donut-chart${className ? ` ${className}` : ''}`}
      style={{ width: `${width}px`, height: `${height}px` }}
    >
      <div
        ref={tooltipRef}
        className="ep-donut-chart__tooltip"
        style={{ display: 'none', position: 'absolute' }}
      />
      <div ref={epDonutRef} />
      <div className={`ep-donut-chart__value ${valueTextClass}`}>
        {value}
      </div>
    </div>
  )
}
