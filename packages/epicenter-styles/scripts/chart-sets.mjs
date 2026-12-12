import blinder from 'color-blind'

/**
 * Which colors a chart should take, for every number of colors it might need.
 *
 * The palette is fixed, but taking its first six for a six-color chart can
 * leave two that look the same to someone color blind. So every possible set
 * is scored by its closest pair, the two colors easiest to confuse, under
 * normal vision and the three kinds of color blindness at once. The set whose
 * closest pair is furthest apart wins.
 *
 * Light and dark are scored on their own: some tokens differ between them, and
 * a color that stands out on white can vanish on a dark surface.
 *
 * The build runs this over the palette. The Chart Palette story runs the same
 * functions on whatever its controls are set to.
 */

// Any kind of vision the chart might be read with.
const VISIONS = [
  hex => hex,
  blinder.deuteranopia,
  blinder.protanopia,
  blinder.tritanopia
]

// The surface a chart sits on at its hardest: the lightest in light, and the
// lightest in dark. Colors below this contrast fade into it, and sit out
// unless a chart needs so many that every color is in play.
export const SURFACES = { light: '#ffffff', dark: '#383838' }
const MIN_CONTRAST = 2

export const hslToHex = hsl => {
  const [h, s, l] = hsl.match(/[\d.]+/g).map(Number)
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100)
  const channel = n => {
    const k = (n + h / 30) % 12
    const value = l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))
    return Math.round(255 * value).toString(16).padStart(2, '0')
  }
  return `#${channel(0)}${channel(8)}${channel(4)}`
}

const toLinearRgb = hex =>
  [1, 3, 5].map(i => {
    const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })

const luminance = hex => {
  const [r, g, b] = toLinearRgb(hex)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const toLab = hex => {
  const [r, g, b] = toLinearRgb(hex)
  const f = t => (t > 216 / 24389 ? Math.cbrt(t) : ((24389 / 27) * t + 16) / 116)
  const x = f((0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047)
  const y = f(0.2126729 * r + 0.7151522 * g + 0.072175 * b)
  const z = f((0.0193339 * r + 0.119192 * g + 0.9503041 * b) / 1.08883)
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)]
}

/** CIEDE2000: how different two colors look. About 2 is barely visible. */
export const colorDifference = (hexA, hexB) => {
  const rad = Math.PI / 180
  const [L1, a1, b1] = toLab(hexA)
  const [L2, a2, b2] = toLab(hexB)
  const c7 = ((Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2) ** 7
  const g = 0.5 * (1 - Math.sqrt(c7 / (c7 + 25 ** 7)))
  const A1 = a1 * (1 + g)
  const A2 = a2 * (1 + g)
  const C1 = Math.hypot(A1, b1)
  const C2 = Math.hypot(A2, b2)
  const hue = (b, a) => (Math.atan2(b, a) / rad + 360) % 360
  const h1 = hue(b1, A1)
  const h2 = hue(b2, A2)
  const gray = C1 * C2 === 0

  let dh = gray ? 0 : h2 - h1
  if (dh > 180) dh -= 360
  else if (dh < -180) dh += 360

  let hm = h1 + h2
  if (!gray) {
    if (Math.abs(h1 - h2) <= 180) hm /= 2
    else hm = hm < 360 ? (hm + 360) / 2 : (hm - 360) / 2
  }

  const Lm = (L1 + L2) / 2
  const Cm = (C1 + C2) / 2
  const t =
    1 -
    0.17 * Math.cos((hm - 30) * rad) +
    0.24 * Math.cos(2 * hm * rad) +
    0.32 * Math.cos((3 * hm + 6) * rad) -
    0.2 * Math.cos((4 * hm - 63) * rad)
  const rt =
    -Math.sin(60 * Math.exp(-(((hm - 275) / 25) ** 2)) * rad) *
    2 *
    Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7))
  const dl = (L2 - L1) / (1 + (0.015 * (Lm - 50) ** 2) / Math.sqrt(20 + (Lm - 50) ** 2))
  const dc = (C2 - C1) / (1 + 0.045 * Cm)
  const dH = (2 * Math.sqrt(C1 * C2) * Math.sin((dh / 2) * rad)) / (1 + 0.015 * Cm * t)

  return Math.sqrt(dl ** 2 + dc ** 2 + dH ** 2 + rt * dc * dH)
}

// Every pair in a set, closest first.
const pairs = (set, distance) =>
  set
    .flatMap((a, i) => set.slice(i + 1).map(b => distance[a][b]))
    .sort((x, y) => x - y)

// Compares two sets by closest pair, then the next closest, and so on.
const compare = (a, b) => {
  const i = a.findIndex((value, index) => Math.abs(value - b[index]) > 1e-9)
  return i === -1 ? 0 : a[i] - b[i]
}

/**
 * The order around a pie that keeps look-alikes apart: of every circle through
 * the set, the one whose closest neighbors are furthest apart. It starts at
 * the set's first color in the palette.
 */
const arrange = (set, distance) => {
  const n = set.length
  if (n < 4) return set
  const full = (1 << n) - 1
  const best = Array.from({ length: 1 << n }, () => new Float64Array(n).fill(-1))
  const from = Array.from({ length: 1 << n }, () => new Int8Array(n).fill(-1))
  best[1][0] = Infinity

  for (let mask = 1; mask <= full; mask += 2) {
    for (let last = 0; last < n; last++) {
      if (best[mask][last] < 0) continue
      for (let next = 1; next < n; next++) {
        if (mask & (1 << next)) continue
        const reached = mask | (1 << next)
        const closest = Math.min(best[mask][last], distance[set[last]][set[next]])
        if (closest > best[reached][next]) {
          best[reached][next] = closest
          from[reached][next] = last
        }
      }
    }
  }

  let last = 1
  let closest = -1
  for (let i = 1; i < n; i++) {
    const value = Math.min(best[full][i], distance[set[i]][set[0]])
    if (value > closest) [closest, last] = [value, i]
  }

  const order = []
  for (let mask = full; last !== -1; ) {
    order.unshift(set[last])
    const previous = from[mask][last]
    mask ^= 1 << last
    last = previous
  }
  return order
}

const bitCount = mask => {
  let count = 0
  for (let rest = mask; rest; rest &= rest - 1) count++
  return count
}

// What choosing a set needs to know about a palette, worked out once for every
// size: how far apart each pair stays in the worst case, and which colors
// stand out from the surface.
const study = (colors, surface) => {
  const seen = VISIONS.map(simulate => colors.map(color => simulate(color)))
  return {
    distance: colors.map((_, i) =>
      colors.map((__, j) => Math.min(...seen.map(view => colorDifference(view[i], view[j]))))
    ),
    visible: colors.map(color => contrast(color, surface) >= MIN_CONTRAST)
  }
}

const chooseSet = ({ distance, visible }, size) => {
  // One color has nothing to be told apart from, so it keeps the first.
  if (size === 1) return { colors: [0], closest: null }

  const places = visible.map((_, i) => i)
  const standOut = places.filter(i => visible[i])
  const candidates = standOut.length >= size ? standOut : places

  let winner
  for (let mask = 1; mask < 1 << candidates.length; mask++) {
    if (bitCount(mask) !== size) continue
    const set = candidates.filter((_, i) => mask & (1 << i))
    const scores = pairs(set, distance)
    if (!winner || compare(scores, winner.scores) > 0) winner = { set, scores }
  }

  return {
    colors: arrange(winner.set, distance),
    closest: Math.round(winner.scores[0] * 10) / 10
  }
}

/** The best `size` of these hex colors, for a chart on `surface`. */
export const bestSet = (colors, size, surface) => chooseSet(study(colors, surface), size)

/**
 * The two of these hex colors easiest to confuse as they stand, and how far
 * apart they are: `{ pair: [2, 5], difference: 12.9 }`.
 */
export const closestPair = colors => {
  let closest = { pair: [], difference: Infinity }
  colors.forEach((a, i) =>
    colors.slice(i + 1).forEach((b, offset) => {
      const difference = colorDifference(a, b)
      if (difference < closest.difference) closest = { pair: [i, i + 1 + offset], difference }
    })
  )
  return closest
}

const setsFor = (colors, surface) => {
  const palette = study(colors, surface)
  return Object.fromEntries(
    colors.map((_, i) => [i + 1, chooseSet(palette, i + 1)])
  )
}

/**
 * `{ light: { 6: { colors: [0, 12, …], closest: 12.9 }, … }, dark: … }`, where
 * `colors` are palette indexes in drawing order and `closest` is the CIEDE2000
 * difference of the two easiest to confuse.
 */
export const chartSets = sequence => {
  const colors = mode =>
    Object.values(sequence).map(value =>
      hslToHex(value[mode] ?? value.light ?? value.dark)
    )
  return {
    light: setsFor(colors('light'), SURFACES.light),
    dark: setsFor(colors('dark'), SURFACES.dark)
  }
}
