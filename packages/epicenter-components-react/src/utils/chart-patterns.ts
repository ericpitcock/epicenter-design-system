// What tells series apart besides color: a pattern in every fill, a dash and a
// point shape on every line. Dashes are CSS, in _charts.scss, and Highcharts
// hands out the shapes itself. The patterns are drawn here.

const SIZE = 10

// Marks in the surface color over the slot's own color, ordered so that slots
// near each other look least alike. The first is left plain.
const MARKS = [
  '',
  'M-2.5 2.5L2.5 -2.5M0 10L10 0M7.5 12.5L12.5 7.5',
  'M5 4V6M0 -1V1M10 -1V1M0 9V11M10 9V11',
  'M0 5H10',
  'M-2.5 7.5L2.5 12.5M0 0L10 10M7.5 -2.5L12.5 2.5',
  'M5 0V10',
  'M0 5H10M5 0V10',
  'M0 10L10 0M0 0L10 10',
]

const patternId = (chartId: string, slot: number): string => `${chartId}-pattern-${slot}`

/** SVG patterns for Highcharts' `defs` option, one per color in the palette. */
export const patternDefs = (chartId: string, count: number): Record<string, unknown> =>
  Object.fromEntries(Array.from({ length: count }, (_, slot) => [
    `pattern${slot}`,
    {
      tagName: 'pattern',
      attributes: {
        id: patternId(chartId, slot),
        width: SIZE,
        height: SIZE,
        patternUnits: 'userSpaceOnUse',
      },
      children: [
        {
          tagName: 'rect',
          attributes: {
            class: `ep-chart__pattern-fill highcharts-color-${slot}`,
            width: SIZE,
            height: SIZE,
          },
        },
        {
          tagName: 'path',
          attributes: { class: 'ep-chart__pattern-mark', d: MARKS[slot % MARKS.length] },
        },
      ],
    },
  ]))

/** Tells the stylesheet where this chart's patterns are, or that it has none. */
export const setPatterns = (element: HTMLElement, count: number, on: boolean): void => {
  for (let slot = 0; slot < count; slot++) {
    const property = `--highcharts-pattern-${slot}`
    if (on) element.style.setProperty(property, `url("#${patternId(element.id, slot)}")`)
    else element.style.removeProperty(property)
  }
}

const CONTRAST = ['(prefers-contrast: more)', '(forced-colors: active)']

/**
 * Reports whether the reader's system asks for more contrast, now and whenever
 * it changes. Returns a function that stops it.
 */
export const watchContrast = (onChange: (more: boolean) => void): (() => void) => {
  const queries = CONTRAST.map(query => window.matchMedia(query))
  const report = (): void => onChange(queries.some(query => query.matches))
  queries.forEach(query => query.addEventListener('change', report))
  report()
  return () => queries.forEach(query => query.removeEventListener('change', report))
}
