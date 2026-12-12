// Loose types for the shared chart examples, so the React stories can import
// the plain-JS module under `strict`.
type Options = Record<string, unknown>

interface AccessibleExample {
  description: string
  label: string
  options: Options
}

export type LiveRange = 'week' | 'month' | 'quarter'

export const lineOptions: Options
export const areaOptions: Options
export const columnOptions: Options
export const stackedColumnOptions: Options
export const barOptions: Options
export const stackedBarOptions: Options
export const pieOptions: Options
export const scatterOptions: Options
export const bubbleOptions: Options
export const rangeOptions: Options
export const waterfallOptions: Options
export const heatmapOptions: Options
export const treemapOptions: Options
export const sankeyOptions: Options
export const accessibleLine: AccessibleExample
export const accessiblePie: AccessibleExample
export const liveRanges: { label: string, value: LiveRange }[]
export const liveOptions: (range: LiveRange) => Options
export const dashboardCards: {
  title: string
  size?: 'wide'
  height?: number
  options?: Options
  donut?: { data: number[], labels: string[], value: string, height: number, width: number }
}[]
