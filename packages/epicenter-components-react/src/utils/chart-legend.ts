export type LegendSize = 'default' | 'small'

// The standard legend: square markers and even spacing, in two sizes. Highcharts
// lays a legend out in JavaScript, so these can't be custom properties. The
// text is CSS, in _charts.scss. The markers are sized here rather than left to
// follow the text, which Highcharts measures before every style may have landed.
const legends: Record<LegendSize, Record<string, number>> = {
  default: {
    symbolWidth: 10,
    symbolHeight: 10,
    symbolRadius: 2,
    symbolPadding: 8,
    itemDistance: 20,
    itemMarginTop: 4,
    itemMarginBottom: 4,
  },
  small: {
    symbolWidth: 8,
    symbolHeight: 8,
    symbolRadius: 2,
    symbolPadding: 6,
    itemDistance: 16,
    itemMarginTop: 2,
    itemMarginBottom: 2,
  },
}

export const legendOptions = (size: LegendSize): Record<string, number> => ({ ...legends[size] })

const HOVER_CLASS = 'ep-chart__legend-item--hover'

/**
 * Marks the legend item under the pointer. With Highcharts' accessibility module
 * on, each item is covered by a button that passes mouse events through, so
 * `:hover` never reaches the item itself.
 */
export const markLegendHover = (chart: HTMLElement): void => {
  const mark = (on: boolean) => ({ target }: Event): void => {
    (target as Element).closest('.highcharts-legend-item')?.classList.toggle(HOVER_CLASS, on)
  }
  chart.addEventListener('mouseover', mark(true))
  chart.addEventListener('mouseout', mark(false))
}
