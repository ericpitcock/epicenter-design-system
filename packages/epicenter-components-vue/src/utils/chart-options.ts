import { legendOptions, type LegendSize } from './chart-legend'
import { patternDefs } from './chart-patterns'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Options = Record<string, any>

interface ChartSettings {
  /** Unique on the page. */
  id: string
  label?: string
  legendSize: LegendSize
  options: Options
  paletteSize: number
  patterns: boolean
}

const LINE_TYPES = ['line', 'spline']
const AREA_TYPES = ['area', 'areaspline', 'arearange', 'areasplinerange']
// A heatmap's cells are markers too, and have to stay square.
const SHAPED_TYPES = [...LINE_TYPES, ...AREA_TYPES, 'scatter']
const SHAPES = ['circle', 'diamond', 'square', 'triangle', 'triangle-down']

// Long enough to show a dash.
const LINE_LEGEND_WIDTH = 32

const asList = (value: Options | Options[] | undefined): Options[] =>
  value === undefined ? [] : [value].flat()

const hasGradient = ({ colorAxis }: Options): boolean =>
  asList(colorAxis).some(axis => !axis.dataClasses)

const hasLines = ({ chart, series }: Options): boolean =>
  asList(series).some(({ type }) => LINE_TYPES.includes(type ?? chart?.type ?? 'line'))

const reducedMotion = (): boolean =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

const defaults = ({ id, label, legendSize, options, paletteSize, patterns }: ChartSettings): Options => {
  const series: Options = options.plotOptions?.series ?? {}
  // By type, not on `series`, so a scatter plot keeps its points. Highcharts
  // ranks type over series, so what the caller put on `series` is repeated here
  // to still win.
  const byType = (types: string[], lines: boolean): Options =>
    Object.fromEntries(types.map(type => [type, {
      legendSymbol: series.legendSymbol ?? (lines ? 'lineMarker' : 'rectangle'),
      marker: { enabled: lines, radius: 4, ...series.marker },
    }]))

  return {
    chart: {
      // The options object belongs to the caller.
      allowMutatingData: false,
      colorCount: paletteSize,
      styledMode: true,
      ...(reducedMotion() && { animation: false }),
    },
    credits: {
      enabled: false,
    },
    defs: patternDefs(id, paletteSize),
    // Highcharts names an untitled chart “Chart”. Braces would be read as a
    // template.
    lang: {
      accessibility: {
        chartContainerLabel: '{title}',
        defaultChartTitle: label?.replace(/[{}]/g, '') || 'Chart',
      },
    },
    legend: {
      ...legendOptions(legendSize),
      ...(patterns && hasLines(options) && { symbolWidth: LINE_LEGEND_WIDTH }),
      // A scale's key is a long bar, which Highcharts sizes by its direction.
      ...(hasGradient(options) && { symbolWidth: undefined, symbolHeight: undefined }),
    },
    plotOptions: {
      ...byType(LINE_TYPES, patterns),
      ...byType(AREA_TYPES, false),
      bubble: { legendSymbol: series.legendSymbol ?? 'rectangle' },
      scatter: { legendSymbol: series.legendSymbol ?? (patterns ? 'lineMarker' : 'rectangle') },
      // Square slices, bars, and columns. Highcharts rounds them by default.
      series: {
        borderRadius: 0,
        ...(reducedMotion() && { animation: false }),
      },
    },
    title: {
      text: undefined,
    },
    tooltip: {
      enabled: false,
      borderRadius: 3,
      padding: 10,
    },
  }
}

// A heatmap's scale. Only for a chart that asks for one: naming `colorAxis` at
// all is what makes Highcharts draw it.
const withScale = (axis: Options): Options => ({
  minColor: 'var(--chart-scale--min)',
  maxColor: 'var(--chart-scale--max)',
  ...axis,
})

/**
 * Gives each series its color slot and point shape by position. Highcharts
 * counts them out itself, but it keeps counting as series come and go, so a
 * chart that is updated would drift to the far end of the palette. Returns new
 * objects, because Highcharts writes to the ones it is given.
 */
const numberSeries = ({ chart, plotOptions, series }: Options, paletteSize: number, patterns: boolean): Options[] => {
  let slot = 0
  return series.map((item: Options) => {
    const type = item.type ?? chart?.type ?? 'line'
    const colorIndex = item.colorIndex ?? slot++ % paletteSize
    if (!SHAPED_TYPES.includes(type)) return { ...item, colorIndex }

    const symbol = plotOptions?.[type]?.marker?.symbol
      ?? plotOptions?.series?.marker?.symbol
      ?? (patterns ? SHAPES[colorIndex % SHAPES.length] : 'circle')

    return { ...item, colorIndex, marker: { symbol, ...item.marker } }
  })
}

/**
 * Without its accessibility module, Highcharts presents a chart as an image and
 * names it after the visible title, which most don't have.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const nameImage = (chart: any, label?: string): void => {
  if (label && !chart.accessibility && !chart.options.title.text) {
    chart.renderer.boxWrapper.attr({ 'aria-label': label })
  }
}

/**
 * Everything Highcharts needs to draw or update a chart. A shallow spread would
 * let an options object that names `chart` drop styledMode with it, which turns
 * every series black, so the defaults merge deeply. The caller's options come
 * last and win.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const chartOptions = (Highcharts: any, settings: ChartSettings): Options => {
  const { options } = settings
  const merged: Options = Highcharts.merge(defaults(settings), options)

  if (options.series) {
    merged.series = numberSeries(options, settings.paletteSize, settings.patterns)
  }
  if (options.colorAxis) {
    merged.colorAxis = Array.isArray(options.colorAxis)
      ? options.colorAxis.map(withScale)
      : withScale(options.colorAxis)
  }
  return merged
}
