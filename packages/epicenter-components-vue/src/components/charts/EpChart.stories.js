import { EpChart, EpContainer } from '@ericpitcock/epicenter-components-vue'

import pieChartOptions from './pieChartOptions.js'
import stackedBarChartOptions from './stackedBarChartOptions.js'
import stackedColumnChartOptions from './stackedColumnChartOptions.js'

const container = () => {
  return {
    template: '<div style="padding: 30px;"><story/></div>'
  }
}

export default {
  title: 'Components/Charts',
  component: EpChart,
  decorators: [container],
  parameters: {
    controls: { hideNoControlsWarning: true }
  },
  argTypes: {
    options: {
      table: { disable: true }
    },
    chartColors: {
      table: { disable: true }
    },
    height: {
      table: { disable: true }
    }
  },
}

const Template = args => ({
  components: { EpContainer, EpChart },
  setup() {
    return { args }
  },
  template: `
    <ep-container
      maxWidth="120rem"
      container-padding="3rem"
      background-color="var(--interface-surface)"
    >
      <ep-chart v-bind="args" />
    </ep-container>
  `
})

export const PieChart = Template.bind({})
PieChart.args = {
  options: pieChartOptions,
  chartColors: {
    // override or add colors beyond the default 0-13
    // '--highcharts-color-0': 'red',
  }
}

export const StackedBarChart = Template.bind({})
StackedBarChart.args = {
  options: stackedBarChartOptions
}

export const StackedColumnChart = Template.bind({})
StackedColumnChart.args = {
  options: stackedColumnChartOptions
}

// A chart counts the colors it needs and gets the set of that size that is
// easiest to tell apart, whatever the reader's color vision. Past eight or so,
// even the best set has colors that look alike.
export const DistinctColors = () => ({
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
    return { charts }
  },
  template: `
    <div style="display: grid; width: min(100rem, 90vw); gap: 3rem; grid-template-columns: repeat(auto-fit, minmax(22rem, 1fr));">
      <div v-for="{ count, options } in charts" :key="count" style="text-align: center;">
        <ep-chart :options="options" :height="220" />
        {{ count }} colors
      </div>
    </div>
  `,
})

// One legend for every chart: square markers, set in two sizes by `legendSize`.
// Where it sits is the chart's business, through `options.legend`.
export const Legend = () => ({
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
      { size, options: options({}) },
      { size, options: options({ layout: 'vertical', align: 'right', verticalAlign: 'middle' }) },
    ])
    return { charts }
  },
  template: `
    <div style="display: grid; width: min(100rem, 90vw); gap: 3rem; grid-template-columns: repeat(auto-fit, minmax(36rem, 1fr));">
      <div v-for="({ size, options }, i) in charts" :key="i">
        {{ size }}
        <ep-chart :options="options" :legend-size="size" :height="240" />
      </div>
    </div>
  `,
})
