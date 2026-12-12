import { EpChart } from '@ericpitcock/epicenter-components-react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { paddedSurface } from '../../../storybook/helpers/decorators';

import { pieChartOptions, stackedBarChartOptions, stackedColumnChartOptions } from './chartOptions';

const meta: Meta<typeof EpChart> = {
  title: 'Components/Charts',
  component: EpChart,
  decorators: [paddedSurface],
  parameters: {
    controls: { hideNoControlsWarning: true },
  },
  argTypes: {
    options: { table: { disable: true } },
    chartColors: { table: { disable: true } },
    height: { table: { disable: true } },
    className: { table: { disable: true } },
  },
};

export default meta;
type Story = StoryObj<typeof EpChart>;

export const PieChart: Story = {
  args: {
    options: pieChartOptions,
    // Series colors come from the --chart-sequence-NN tokens. Setting a
    // --highcharts-color-N here overrides that slot for this chart alone:
    // chartColors: { '--highcharts-color-0': 'red' },
    chartColors: {},
  },
};

export const StackedBarChart: Story = {
  args: {
    options: stackedBarChartOptions,
  },
};

export const StackedColumnChart: Story = {
  args: {
    options: stackedColumnChartOptions,
  },
};

// A chart counts the colors it needs and gets the set of that size that is
// easiest to tell apart, whatever the reader's color vision. Past eight or so,
// even the best set has colors that look alike.
const distinctCharts = [2, 3, 4, 5, 6, 7, 8, 10, 14].map(count => ({
  count,
  options: {
    chart: { type: 'pie', animation: false },
    plotOptions: {
      pie: { animation: false, dataLabels: { enabled: false } },
    },
    series: [{ colorByPoint: true, data: Array.from({ length: count }, () => 1) }],
  },
}));

export const DistinctColors: Story = {
  render: () => (
    <div style={{ display: 'grid', width: 'min(100rem, 90vw)', gap: '3rem', gridTemplateColumns: 'repeat(auto-fit, minmax(22rem, 1fr))' }}>
      {distinctCharts.map(({ count, options }) => (
        <div key={count} style={{ textAlign: 'center' }}>
          <EpChart options={options} height={220} />
          {count} colors
        </div>
      ))}
    </div>
  ),
};

// One legend for every chart: square markers, set in two sizes by `legendSize`.
// Where it sits is the chart's business, through `options.legend`.
const legendData = ['Open', 'In progress', 'Resolved', 'Closed'].map((name, i) => ({ name, y: 4 - i }));
const legendPie = (legend: object) => ({
  chart: { type: 'pie', animation: false },
  plotOptions: { pie: { animation: false, dataLabels: { enabled: false }, showInLegend: true } },
  legend,
  series: [{ colorByPoint: true, data: legendData }],
});
const legendCharts = (['default', 'small'] as const).flatMap(size => [
  { size, options: legendPie({}) },
  { size, options: legendPie({ layout: 'vertical', align: 'right', verticalAlign: 'middle' }) },
]);

export const Legend: Story = {
  render: () => (
    <div style={{ display: 'grid', width: 'min(100rem, 90vw)', gap: '3rem', gridTemplateColumns: 'repeat(auto-fit, minmax(36rem, 1fr))' }}>
      {legendCharts.map(({ size, options }, i) => (
        <div key={i}>
          {size}
          <EpChart options={options} legendSize={size} height={240} />
        </div>
      ))}
    </div>
  ),
};
