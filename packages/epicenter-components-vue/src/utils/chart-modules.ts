import { dressOutsideTooltips } from './chart-tooltip'

/** Imports one Highcharts file, such as its heatmap or accessibility module. */
export type ChartModuleLoader = () => Promise<unknown>

const loaders: ChartModuleLoader[] = []
let ran = 0
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let loading: Promise<any> | undefined

/**
 * Adds the parts of Highcharts an app uses beyond the core. Call it once, at
 * startup. Nothing loads until a chart is about to be drawn.
 *
 * The app has to do the importing: Highcharts is an optional dependency here,
 * and naming one of its files in this package would break the dev server of any
 * app that doesn't have it installed.
 */
export const registerChartModules = (modules: ChartModuleLoader[]): void => {
  loaders.push(...modules)
}

/** Highcharts, with every registered module applied. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const loadHighcharts = (): Promise<any> => {
  if (loading && ran === loaders.length) return loading

  // One at a time and in order. A module looks for the core when it runs, and
  // some look for each other.
  loading = (loading ?? import('highcharts').then((module) => {
    dressOutsideTooltips(module.default)
    return module.default
  }))
    .then(async (Highcharts) => {
      while (ran < loaders.length) {
        const load = loaders[ran++]
        try {
          await load()
        } catch (error) {
          console.warn('[EpChart] A chart module failed to load.', error)
        }
      }
      return Highcharts
    })
  return loading
}
