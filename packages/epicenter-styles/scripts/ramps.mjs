/**
 * Builds the color ramps in OKLCH and writes them to tokens/color/color.yaml.
 *
 *   npm run build:ramps    then    npm run build
 *
 * HSL's lightness is arithmetic on RGB, not how light a color looks: at the
 * same number, yellow glares and blue sinks. Here each ramp is one curve
 * through how light its steps look, so every step down reads like the one
 * before it, and the contrast each step promises is solved for.
 *
 * Gray is not built here. With no hue for HSL to misjudge, its steps are
 * already even, and every surface, border and text color rests on them
 * (grayscale.yaml).
 */
import fs from 'fs'
import { join, resolve } from 'path'
import { fileURLToPath } from 'url'

const __dirname = resolve(fileURLToPath(import.meta.url), '..')
const output = join(__dirname, '../tokens/color/color.yaml')

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000]

/**
 * Each family:
 *   hue   at the lightest step, the 500, and the darkest. Warm hues turn toward
 *         red as they darken, as they do in life; a yellow that doesn't goes
 *         olive.
 *   late  above 1, the light steps hold their hue longer before turning toward
 *         the 500. Amber needs it: turn early and its tints go peach, into
 *         orange's.
 *   lift  how far the middle steps rise from the shared ladder toward the
 *         lightness where this hue is most itself: up for yellow, down for
 *         indigo.
 *   peak  the most chroma it reaches, where a screen would let it shout.
 */
const FAMILIES = {
  red: { hue: [20, 27, 27], lift: -0.03, peak: 0.222 },
  orange: { hue: [62, 48, 40], lift: 0.026, peak: 0.2 },
  amber: { hue: [95, 70, 52], late: 1.8, lift: 0.075 },
  yellow: { hue: [102, 92, 66], lift: 0.105 },
  lime: { hue: [122, 127, 131], lift: 0.085 },
  green: { hue: [150, 148, 150], lift: 0.045, peak: 0.2 },
  emerald: { hue: [164, 164, 167], lift: 0.035, peak: 0.16 },
  teal: { hue: [183, 184, 190], lift: 0.038, peak: 0.135 },
  cyan: { hue: [207, 213, 225], lift: 0.045, peak: 0.14 },
  sky: { hue: [232, 237, 244], lift: 0.012, peak: 0.165 },
  blue: { hue: [252, 259, 264], lift: -0.03, peak: 0.21 },
  indigo: { hue: [275, 278, 280], lift: -0.055, peak: 0.235 },
  violet: { hue: [293, 294, 294], lift: -0.045, peak: 0.245 },
  purple: { hue: [308, 309, 307], lift: -0.025, peak: 0.25 },
  fuchsia: { hue: [323, 326, 328] },
  pink: { hue: [346, 351, 358], lift: -0.018, peak: 0.23 },
  rose: { hue: [8, 12, 14], lift: -0.03, peak: 0.222 }
}

// ---------------------------------------------------------------------------
// The shape every ramp shares, step by step
// ---------------------------------------------------------------------------

// The lightness to aim for, before a family's lift.
const LADDER = [0.976, 0.948, 0.903, 0.845, 0.77, 0.688, 0.603, 0.519, 0.438, 0.358, 0.28]
// How much of the lift each step takes.
const LIFT_SHARE = [0.06, 0.2, 0.42, 0.72, 0.95, 1, 0.72, 0.36, 0.12, 0.03, 0]
// How firmly each step holds to its target. Light steps are held: they are
// backgrounds and tints. Dark ones give way to evenness. The ends are fixed.
const HOLD = [0, 2.2, 2, 1.7, 1.5, 1.2, 0.4, 0.3, 0.2, 0.2, 0]
// The most chroma at each step, for a hue that peaks at FULL_PEAK.
const CHROMA_CAP = [0.0345, 0.069, 0.1265, 0.165, 0.21, 0.25, 0.255, 0.235, 0.195, 0.155, 0.11]
const FULL_PEAK = 0.255
// How close to the edge of what a screen can show each step may go.
const REACH = [0.94, 0.94, 0.93, 0.93, 0.95, 0.98, 0.98, 0.96, 0.91, 0.85, 0.76]
// A wide-gamut screen gets up to this much more.
const P3_BOOST = 1.15

// White text on these steps clears WCAG in every family: 3:1 for large text and
// controls, 4.5:1 for body copy, 7:1 for the strictest level.
const CONTRAST_FLOOR = { 600: 3, 700: 4.5, 800: 7, 900: 9 }

// ---------------------------------------------------------------------------
// OKLCH: [lightness 0–1, chroma, hue in degrees]
// ---------------------------------------------------------------------------

const toLinearSrgb = ([l, c, h]) => {
  const a = c * Math.cos((h * Math.PI) / 180)
  const b = c * Math.sin((h * Math.PI) / 180)
  const long = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const medium = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const short = (l - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * long - 3.3077115913 * medium + 0.2309699292 * short,
    -1.2684380046 * long + 2.6097574011 * medium - 0.3413193965 * short,
    -0.0041960863 * long - 0.7034186147 * medium + 1.707614701 * short
  ]
}

const toLinearP3 = ([r, g, b]) => [
  0.8224621 * r + 0.177538 * g,
  0.0331941 * r + 0.9668058 * g,
  0.0170827 * r + 0.0723974 * g + 0.9105199 * b
]

const isInside = (color, gamut) => {
  const rgb = toLinearSrgb(color)
  return (gamut === 'p3' ? toLinearP3(rgb) : rgb).every(c => c >= -1e-4 && c <= 1 + 1e-4)
}

// The most chroma a screen can show at this lightness and hue. Found here
// because browsers clip a color that is out of range, which shifts its hue,
// rather than easing its chroma back.
const maxChroma = (lightness, hue, gamut) => {
  let low = 0
  let high = 0.5
  for (let i = 0; i < 26; i++) {
    const middle = (low + high) / 2
    if (isInside([lightness, middle, hue], gamut)) low = middle
    else high = middle
  }
  return low
}

// WCAG contrast of white text on a color.
const contrastWithWhite = color => {
  const [r, g, b] = toLinearSrgb(color).map(c => Math.min(1, Math.max(0, c)))
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05)
}

// ---------------------------------------------------------------------------
// Ramps
// ---------------------------------------------------------------------------

const ease = t => t * t * (3 - 2 * t)

const hueAt = ({ hue: [light, core, dark], late = 1 }, i) =>
  i <= 5
    ? light + (core - light) * ease((i / 5) ** late)
    : core + (dark - core) * ease((i - 5) / 5)

const colorAt = (family, lightness, i, gamut) => {
  const hue = hueAt(family, i)
  const cap = (CHROMA_CAP[i] * (family.peak ?? FULL_PEAK)) / FULL_PEAK
  const chroma = Math.min(
    cap * (gamut === 'p3' ? P3_BOOST : 1),
    maxChroma(lightness, hue, gamut) * REACH[i]
  )
  return [lightness, chroma, hue]
}

// The lightest a step may be and still clear its contrast floor, on either kind
// of screen.
const ceilingAt = (family, i) => {
  const floor = CONTRAST_FLOOR[STEPS[i]]
  if (!floor) return 1
  let lightness = 0.99
  const contrast = () => Math.min(
    ...['srgb', 'p3'].map(gamut => contrastWithWhite(colorAt(family, lightness, i, gamut)))
  )
  while (contrast() < floor + 0.05) lightness -= 0.0005
  return lightness
}

// One smooth descent from the first step to the last. It stays near its targets
// and under its ceilings, and spends the rest of its freedom on evenness: gaps
// that change steadily (third differences), and not by much (second
// differences). Plain gradient descent; the problem is tiny.
const descend = (targets, ceilings) => {
  const last = targets.length - 1
  const line = targets.map((target, i) => Math.min(target, ceilings[i]))
  const STEADY = [1, -3, 3, -1]
  const EVEN = [1, -2, 1]

  for (let round = 0; round < 80_000; round++) {
    const pull = line.map((value, i) => 0.06 * HOLD[i] * (value - targets[i]))
    const spread = (pattern, weight) => {
      for (let i = 0; i <= last - pattern.length + 1; i++) {
        const bend = pattern.reduce((sum, factor, k) => sum + factor * line[i + k], 0)
        pattern.forEach((factor, k) => {
          pull[i + k] += weight * factor * bend
        })
      }
    }
    spread(STEADY, 1)
    spread(EVEN, 0.22)
    for (let i = 1; i < last; i++) {
      line[i] = Math.min(ceilings[i], line[i] - 0.03 * pull[i])
    }
  }

  return line
}

const css = ([lightness, chroma, hue]) =>
  `oklch(${lightness.toFixed(3)} ${chroma.toFixed(3)} ${hue.toFixed(1)})`

const lines = Object.entries(FAMILIES).flatMap(([name, family]) => {
  const lightness = descend(
    LADDER.map((value, i) => value + (family.lift ?? 0) * LIFT_SHARE[i]),
    STEPS.map((_, i) => ceilingAt(family, i))
  )
  return lightness.map((value, i) => {
    const srgb = colorAt(family, value, i, 'srgb')
    const p3 = colorAt(family, value, i, 'p3')
    // Only where a wide-gamut screen has more to give.
    return p3[1] > srgb[1] + 0.002
      ? `${name}-${STEPS[i]}: { srgb: ${css(srgb)}, p3: ${css(p3)} }`
      : `${name}-${STEPS[i]}: ${css(srgb)}`
  })
})

fs.writeFileSync(output, `# GENERATED by scripts/ramps.mjs — change the recipe there, then run
# \`npm run build:ramps\`. A step edited by hand breaks its ramp's evenness.
#
# \`srgb\` is what every screen gets. \`p3\` is a richer version for screens that can
# show it. White text clears 3:1 on every 600, 4.5:1 on every 700 and 7:1 on
# every 800: use 700 or darker for text, or under it.

${lines.join('\n')}
`)
console.log(`✅ ${lines.length} ramp steps written: ${output}`)
