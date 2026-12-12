import { EpButton, EpSlider, EpStatusIndicator } from '@ericpitcock/epicenter-components-vue'
import { paddedBg } from '@sb/helpers/decorators.js'
import { useStorybookStore } from '@sb/store'
import { useClipboard } from '@vueuse/core'
import blinder from 'color-blind'
import { useArgs } from 'storybook/preview-api'
import { computed, watch } from 'vue'

import {
  bestSet,
  closestPair,
  hslToHex,
  SURFACES
} from '../../../../epicenter-styles/scripts/chart-sets.mjs'
import chartSeq from '../../../../epicenter-styles/tokens/color/chart-sequence.yaml'

const EPICENTER = 'Epicenter (Default)'

// Industry-standard colorblind-safe palettes
const presets = {
  'Okabe-Ito': [
    '#E69F00', // Orange
    '#56B4E9', // Sky Blue
    '#009E73', // Bluish Green
    '#F0E442', // Yellow
    '#0072B2', // Blue
    '#D55E00', // Vermillion
    '#CC79A7', // Reddish Purple
    '#000000'  // Black
  ],
  'Paul Tol Bright': [
    '#4477AA', // Blue
    '#EE6677', // Red
    '#228833', // Green
    '#CCBB44', // Yellow
    '#66CCEE', // Cyan
    '#AA3377', // Purple
    '#BBBBBB'  // Gray
  ],
  'Paul Tol Muted': [
    '#332288', // Indigo
    '#88CCEE', // Cyan
    '#44AA99', // Teal
    '#117733', // Green
    '#999933', // Olive
    '#DDCC77', // Sand
    '#CC6677', // Rose
    '#882255', // Wine
    '#AA4499'  // Purple
  ],
  'Paul Tol Vibrant': [
    '#EE7733', // Orange
    '#0077BB', // Blue
    '#33BBEE', // Cyan
    '#EE3377', // Magenta
    '#CC3311', // Red
    '#009988', // Teal
    '#BBBBBB'  // Gray
  ]
}

const visionTypes = [
  { key: 'normal', label: 'Normal Vision' },
  { key: 'protanopia', label: 'Protanopia (Red-Blind)' },
  { key: 'protanomaly', label: 'Protanomaly (Red-Weak)' },
  { key: 'deuteranopia', label: 'Deuteranopia (Green-Blind)' },
  { key: 'deuteranomaly', label: 'Deuteranomaly (Green-Weak)' },
  { key: 'tritanopia', label: 'Tritanopia (Blue-Blind)' },
  { key: 'tritanomaly', label: 'Tritanomaly (Blue-Weak)' },
  { key: 'achromatomaly', label: 'Achromatomaly (Blue Cone Monochromacy)' },
  { key: 'achromatopsia', label: 'Achromatopsia (Monochromacy)' }
]

const pad = index => String(index).padStart(2, '0')

const hexToHSL = hex => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  const d = max - min
  let h = 0
  let s = 0

  if (d) {
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0)
    else if (max === g) h = (b - r) / d + 2
    else h = (r - g) / d + 4
  }

  return [Math.round(h * 60), Math.round(s * 100), Math.round(l * 100)]
}

// Each color is three controls: `hue04`, `saturation04`, and `lightness04`.
const toArgs = colors =>
  Object.fromEntries(
    colors.flatMap(([hue, saturation, lightness], i) => [
      [`hue${pad(i)}`, hue],
      [`saturation${pad(i)}`, saturation],
      [`lightness${pad(i)}`, lightness]
    ])
  )

// The palette's own colors. Some differ between light and dark.
const tokens = Object.values(chartSeq)
const epicenterArgs = mode =>
  toArgs(tokens.map(token =>
    (token[mode] ?? token.light ?? token.dark).match(/[\d.]+/g).map(Number)
  ))

const colorArgTypes = Object.fromEntries(
  tokens.flatMap((_, i) =>
    [['hue', 'Hue', 360], ['saturation', 'Saturation', 100], ['lightness', 'Lightness', 100]]
      .map(([key, name, max]) => [
        `${key}${pad(i)}`,
        {
          name: `${name} ${pad(i)}`,
          control: { type: 'range', min: 0, max, step: 1 },
          table: { category: `Chart Sequence ${pad(i)}` }
        }
      ])
  )
)

const globalArgType = (name, limit) => ({
  name,
  control: { type: 'range', min: -limit, max: limit, step: 1 }
})

export default {
  title: 'Style/Chart Palette',
  decorators: [paddedBg],
  argTypes: {
    preset: {
      name: 'Preset Palette',
      control: { type: 'select' },
      options: [EPICENTER, ...Object.keys(presets)],
      table: { category: 'Presets' }
    },
    count: {
      name: 'Colors in the chart',
      control: { type: 'range', min: 2, max: tokens.length, step: 1 }
    },
    globalHue: globalArgType('Global Hue', 180),
    globalSaturation: globalArgType('Global Saturation', 100),
    globalLightness: globalArgType('Global Lightness', 100),
    ...colorArgTypes
  },
}

// The chart palette under every kind of color vision, as a chart of `count`
// colors would use it: the set that is easiest to tell apart, worked out by the
// same code the build runs, again on every edit. The score is the difference
// between the set's two closest colors (CIEDE2000, where about 2 is barely
// visible), so a higher number is a safer palette.
export const ChartPalette = args => {
  const [, updateArgs] = useArgs()

  return {
    components: { EpButton, EpSlider, EpStatusIndicator },
    setup() {
      const store = useStorybookStore()
      const mode = computed(() => (store.theme === 'dark' ? 'dark' : 'light'))

      const paletteSize = computed(() => presets[args.preset]?.length ?? tokens.length)
      const count = computed(() => Math.min(args.count, paletteSize.value))

      const clamp = value => Math.min(100, Math.max(0, value))

      const palette = computed(() =>
        Array.from({ length: paletteSize.value }, (_, i) => {
          const hue = (args[`hue${pad(i)}`] + args.globalHue + 360) % 360
          const saturation = clamp(args[`saturation${pad(i)}`] + args.globalSaturation)
          const lightness = clamp(args[`lightness${pad(i)}`] + args.globalLightness)
          return hslToHex(`hsl(${hue} ${saturation}% ${lightness}%)`)
        })
      )

      const set = computed(() => bestSet(palette.value, count.value, SURFACES[mode.value]))

      // What the same chart would score on the palette's first few colors.
      const inOrder = computed(() => {
        const first = palette.value.slice(0, count.value)
        return Math.min(
          ...['normal', 'deuteranopia', 'protanopia', 'tritanopia'].map(
            key => closestPair(simulate(first, key)).difference
          )
        )
      })

      const simulate = (colors, key) =>
        key === 'normal' ? colors : colors.map(color => blinder[key](color))

      const views = computed(() =>
        visionTypes.map(({ key, label }) => {
          const colors = simulate(set.value.colors.map(i => palette.value[i]), key)
          const { pair, difference } = closestPair(colors)
          return {
            key,
            label,
            colors: colors.map((color, slot) => ({ color, name: pad(set.value.colors[slot]) })),
            pair: pair.map(slot => pad(set.value.colors[slot])).join(' and '),
            score: difference.toFixed(1)
          }
        })
      )

      // One wedge per color, clockwise from the top.
      const wedge = slot => {
        const point = turn => {
          const angle = (turn / count.value) * 2 * Math.PI - Math.PI / 2
          return `${87 + 87 * Math.cos(angle)},${87 + 87 * Math.sin(angle)}`
        }
        return `M 87,87 L ${point(slot)} A 87,87 0 0 1 ${point(slot + 1)} Z`
      }

      const resetGlobals = { globalHue: 0, globalSaturation: 0, globalLightness: 0 }

      watch(() => args.preset, preset => {
        const colors = presets[preset]
        updateArgs({
          ...(colors ? toArgs(colors.map(hexToHSL)) : epicenterArgs(mode.value)),
          ...resetGlobals
        })
      })

      // Light and dark are edited on their own, so switching themes puts one
      // set of edits away and brings the other back. The presets have only one.
      const edits = { light: epicenterArgs('light'), dark: epicenterArgs('dark') }

      const loadMode = (next, previous) => {
        if (args.preset !== EPICENTER) return
        if (previous) {
          edits[previous] = Object.fromEntries(
            Object.keys(edits[previous]).map(key => [key, args[key]])
          )
        }
        updateArgs(edits[next])
      }

      watch(mode, loadMode)
      // The story starts on the light colors.
      if (mode.value === 'dark') loadMode('dark')

      const { copy, copied } = useClipboard({ legacy: true })
      const copyStyles = () =>
        copy(palette.value.map((color, i) => `--chart-sequence-${pad(i)}: ${color};`).join('\n'))

      return {
        args,
        copied,
        copyStyles,
        count,
        formatCount: value => `${value} colors`,
        inOrder,
        onCount: value => updateArgs({ count: value }),
        paletteSize,
        set,
        views,
        wedge
      }
    },
    template: `
      <div style="display: flex; width: 100%; flex-direction: column; gap: 20px;">
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 16px 32px;">
          <ep-slider
            :model-value="count"
            label="A chart with"
            :min="2"
            :max="paletteSize"
            :format-value="formatCount"
            show-value
            @update:model-value="onCount"
          />
          <div>
            Closest pair <strong>{{ set.closest.toFixed(1) }}</strong>
            <span style="color: var(--text-color--subtle);">
              · {{ inOrder.toFixed(1) }} if taken in order · {{ args.preset }}
            </span>
          </div>
          <ep-button style="margin-left: auto;" @click="copyStyles">
            {{ copied ? 'Copied' : 'Copy styles' }}
          </ep-button>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(450px, 100%), 1fr)); gap: 40px;">
          <div
            v-for="view in views"
            :key="view.key"
            style="display: flex; flex-direction: column; gap: 16px; padding: 20px; background: var(--interface-surface); border-radius: 8px;"
          >
            <div style="display: flex; align-items: baseline; justify-content: space-between; gap: 16px;">
              <h3 style="margin: 0; font-size: 16px; font-weight: 600;">{{ view.label }}</h3>
              <span style="color: var(--text-color--subtle); white-space: nowrap;">
                {{ view.pair }}: <strong>{{ view.score }}</strong>
              </span>
            </div>

            <div style="display: flex; gap: 20px; align-items: center;">
              <svg viewBox="0 0 174 174" style="min-width: 0; flex: 2;" aria-hidden="true">
                <path
                  v-for="({ color, name }, slot) in view.colors"
                  :key="name"
                  :d="wedge(slot)"
                  :style="{ fill: color }"
                />
              </svg>

              <div style="display: flex; flex-direction: column; gap: 8px; flex: 1; min-width: 0;">
                <ep-status-indicator
                  v-for="{ color, name } in view.colors"
                  :key="name"
                  :style="{
                    '--ep-status-indicator-dot-bg-color': color,
                    '--ep-status-indicator-dot-border-color': color
                  }"
                >
                  Chart Sequence {{ name }}
                </ep-status-indicator>
              </div>
            </div>
          </div>
        </div>
      </div>
    `
  }
}

ChartPalette.args = {
  preset: EPICENTER,
  count: 7,
  globalHue: 0,
  globalSaturation: 0,
  globalLightness: 0,
  ...epicenterArgs('light')
}
