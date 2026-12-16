# Migrating to 2.0.0-beta.30

`EpChart` now updates in place, is accessible, and covers more chart types.
`EpDonutChart` is drawn by `EpChart` instead of d3. This applies to both
`@ericpitcock/epicenter-components-vue` and `@ericpitcock/epicenter-components-react`.

`EpTooltip` is no longer clipped by its container, and its text wraps. `EpTruncate` is
new: one line of text that shows a tooltip only when it is cut off.

## 1. Register Highcharts modules

Add this once, where the app starts. Without it charts still draw, but screen readers
and keyboards can't use them, and Highcharts logs a warning.

```js
import { registerChartModules } from '@ericpitcock/epicenter-components-vue'

registerChartModules([
  // Anything else the app uses goes first
  () => import('highcharts/modules/accessibility'),
])
```

If the app already imports a file such as `highcharts/modules/heatmap` by hand, move it
into this list.

## 2. EpDonutChart no longer uses d3

Install `highcharts` if the app doesn't have it, and remove `d3` unless something else
uses it. The props are the same, and the tooltip now shows the label with the value.

These are gone:

| Removed | Use |
|---|---|
| `--ep-donut-chart-tooltip-*` | `--ep-chart-tooltip-*` |
| `.ep-donut-chart__arc--N`, `.ep-donut-chart__tooltip` | `--highcharts-color-N` for a color |

## 3. EpChart updates when `options` changes

A `key` that was there to force a redraw can go. Two things to check:

- An option missing from the new object keeps its last value. Keep the `key` where a
  chart changes shape completely.
- In React, an `options` object written inline updates the chart on every render.
  Memoize it or move it out of the component, as before.

## 4. Charts look slightly different

- Lines and areas have no point markers. Set `plotOptions.series.marker.enabled` to get
  them back.
- Scatter plots use circles for every series rather than a shape for each.
- Bars, slices, and points are separated by a thin outline in the surface color. On
  another background, set `--ep-chart-point-border-color` to match it.
- Axis text is smaller and quieter, and follows the page's theme rather than the system's.

Highcharts 12.6 or later is now required in Vue, as it already was in React.

## 5. EpTooltip renders above the page

The tooltip is now a native popover placed with CSS anchor positioning, as `EpDropdown`
already is. The props are the same, and all twelve positions mean what they did. What to
check:

- Text wraps at `--ep-tooltip-max-width`, 36rem by default. It used to stay on one line.
- The default `--ep-tooltip-padding` is 1rem, up from 0.5rem.
- A tooltip that doesn't fit on its side of the trigger flips to the other side.
- A tooltip closes if `disabled` becomes true while it is open.
- A `scale` or `transform` on an ancestor no longer changes the size of the tooltip.

These are gone:

| Removed | Use |
|---|---|
| `--ep-tooltip-z-index` | Nothing. A popover is always on top |
| `--ep-tooltip-translate-x`, `--ep-tooltip-translate-y` | `--ep-tooltip-offset-x`, `--ep-tooltip-offset-y` |
| `.ep-tooltip--visible` | `.ep-tooltip:popover-open` |

To open a tooltip on keyboard focus as well as hover, set the new `openOnFocus` prop.
