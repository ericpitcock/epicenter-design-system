/**
 * `tooltip.outside` lets a tooltip leave its chart, by drawing it at the end of
 * the page. That is also outside `.ep-chart`, where its colors are, so this
 * takes them along. It has to happen before the text goes in, which is when
 * Highcharts measures it.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const dressOutsideTooltips = (Highcharts: any): void => {
  Highcharts.wrap(
    Highcharts.Tooltip.prototype,
    'getLabel',
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    function(this: any, getLabel: () => unknown) {
      const label = getLabel.call(this)
      const chart: HTMLElement = this.chart.renderTo
      const container: HTMLElement | undefined = this.container

      if (this.outside && container && chart.classList.contains('ep-chart')) {
        container.classList.add('ep-chart')
        container.dataset.chartColors = chart.dataset.chartColors
        for (const property of chart.style) {
          if (property.startsWith('--')) {
            container.style.setProperty(property, chart.style.getPropertyValue(property))
          }
        }
      }
      return label
    },
  )
}
