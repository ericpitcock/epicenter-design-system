import { EpChart, EpDonutChart, EpSegmentedControl, EpToggle } from '@ericpitcock/epicenter-components-react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useMemo, useState } from 'react';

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
  type LiveRange,
  liveRanges,
  pieOptions,
  rangeOptions,
  sankeyOptions,
  scatterOptions,
  stackedBarOptions,
  stackedColumnOptions,
  treemapOptions,
  waterfallOptions,
} from '../../../../storybook-shared/chart-examples';
import { paddedBg, paddedSurface } from '../../../storybook/helpers/decorators';

const hidden = { table: { disable: true } };

const meta: Meta<typeof EpChart> = {
  title: 'Components/Charts',
  component: EpChart,
  args: {
    legendSize: 'default',
    patterns: false,
  },
  argTypes: {
    options: hidden,
    chartColors: hidden,
    className: hidden,
    colorCount: hidden,
    height: hidden,
    label: hidden,
    legendSize: { control: 'inline-radio', options: ['default', 'small'] },
  },
};

export default meta;
type Story = StoryObj<typeof EpChart>;

const chart = (label: string, options: object): Story => ({
  args: { label, options },
  decorators: [paddedSurface],
  render: args => <div className="chart-story"><EpChart {...args} /></div>,
});

export const Dashboard: Story = {
  argTypes: { legendSize: hidden },
  decorators: [paddedBg],
  render: ({ patterns }) => (
    <div className="chart-dashboard">
      {dashboardCards.map(({ title, size, height, options, donut }) => (
        <section
          key={title}
          className={`chart-dashboard__card ${size === 'wide' ? 'chart-dashboard__card--wide' : ''}`}
        >
          <h2>{title}</h2>
          {donut ? (
            <div className="chart-dashboard__donut">
              <EpDonutChart {...donut} label={title} patterns={patterns} />
              {/* A donut has no legend. The attribute gets a hand-made one the same colors. */}
              <ul className="chart-dashboard__key" data-chart-colors={donut.labels.length}>
                {donut.labels.map((name, i) => (
                  <li key={name}>
                    <span style={{ background: `var(--chart-color-${i})` }} />
                    {name}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <EpChart options={options} height={height} label={title} patterns={patterns} legendSize="small" />
          )}
        </section>
      ))}
    </div>
  ),
};

export const LineChart = chart('Alerts by source, this year', lineOptions);
export const AreaChart = chart('Traffic by protocol, today', areaOptions);
export const ColumnChart = chart('Cases by quarter', columnOptions);
export const StackedColumnChart = chart('Detections by malware type, weekly', stackedColumnOptions);
export const BarChart = chart('Incidents by office', barOptions);
export const StackedBarChart = chart('Incident types by office', stackedBarOptions);
export const PieChart = chart('Endpoints by operating system', pieOptions);
export const ScatterPlot = chart('Response time by severity and shift', scatterOptions);
export const BubbleChart = chart('Assets by exposure and risk', bubbleOptions);
export const RangeChart = chart('Alerts, with a forecast', rangeOptions);
export const WaterfallChart = chart('Change in open cases this month', waterfallOptions);

// Colored by how much rather than by which, so it uses the value scale, not the
// palette. Change the scale with `--chart-scale--min` and `--chart-scale--max`.
export const Heatmap: Story = {
  ...chart('Alerts by hour and weekday', heatmapOptions),
  argTypes: { legendSize: hidden, patterns: hidden },
};

export const Treemap = chart('Storage by data type', treemapOptions);
export const Sankey = chart('From alert to outcome', sankeyOptions);

// Tab into the chart, then use the arrow keys to move between points. The text
// under the chart is read out with it, through `linkedDescription`.
const accessible = (
  { label, description, options }: typeof accessibleLine,
  id: string,
): Story => ({
  args: {
    label,
    options: { ...options, accessibility: { linkedDescription: `#${id}` } },
  },
  argTypes: { patterns: hidden },
  decorators: [paddedSurface],
  render: function Render(args) {
    const [patterns, setPatterns] = useState(true);
    return (
      <div className="chart-story">
        <div className="chart-story__bar">
          <EpToggle isActive={patterns} label="Patterns" onToggle={() => setPatterns(on => !on)} />
        </div>
        <EpChart {...args} patterns={patterns} />
        <p id={id} className="chart-story__description">{description}</p>
      </div>
    );
  },
});

export const AccessibleLine = accessible(accessibleLine, 'accessible-line-description');
export const AccessiblePie = accessible(accessiblePie, 'accessible-pie-description');

// Passing new options updates the chart in place. Series that stay move to their
// new values, and the colors are chosen again for the new number of them.
export const LiveUpdates: Story = {
  decorators: [paddedSurface],
  render: function Render(args) {
    const [range, setRange] = useState<LiveRange>('week');
    const options = useMemo(() => liveOptions(range), [range]);
    return (
      <div className="chart-story">
        <div className="chart-story__bar">
          <EpSegmentedControl
            ariaLabel="Time range"
            options={liveRanges}
            value={range}
            onChange={value => setRange(value as LiveRange)}
          />
        </div>
        <EpChart {...args} options={options} label="Alerts by severity" />
      </div>
    );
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
  argTypes: { legendSize: hidden },
  decorators: [paddedSurface],
  render: ({ patterns }) => (
    <div className="chart-grid chart-grid--centered">
      {distinctCharts.map(({ count, options }) => (
        <div key={count}>
          <EpChart options={options} height={220} label={`${count} colors`} patterns={patterns} />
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
  { size, label: `Cases by status, ${size} legend below`, options: legendPie({}) },
  { size, label: `Cases by status, ${size} legend beside`, options: legendPie({ layout: 'vertical', align: 'right', verticalAlign: 'middle' }) },
]);

export const Legend: Story = {
  argTypes: { legendSize: hidden },
  decorators: [paddedSurface],
  render: ({ patterns }) => (
    <div className="chart-grid chart-grid--wide">
      {legendCharts.map(({ size, label, options }) => (
        <div key={label}>
          {size}
          <EpChart options={options} legendSize={size} height={240} label={label} patterns={patterns} />
        </div>
      ))}
    </div>
  ),
};
