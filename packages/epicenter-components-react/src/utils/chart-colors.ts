// How a chart tells the stylesheet how many colors it needs. _charts.scss
// holds the best set for each count, keyed on this attribute.
const ATTRIBUTE = 'data-chart-colors'

interface DrawnPoint {
  colorIndex?: number
}

interface DrawnSeries {
  colorIndex?: number
  /** A Sankey's blocks. Its points are the links between them. */
  nodes?: DrawnPoint[]
  points?: (DrawnPoint | null | undefined)[]
}

/**
 * The number of tokens in the chart palette, as the stylesheet publishes it.
 * Charts cycle their colors past this many, so reading it means the cycle is
 * the palette, and stays so when the palette grows.
 */
export const paletteSize = (element: HTMLElement, fallback = 10): number => {
  const declared = getComputedStyle(element).getPropertyValue('--chart-sequence-count')
  return Number.parseInt(declared, 10) || fallback
}

/**
 * How many colors a drawn chart uses: one per series, per slice of a pie, or
 * per block of a Sankey.
 */
export const countColors = (series: DrawnSeries[]): number =>
  series.reduce(
    (count, { colorIndex = 0, nodes, points }) =>
      [...(points ?? []), ...(nodes ?? [])].reduce<number>(
        (highest, point) => Math.max(highest, (point?.colorIndex ?? 0) + 1),
        Math.max(count, colorIndex + 1),
      ),
    0,
  )

/** Asks for the best set of `count` colors, or for all of them past the last. */
export const setChartColors = (element: HTMLElement, count: number): void => {
  const value = String(Math.min(count, paletteSize(element)))
  if (element.getAttribute(ATTRIBUTE) !== value) element.setAttribute(ATTRIBUTE, value)
}

/**
 * Highcharts numbers the slices of a pie as they are added, and never counts
 * back down when they go. Called before an update, this has it carry on from
 * the slices still there.
 */
export const resetColorCounters = (series: { colorCounter: number, points?: unknown[] }[]): void => {
  for (const item of series) item.colorCounter = item.points?.length ?? 0
}
