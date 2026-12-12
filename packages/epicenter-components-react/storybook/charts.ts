import type { ChartModuleLoader } from '@ericpitcock/epicenter-components-react'

// The parts of Highcharts the stories use. They are listed here because this is
// the package Highcharts is installed in, and registered by the Storybook's
// preview file: this package declares no side effects, so a production build
// would drop a call made from here.
export const chartModules: ChartModuleLoader[] = [
  () => import('highcharts/highcharts-more'),
  () => import('highcharts/modules/heatmap'),
  () => import('highcharts/modules/treemap'),
  () => import('highcharts/modules/sankey'),
  // Last, so it covers the others
  () => import('highcharts/modules/accessibility'),
]
