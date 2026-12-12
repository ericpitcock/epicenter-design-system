// Highcharts options for the chart stories, shared by the Vue and React
// Storybooks. They carry data and layout only: theme, colors, and spacing are
// EpChart's job. The numbers are made up but fixed, so a chart that looks
// different has changed.

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

const tooltip = { enabled: true, shared: true, valueDecimals: 0 }
const crosshair = true

// The same spread every time it is called.
const spread = seed => {
  let state = seed
  return (center, width) => {
    state = (state * 16807) % 2147483647
    const a = state / 2147483647
    state = (state * 16807) % 2147483647
    const b = state / 2147483647
    return center + (a + b - 1) * width
  }
}

// Names a line where it ends, so it needs no legend.
const namedAtEnd = ({ data, ...series }) => ({
  ...series,
  data: data.map((y, i) => (i < data.length - 1 ? y : {
    y,
    dataLabels: {
      enabled: true,
      align: 'left',
      verticalAlign: 'middle',
      x: 8,
      y: 0,
      crop: false,
      overflow: 'allow',
      format: '{series.name}',
    },
  })),
})

export const lineOptions = {
  chart: { type: 'line', marginRight: 100 },
  legend: { enabled: false },
  xAxis: { categories: MONTHS, crosshair },
  yAxis: { title: { text: 'Alerts' }, min: 0 },
  tooltip,
  series: [
    { name: 'Endpoint', data: [820, 870, 910, 890, 960, 1040, 1120, 1080, 1170, 1230, 1280, 1340] },
    { name: 'Email', data: [640, 610, 680, 720, 700, 760, 810, 790, 840, 820, 880, 930] },
    { name: 'Cloud', data: [180, 210, 260, 250, 310, 360, 390, 450, 480, 540, 590, 640] },
    { name: 'Network', data: [430, 450, 410, 440, 400, 420, 380, 390, 350, 360, 330, 310] },
  ].map(namedAtEnd),
}

export const areaOptions = {
  chart: { type: 'area' },
  plotOptions: { series: { stacking: 'normal' } },
  xAxis: {
    categories: Array.from({ length: 24 }, (_, hour) => `${String(hour).padStart(2, '0')}:00`),
    tickInterval: 4,
    tickmarkPlacement: 'on',
    crosshair,
  },
  yAxis: { title: { text: 'Gigabytes' }, reversedStacks: false },
  tooltip: { ...tooltip, valueSuffix: ' GB' },
  series: [
    ['HTTPS', 62, 90, 13],
    ['DNS', 18, 14, 12],
    ['SMB', 22, 38, 10],
    ['SSH', 12, 20, 15],
    ['Other', 14, 10, 14],
  ].map(([name, base, peak, center]) => ({
    name,
    data: Array.from({ length: 24 }, (_, hour) =>
      Math.round(base + peak * Math.exp(-(((hour - center) / 4.5) ** 2)))),
  })),
}

export const columnOptions = {
  chart: { type: 'column' },
  xAxis: { categories: ['Q1', 'Q2', 'Q3', 'Q4'], crosshair },
  yAxis: { title: { text: 'Cases' } },
  tooltip,
  series: [
    { name: 'Opened', data: [412, 468, 521, 496] },
    { name: 'Triaged', data: [388, 441, 502, 489] },
    { name: 'Resolved', data: [351, 407, 476, 482] },
  ],
}

export const stackedColumnOptions = {
  chart: { type: 'column' },
  plotOptions: { series: { stacking: 'normal' }, column: { groupPadding: 0.1 } },
  xAxis: {
    categories: ['Sep 7', 'Sep 14', 'Sep 21', 'Sep 28', 'Oct 5', 'Oct 12', 'Oct 19', 'Oct 26', 'Nov 2', 'Nov 9', 'Nov 16', 'Nov 23'],
    crosshair,
  },
  yAxis: { title: { text: 'Detections' }, reversedStacks: false },
  tooltip,
  series: [
    { name: 'Adware', data: [142, 156, 138, 171, 165, 149, 182, 176, 168, 190, 184, 172] },
    { name: 'Trojan', data: [98, 112, 124, 105, 131, 140, 128, 119, 144, 152, 138, 147] },
    { name: 'Ransomware', data: [24, 31, 28, 42, 38, 55, 61, 48, 44, 52, 67, 58] },
    { name: 'Spyware', data: [61, 58, 72, 66, 70, 81, 77, 85, 79, 88, 92, 86] },
    { name: 'Exploit kit', data: [37, 44, 35, 49, 53, 46, 58, 62, 51, 57, 60, 66] },
    { name: 'Other', data: [52, 47, 55, 50, 61, 58, 49, 63, 57, 54, 66, 59] },
  ],
}

export const barOptions = {
  chart: { type: 'bar' },
  legend: { enabled: false },
  plotOptions: { series: { dataLabels: { enabled: true }, groupPadding: 0.08 } },
  xAxis: { categories: ['Toronto', 'Seattle', 'London', 'Austin', 'Singapore', 'Dublin', 'Sydney', 'Denver'] },
  yAxis: { visible: false },
  tooltip,
  series: [{ name: 'Incidents', data: [486, 431, 397, 342, 288, 251, 194, 137] }],
}

export const stackedBarOptions = {
  chart: { type: 'bar' },
  plotOptions: { series: { stacking: 'percent', groupPadding: 0.1 } },
  xAxis: { categories: ['Toronto', 'Seattle', 'London', 'Austin', 'Singapore', 'Dublin', 'Sydney'] },
  yAxis: { title: { text: undefined }, labels: { format: '{value}%' }, reversedStacks: false },
  tooltip: {
    ...tooltip,
    pointFormat: '<span class="highcharts-color-{series.colorIndex}">●</span> {series.name}: <b>{point.percentage:.0f}%</b><br/>',
  },
  series: [
    { name: 'Phishing', data: [142, 118, 131, 96, 84, 77, 52] },
    { name: 'Malware', data: [104, 97, 82, 88, 61, 49, 43] },
    { name: 'Unusual sign-in', data: [78, 84, 59, 51, 57, 41, 35] },
    { name: 'Data loss', data: [41, 36, 48, 29, 33, 26, 18] },
    { name: 'Policy', data: [56, 43, 37, 34, 22, 28, 21] },
    { name: 'Recon', data: [38, 31, 25, 27, 19, 17, 14] },
    { name: 'Other', data: [27, 22, 15, 17, 12, 13, 11] },
  ],
}

const pieLabels = { format: '{point.name} {point.percentage:.0f}%' }

export const pieOptions = {
  chart: { type: 'pie' },
  plotOptions: { pie: { dataLabels: pieLabels } },
  tooltip: { enabled: true },
  series: [{
    name: 'Endpoints',
    data: [
      { name: 'Windows', y: 4820 },
      { name: 'macOS', y: 2610 },
      { name: 'Linux', y: 1440 },
      { name: 'iOS', y: 980 },
      { name: 'Android', y: 760 },
    ],
  }],
}

const cluster = (seed, count, [x, dx], [y, dy]) => {
  const next = spread(seed)
  return Array.from({ length: count }, () => [
    Math.round(Math.min(10, Math.max(1, next(x, dx))) * 10) / 10,
    Math.max(2, Math.round(next(y, dy))),
  ])
}

export const scatterOptions = {
  chart: { type: 'scatter' },
  plotOptions: { scatter: { marker: { radius: 5 } } },
  xAxis: { title: { text: 'Severity' }, min: 0, max: 10, tickInterval: 2 },
  yAxis: { title: { text: 'Minutes to respond' }, min: 0 },
  tooltip: {
    enabled: true,
    headerFormat: '{series.name}<br/>',
    pointFormat: 'Severity <b>{point.x}</b>, answered in <b>{point.y} min</b>',
  },
  series: [
    { name: 'Day shift', data: cluster(11, 44, [6.6, 3.2], [26, 22]) },
    { name: 'Night shift', data: cluster(29, 36, [5.2, 3.6], [58, 30]) },
    { name: 'Weekend', data: cluster(53, 26, [3.4, 2.4], [92, 30]) },
  ],
}

export const bubbleOptions = {
  chart: { type: 'bubble' },
  plotOptions: { bubble: { minSize: 12, maxSize: 64 } },
  xAxis: { title: { text: 'Exposure' }, min: 0, max: 100 },
  yAxis: { title: { text: 'Risk score' }, min: 0, max: 100, tickInterval: 25 },
  tooltip: {
    enabled: true,
    headerFormat: '',
    pointFormat: '<b>{point.name}</b><br/>Exposure {point.x}, risk {point.y}<br/>{point.z} assets',
  },
  series: [
    ['Servers', [['Web tier', 82, 71, 120], ['Databases', 38, 84, 46], ['Build', 24, 42, 60]]],
    ['Workstations', [['Finance', 46, 58, 180], ['Engineering', 58, 36, 340], ['Sales', 71, 49, 260]]],
    ['Cloud', [['Storage', 64, 88, 90], ['Functions', 88, 33, 150], ['Identity', 30, 66, 30]]],
    ['Network', [['VPN', 92, 56, 40], ['Wi-Fi', 52, 20, 110], ['Firewalls', 14, 24, 24]]],
  ].map(([name, points]) => ({
    name,
    data: points.map(([point, x, y, z]) => ({ name: point, x, y, z })),
  })),
}

const ACTUAL = [1180, 1225, 1290, 1260, 1345, 1410, 1395, 1480]
const FORECAST = [1480, 1530, 1575, 1625, 1670]
const FORECAST_START = ACTUAL.length - 1
const band = width => FORECAST.map((y, i) => [
  FORECAST_START + i,
  y - Math.round(width * Math.sqrt(i)),
  y + Math.round(width * Math.sqrt(i)),
])

export const rangeOptions = {
  chart: { type: 'line' },
  xAxis: { categories: MONTHS, crosshair },
  yAxis: { title: { text: 'Alerts' } },
  tooltip,
  series: [
    { name: 'Actual', colorIndex: 0, data: ACTUAL, zIndex: 2 },
    { id: 'forecast', name: 'Forecast', colorIndex: 1, data: FORECAST.map((y, i) => [FORECAST_START + i, y]), zIndex: 1 },
    { name: '50% likely', type: 'arearange', colorIndex: 1, data: band(60), linkedTo: 'forecast' },
    { name: '90% likely', type: 'arearange', colorIndex: 1, data: band(150), linkedTo: 'forecast' },
  ],
}

export const waterfallOptions = {
  chart: { type: 'waterfall' },
  legend: { enabled: false },
  plotOptions: {
    series: {
      dataLabels: { enabled: true, className: 'ep-chart__label--on-color' },
      groupPadding: 0.05,
    },
  },
  xAxis: { type: 'category' },
  yAxis: { title: { text: 'Open cases' }, min: 0 },
  tooltip: { enabled: true, headerFormat: '', pointFormat: '{point.name}: <b>{point.y}</b>' },
  series: [{
    name: 'Backlog',
    data: [
      { name: 'Start of month', y: 184, colorIndex: 0 },
      { name: 'New', y: 126, colorIndex: 1 },
      { name: 'Reopened', y: 22, colorIndex: 1 },
      { name: 'Resolved', y: -148, colorIndex: 2 },
      { name: 'Duplicates', y: -31, colorIndex: 2 },
      { name: 'End of month', isSum: true, colorIndex: 0 },
    ],
  }],
}

// Busy in office hours, with a spike overnight on Tuesday.
const heat = (hour, day) => {
  const weekend = day > 4 ? 0.35 : 1
  const office = 46 * Math.exp(-(((hour - 13) / 4.5) ** 2))
  const incident = day === 1 ? 58 * Math.exp(-(((hour - 3) / 1.6) ** 2)) : 0
  return Math.round((6 + office) * weekend + incident + ((hour * 7 + day * 13) % 6))
}

export const heatmapOptions = {
  chart: { type: 'heatmap' },
  xAxis: {
    categories: Array.from({ length: 24 }, (_, hour) => `${String(hour).padStart(2, '0')}:00`),
    tickInterval: 3,
    lineWidth: 0,
    tickLength: 0,
  },
  yAxis: {
    categories: WEEKDAYS,
    title: { text: undefined },
    reversed: true,
  },
  colorAxis: { min: 0 },
  tooltip: {
    enabled: true,
    headerFormat: '',
    pointFormat: '{series.yAxis.categories.(point.y)}, {series.xAxis.categories.(point.x)}<br/><b>{point.value} alerts</b>',
  },
  series: [{
    name: 'Alerts',
    data: WEEKDAYS.flatMap((_, day) =>
      Array.from({ length: 24 }, (__, hour) => [hour, day, heat(hour, day)])),
  }],
}

export const treemapOptions = {
  chart: { type: 'treemap' },
  tooltip: { enabled: true, headerFormat: '', pointFormat: '{point.name}: <b>{point.value} TB</b>' },
  series: [{
    name: 'Storage',
    layoutAlgorithm: 'squarified',
    colorByPoint: true,
    data: [
      ['Endpoint logs', 48],
      ['Network flow', 37],
      ['Email', 24],
      ['Cloud audit', 19],
      ['Packet capture', 16],
      ['Identity', 11],
      ['Backups', 9],
      ['Reports', 6],
    ].map(([name, value]) => ({ name, value })),
  }],
}

export const sankeyOptions = {
  chart: { type: 'sankey' },
  tooltip: {
    enabled: true,
    headerFormat: '',
    pointFormat: '{point.fromNode.name} → {point.toNode.name}: <b>{point.weight}</b>',
    nodeFormat: '{point.name}: <b>{point.sum}</b>',
  },
  series: [{
    name: 'Alerts',
    keys: ['from', 'to', 'weight'],
    nodePadding: 18,
    // Beside the blocks: to the right, until there is no more room.
    levels: [
      { level: 0, dataLabels: { align: 'left', x: 24 } },
      { level: 1, dataLabels: { align: 'left', x: 24 } },
      { level: 2, dataLabels: { align: 'right', x: -24 } },
    ],
    data: [
      ['Endpoint', 'Automated', 410],
      ['Endpoint', 'Analyst', 130],
      ['Email', 'Automated', 350],
      ['Email', 'Analyst', 70],
      ['Cloud', 'Automated', 120],
      ['Cloud', 'Analyst', 110],
      ['Network', 'Automated', 90],
      ['Network', 'Analyst', 60],
      ['Automated', 'Dismissed', 780],
      ['Automated', 'Escalated', 190],
      ['Analyst', 'Dismissed', 210],
      ['Analyst', 'Escalated', 160],
    ],
  }],
}

export const accessibleLine = {
  label: 'How threats were detected, 2019 to 2026',
  description: 'Share of threats found by each detection method. Behavior analysis overtook signatures in 2023 and now finds the most. Signatures have fallen every year. Reports from people have stayed between 11% and 16%.',
  options: {
    chart: { type: 'line' },
    xAxis: {
      categories: ['2019', '2020', '2021', '2022', '2023', '2024', '2025', '2026'],
      accessibility: { description: 'Year' },
      crosshair,
    },
    yAxis: {
      title: { text: 'Share of detections' },
      labels: { format: '{value}%' },
      min: 0,
    },
    tooltip: { ...tooltip, valueSuffix: '%' },
    series: [
      { name: 'Signatures', data: [52, 48, 43, 36, 30, 25, 21, 18] },
      { name: 'Behavior analysis', data: [14, 17, 22, 28, 33, 36, 38, 39], accessibility: { description: 'The most common method since 2023.' } },
      { name: 'Threat intelligence', data: [12, 14, 15, 17, 18, 20, 22, 24] },
      { name: 'Reported by people', data: [16, 15, 14, 13, 13, 12, 11, 11] },
      { name: 'Other', data: [6, 6, 6, 6, 6, 7, 8, 8] },
    ],
  },
}

export const accessiblePie = {
  label: 'How phishing emails were caught',
  description: 'The mail filter caught almost half of phishing emails. People reported a quarter, and 4% were found only after someone clicked.',
  options: {
    chart: { type: 'pie' },
    plotOptions: { pie: { dataLabels: pieLabels } },
    tooltip: { enabled: true, valueSuffix: '%' },
    series: [{
      name: 'Share of emails',
      data: [
        { name: 'Mail filter', y: 47, accessibility: { description: 'The most common way.' } },
        { name: 'Reported by people', y: 25 },
        { name: 'Link scanning', y: 15 },
        { name: 'Sandbox', y: 9 },
        { name: 'After a click', y: 4 },
      ],
    }],
  },
}

const LIVE = {
  week: {
    categories: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    series: [
      ['critical', 'Critical', [4, 7, 3, 5, 6, 1, 2]],
      ['high', 'High', [18, 22, 16, 21, 19, 8, 6]],
      ['medium', 'Medium', [34, 41, 38, 36, 44, 15, 12]],
    ],
  },
  month: {
    categories: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    series: [
      ['critical', 'Critical', [28, 34, 22, 31]],
      ['high', 'High', [110, 126, 98, 117]],
      ['medium', 'Medium', [220, 241, 205, 232]],
      ['low', 'Low', [164, 158, 171, 149]],
    ],
  },
  quarter: {
    categories: ['October', 'November', 'December'],
    series: [
      ['critical', 'Critical', [115, 98, 124]],
      ['high', 'High', [451, 420, 476]],
      ['medium', 'Medium', [898, 861, 914]],
      ['low', 'Low', [642, 671, 655]],
      ['info', 'Info', [318, 342, 301]],
      ['muted', 'Muted', [87, 94, 79]],
    ],
  },
}

export const liveRanges = [
  { label: 'Week', value: 'week' },
  { label: 'Month', value: 'month' },
  { label: 'Quarter', value: 'quarter' },
]

// An `id` on each series lets the ones that stay move to their new values.
export const liveOptions = range => ({
  chart: { type: 'column' },
  plotOptions: { series: { stacking: 'normal' } },
  xAxis: { categories: LIVE[range].categories, crosshair },
  yAxis: { title: { text: 'Alerts' }, reversedStacks: false },
  tooltip,
  series: LIVE[range].series.map(([id, name, data]) => ({ id, name, data })),
})

// Smaller, for a card.
const compact = (options, more = {}) => ({
  ...options,
  ...more,
  chart: { ...options.chart, spacing: [8, 0, 0, 0], ...more.chart },
  yAxis: { ...options.yAxis, ...more.yAxis, title: { text: undefined } },
})

export const dashboardCards = [
  { title: 'Alerts by source', size: 'wide', height: 280, options: compact(lineOptions) },
  {
    title: 'Open cases',
    donut: {
      data: [64, 41, 28, 20],
      labels: ['New', 'In progress', 'On hold', 'Escalated'],
      value: '153',
      height: 220,
      width: 220,
    },
  },
  { title: 'Detections by type', size: 'wide', height: 300, options: compact(stackedColumnOptions) },
  { title: 'Incidents by office', height: 300, options: compact(barOptions) },
  { title: 'Alerts by hour', size: 'wide', height: 300, options: compact(heatmapOptions) },
  { title: 'Storage by data type', height: 300, options: compact(treemapOptions) },
]
