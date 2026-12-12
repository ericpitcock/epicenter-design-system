import { EpChart, EpDonutChart, EpSegmentedControl, EpToggle } from '@ericpitcock/epicenter-components-vue'
import { paddedBg, paddedSurface } from '@sb/helpers/decorators.js'
import { computed, ref } from 'vue'

import {
  accessibleLine,
  accessiblePie,
  areaOptions,
  barOptions,
  bubbleOptions,
  columnOptions,
  dashboardCards,
  heatmapOptions,
  lineOptions,
  liveOptions,
  liveRanges,
  pieOptions,
  rangeOptions,
  sankeyOptions,
  scatterOptions,
  stackedBarOptions,
  stackedColumnOptions,
  treemapOptions,
  waterfallOptions,
} from '../../../../storybook-shared/chart-examples.js'

const hidden = { table: { disable: true } }

export default {
  title: 'Components/Charts',
  component: EpChart,
  args: {
    legendSize: 'default',
    patterns: false,
  },
  argTypes: {
    options: hidden,
    chartColors: hidden,
    colorCount: hidden,
    height: hidden,
    label: hidden,
    legendSize: { control: 'inline-radio', options: ['default', 'small'] },
  },
}

const chart = (label, options) => {
  const story = args => ({
    components: { EpChart },
    setup() {
      return { args }
    },
    template: '<div class="chart-story"><ep-chart v-bind="args" /></div>',
  })
  story.args = { label, options }
  story.decorators = [paddedSurface]
  return story
}

export const Dashboard = args => ({
  components: { EpChart, EpDonutChart },
  setup() {
    return { args, dashboardCards }
  },
  template: `
    <div class="chart-dashboard">
      <section
        v-for="{ title, size, height, options, donut } in dashboardCards"
        :key="title"
        :class="['chart-dashboard__card', { 'chart-dashboard__card--wide': size === 'wide' }]"
      >
        <h2>{{ title }}</h2>
        <div v-if="donut" class="chart-dashboard__donut">
          <ep-donut-chart v-bind="donut" :label="title" :patterns="args.patterns" />
          <!-- A donut has no legend. The attribute gets a hand-made one the same colors. -->
          <ul class="chart-dashboard__key" :data-chart-colors="donut.labels.length">
            <li v-for="(name, i) in donut.labels" :key="name">
              <span :style="{ background: 'var(--chart-color-' + i + ')' }" />
              {{ name }}
            </li>
          </ul>
        </div>
        <ep-chart
          v-else
          :options="options"
          :height="height"
          :label="title"
          :patterns="args.patterns"
          legend-size="small"
        />
      </section>
    </div>
  `,
})
Dashboard.decorators = [paddedBg]
Dashboard.argTypes = { legendSize: hidden }

export const LineChart = chart('Alerts by source, this year', lineOptions)
export const AreaChart = chart('Traffic by protocol, today', areaOptions)
export const ColumnChart = chart('Cases by quarter', columnOptions)
export const StackedColumnChart = chart('Detections by malware type, weekly', stackedColumnOptions)
export const BarChart = chart('Incidents by office', barOptions)
export const StackedBarChart = chart('Incident types by office', stackedBarOptions)
export const PieChart = chart('Endpoints by operating system', pieOptions)
export const ScatterPlot = chart('Response time by severity and shift', scatterOptions)
export const BubbleChart = chart('Assets by exposure and risk', bubbleOptions)
export const RangeChart = chart('Alerts, with a forecast', rangeOptions)
export const WaterfallChart = chart('Change in open cases this month', waterfallOptions)

// Colored by how much rather than by which, so it uses the value scale, not the
// palette. Change the scale with `--chart-scale--min` and `--chart-scale--max`.
export const Heatmap = chart('Alerts by hour and weekday', heatmapOptions)
Heatmap.argTypes = { legendSize: hidden, patterns: hidden }

export const Treemap = chart('Storage by data type', treemapOptions)
export const Sankey = chart('From alert to outcome', sankeyOptions)

// Tab into the chart, then use the arrow keys to move between points. The text
// under the chart is read out with it, through `linkedDescription`.
const accessible = ({ label, description, options }, id) => {
  const story = args => ({
    components: { EpChart, EpToggle },
    setup() {
      const patterns = ref(args.patterns)
      return { args, description, id, patterns }
    },
    template: `
      <div class="chart-story">
        <div class="chart-story__bar">
          <ep-toggle :is-active="patterns" label="Patterns" @toggle="patterns = !patterns" />
        </div>
        <ep-chart v-bind="args" :patterns="patterns" />
        <p :id="id" class="chart-story__description">{{ description }}</p>
      </div>
    `,
  })
  story.args = {
    label,
    options: { ...options, accessibility: { linkedDescription: `#${id}` } },
    patterns: true,
  }
  story.argTypes = { patterns: hidden }
  story.decorators = [paddedSurface]
  return story
}

export const AccessibleLine = accessible(accessibleLine, 'accessible-line-description')
export const AccessiblePie = accessible(accessiblePie, 'accessible-pie-description')

// Passing new options updates the chart in place. Series that stay move to their
// new values, and the colors are chosen again for the new number of them.
export const LiveUpdates = args => ({
  components: { EpChart, EpSegmentedControl },
  setup() {
    const range = ref('week')
    const options = computed(() => liveOptions(range.value))
    return { args, liveRanges, options, range }
  },
  template: `
    <div class="chart-story">
      <div class="chart-story__bar">
        <ep-segmented-control v-model="range" :options="liveRanges" aria-label="Time range" />
      </div>
      <ep-chart v-bind="args" :options="options" label="Alerts by severity" />
    </div>
  `,
})
LiveUpdates.decorators = [paddedSurface]

// A chart counts the colors it needs and gets the set of that size that is
// easiest to tell apart, whatever the reader's color vision. Past eight or so,
// even the best set has colors that look alike.
export const DistinctColors = args => ({
  components: { EpChart },
  setup() {
    const charts = [2, 3, 4, 5, 6, 7, 8, 10, 14].map(count => ({
      count,
      options: {
        chart: { type: 'pie', animation: false },
        plotOptions: {
          pie: { animation: false, dataLabels: { enabled: false } },
        },
        series: [{ colorByPoint: true, data: Array.from({ length: count }, () => 1) }],
      },
    }))
    return { args, charts }
  },
  template: `
    <div class="chart-grid chart-grid--centered">
      <div v-for="{ count, options } in charts" :key="count">
        <ep-chart :options="options" :height="220" :label="count + ' colors'" :patterns="args.patterns" />
        {{ count }} colors
      </div>
    </div>
  `,
})
DistinctColors.argTypes = { legendSize: hidden }
DistinctColors.decorators = [paddedSurface]

// One legend for every chart: square markers, set in two sizes by `legendSize`.
// Where it sits is the chart's business, through `options.legend`.
export const Legend = args => ({
  components: { EpChart },
  setup() {
    const data = ['Open', 'In progress', 'Resolved', 'Closed'].map((name, i) => ({ name, y: 4 - i }))
    const options = legend => ({
      chart: { type: 'pie', animation: false },
      plotOptions: { pie: { animation: false, dataLabels: { enabled: false }, showInLegend: true } },
      legend,
      series: [{ colorByPoint: true, data }],
    })
    const charts = ['default', 'small'].flatMap(size => [
      { size, label: `Cases by status, ${size} legend below`, options: options({}) },
      { size, label: `Cases by status, ${size} legend beside`, options: options({ layout: 'vertical', align: 'right', verticalAlign: 'middle' }) },
    ])
    return { args, charts }
  },
  template: `
    <div class="chart-grid chart-grid--wide">
      <div v-for="{ size, label, options } in charts" :key="label">
        {{ size }}
        <ep-chart :options="options" :legend-size="size" :height="240" :label="label" :patterns="args.patterns" />
      </div>
    </div>
  `,
})
Legend.argTypes = { legendSize: hidden }
Legend.decorators = [paddedSurface]
