# Theming

Everything themed in the design system derives from a small set of **seed** custom
properties. You set the seeds in a plain CSS file; the stylesheet derives every ramp,
surface, border and status color from them at runtime with CSS relative color syntax.
There is no SCSS to compile, no build step, and no JavaScript.

## Quick start

1. Copy the starter theme into your app:

   ```bash
   cp node_modules/@ericpitcock/epicenter-styles/dist/theme.css src/theme.css
   ```

2. Load it **after** the package stylesheet:

   ```js
   import '@ericpitcock/epicenter-styles'
   import './theme.css'
   ```

3. Edit the values. Delete every line you do not change — the starter lists the shipped
   defaults, so an untouched line is noise.

The smallest useful theme is one line:

```css
:root {
  --primary-color: oklch(0.55 0.22 145);
}
```

That recolors the whole primary ramp, the focus ring, text selection, checked
checkboxes and radios, selected table rows, menu hover, tabs and the primary button —
in both light and dark mode.

## Why it works without `!important`

The package stylesheet ships inside cascade layers (`epicenter.reset`, `.tokens`,
`.base`, `.components`, `.utilities`). CSS written **outside** a layer beats layered CSS
regardless of specificity. Your `theme.css` is unlayered, so a plain `:root { … }` block
in it wins over every default the package declares.

If you deliberately put your own CSS in layers, declare your theme layer after
`epicenter.utilities`, or leave `theme.css` unlayered.

## The seeds

| Seed | Default | What it drives |
|---|---|---|
| `--primary-color` | `oklch(0.6 0.2 257)` | `--primary-color--100` … `--1000`, focus outline, selection, checked controls, selected states, the primary button |
| `--primary-color--contrast` | `hsl(0 0% 100%)` | Text and icons on a primary fill. Set it dark for a light brand color |
| `--accent-hue-shift` | `15` | Degrees `--accent-color` is rotated from `--primary-color` |
| `--accent-color` | derived from the two above | The selected button state and two-tone gradients; `--accent-color--600`, `--700` |
| `--neutral-color` | `oklch(0.5 0 0)` | Every `--interface-*` surface, `--border-color*`, `--text-color*`, `--overlay-color`. Only its **chroma and hue** are used |
| `--status-danger-color` | `hsl(0 84% 60%)` | `--status-danger-bg-color`, `-border-color`, `-text-color`, `--text-color--danger` |
| `--status-warning-color` | `hsl(38 92% 50%)` | The warning trio and `--text-color--warning` |
| `--status-success-color` | `hsl(142 76% 36%)` | The success trio and `--text-color--success` |
| `--status-info-color` | `hsl(199 89% 48%)` | The info trio |
| `--link-color` | `light-dark(sky-700, sky-300)` | `--text-color--link` and the `.text--link` utility |
| `--font-family` | `sans-serif` | The document font and chart text |
| `--font-family--mono` | Fira Code, Menlo, … | `EpCodeView` and anything monospace |
| `--border-radius--small` / `--default` / `--large` / `--full` | `0.2rem` / `0.3rem` / `0.6rem` / `999rem` | Every component corner |
| `--chart-sequence-00` … `-13` | fourteen `light-dark()` pairs | The chart palette. See [Your own chart palette](#your-own-chart-palette) |

`dist/theme.css` carries the same list with a comment on each group.

### Color formats

Write a color seed in any format — hex, `hsl()`, `oklch()`, a named color. The
derivations use `oklch(from var(--seed) …)`, which converts the origin first:

```css
:root {
  --primary-color: #7c3aed;
  --status-danger-color: crimson;
}
```

OKLCH is the most predictable for a brand color, because the derived steps move
lightness in that space: `oklch(<lightness 0–1> <chroma 0–0.4> <hue 0–360>)`.

### Light and dark

Light and dark are **not** separate themes. Every derived token is a `light-dark()`
pair, so a single set of seeds covers both modes. Mode is still chosen the same way as
before: `color-scheme` follows the OS by default, and the `light-theme` / `dark-theme`
classes on `<html>` pin it (`useTheme()` in the Vue and React packages manages this).

A seed may itself be a `light-dark()` pair when you want different origins per mode:

```css
:root {
  --link-color: light-dark(#0369a1, #7dd3fc);
}
```

## Recipes

### Rebrand

```css
:root {
  --primary-color: oklch(0.62 0.19 25);
  --accent-hue-shift: -20;
}
```

### A light brand color

Bright yellows and cyans need dark text on top:

```css
:root {
  --primary-color: oklch(0.85 0.17 95);
  --primary-color--contrast: oklch(0.25 0.03 95);
}
```

### Tint the whole interface

Add chroma to the neutral seed. Lightness is ignored — the surface ladder is fixed —
so only the second and third numbers matter:

```css
:root {
  --neutral-color: oklch(0.5 0.015 60);   /* warm */
}
```

| Chroma | Result |
|---|---|
| `0` | Pure grays (default) |
| `0.005` – `0.02` | A subtle warmth or coolness |
| `0.02` – `0.04` | Clearly tinted |
| above `0.05` | The interface reads as colored |

### Your own status palette

```css
:root {
  --status-danger-color: #d92d20;
  --status-warning-color: #dc6803;
  --status-success-color: #079455;
  --status-info-color: #1570ef;
}
```

Banners, badges, form errors and `--text-color--danger/warning/success` follow.
Solid `success` / `danger` / `warning` **button** variants keep their own palette; set
`--ep-button-bg-color` on `.ep-button-var--success` and friends to change those.

### Tints: style variants from one color

Two classes give a button, badge, banner, notification, toast, or card a full set of
colors derived from one. `ep-tint--*` picks the style, `ep-tone--*` the color:

```html
<ep-button class="ep-tint--soft ep-tone--success">Approve</ep-button>
<ep-badge class="ep-tint--solid ep-tone--danger" label="Overdue" />
<ep-banner class="ep-tint--subtle" style="--ep-tone-color: hotpink">…</ep-banner>
```

| Style | Result |
|---|---|
| `ep-tint--soft` | Tinted background, full-strength border |
| `ep-tint--subtle` | Tinted background, no border |
| `ep-tint--solid` | Full-strength background |
| `ep-tint--outline` | No background, colored border. A button fills on hover |

The tones are `neutral`, `info`, `success`, `warning`, and `danger`, and they follow your
seeds. With no tone class the color is `--primary-color`. For any other color, set
`--ep-tone-color` on the component's own element.

Text color comes from `contrast-color()` mixed with the tone, so it adapts to light, dark,
and whatever color you pick. A few things to know:

- With the default seeds, every style and tone clears 4.5:1 in both modes. Check your own
  colors. A mid-dark color under `ep-tint--solid` is the one to watch, because neither black
  nor white has much room there.
- `ep-tint--solid` picks the text color with the higher contrast ratio, which for many
  mid-tones is black. If your brand calls for white on `--primary-color`, use
  `ep-button-var--primary`.
- Use a tint instead of an `ep-button-var--*` class, not with one.
- Browsers without `contrast-color()` get the same answer from relative color syntax.

### Your own chart palette

A chart doesn't take the palette in order. It counts the colors it needs, and
the stylesheet gives it the set of that size that is easiest to tell apart, for
readers with and without color blindness. The sets are worked out when the
package is built, from the default `--chart-sequence-NN` colors, and published in
`@ericpitcock/epicenter-styles/chart-sets.json`.

Replace those colors and the sets still pick by position, so they are no longer
the best ones. To choose for yourself, set the slots directly, on the chart or
anything around it:

```css
.my-charts {
  --highcharts-color-0: var(--primary-color);
  --highcharts-color-1: var(--primary-color--300);
}
```

A chart that colors by how much rather than by which, such as a heatmap, shades
one hue from `--chart-scale--min` to `--chart-scale--max`. Both derive from
`--primary-color`. Set them on `:root`, as `light-dark()` pairs whose low end is
close to the surface.

The outline that separates neighboring bars, slices, and points is the color of
the surface. On any other background, set `--ep-chart-point-border-color` on the
chart to match. The tooltip, axes, and labels have `--ep-chart-*` properties too.

### Fonts

The package ships no font files. Load your own `@font-face` rules and point the seeds
at them:

```css
:root {
  --font-family: 'InterVariable', sans-serif;
  --font-family--mono: 'Fira Code', monospace;
}
```

### Override one derived token

Any derived token is still an ordinary custom property. If a seed gets you close but
one value needs a nudge, set that token directly in `theme.css` — it wins for the same
cascade-layer reason:

```css
:root {
  --interface-overlay: light-dark(#ffffff, #1a1a1a);
  --primary-color--300: oklch(0.8 0.12 257);
}
```

### Scope a theme to part of a page

Custom properties inherit, so setting a seed on any element rethemes its subtree:

```css
.marketing-panel {
  --primary-color: oklch(0.7 0.16 330);
}
```

## Automatic layering

An optional second stylesheet makes controls, borders, and nested containers color
themselves from whatever they sit on. Load it after the package:

```js
import '@ericpitcock/epicenter-styles'
import '@ericpitcock/epicenter-styles/layers.css'
import './theme.css'
```

Each layer is lighter than the one it is on, in both modes:

| Layer | Light | Control on it | Dark | Control on it |
|---|---|---|---|---|
| Page | 0.923 | 0.953 | 0.259 | 0.299 |
| Card, banner, table header, `ep-layer` | 0.947 | 0.977 | 0.290 | 0.330 |
| Menu, dropdown, dialog, toast, tooltip | 0.970 | 1 (white) | 0.321 | 0.361 |

The numbers are OKLCH lightness; hue and chroma come from the container, so
`--neutral-color` still tints everything.

- **White is for controls.** No layer goes past 0.970, so inputs and buttons always have
  room above it. Containers nested deeper stay there and are told apart by their border.
- **Muted fills go the other way.** Neutral badges and table stripes are a little darker
  than their container. A hovered table row and the current row in a command palette are
  tinted with `--primary-color` instead.
- **Floating panels don’t depend on where they open.** They are always the top layer.
- A default or secondary button answers the pointer with its border, not its fill.

### Your own containers

Epicenter components take part by themselves. CSS can’t read the background of an
ancestor, so your own containers need a class:

```html
<section class="ep-layer">…</section>
<section class="ep-layer" style="--layer-bg: oklch(0.87 0.06 270)">…</section>
```

`ep-layer` paints the background and tells everything inside what it is. Without
`--layer-bg` it is one step above its parent. `--layer-bg` takes any opaque color,
tokens such as `var(--interface-surface)` included. A color lighter than the limit is
painted at the limit.

A container that only sets `background: var(--interface-surface)` still looks right, but
its contents keep the colors of the layer around it.

| Property | What it does |
|---|---|
| `--layer-bg` | The color of one `ep-layer`. Not inherited |
| `--layer-page-bg` | The page. Set it on `:root` if your page isn’t `--interface-bg` |
| `--layer-floating-bg` | Every floating panel |
| `--layer-muted-bg` | A muted fill for the current layer |

### Limits

- Text color doesn’t change with the layer. A dark `--layer-bg` in light mode needs its
  own `--text-color`.
- On an Epicenter component, a background you set yourself, such as
  `--ep-card-bg-color`, is used as is. It isn’t held to the limit, and it has to be an
  opaque color for the contents to follow it.
- `color-scheme` on part of a page doesn’t switch the layers inside it. Switch modes on
  `<html>`.
- `ep-layer` doesn’t work on `<body>` in Safari. Use `--layer-page-bg` for the page.
- It needs style queries: Chrome 111, Safari 18, or Firefox 151. In older browsers every
  raised container gets the colors of the first step above the page.

## Storybook

The **Brand** toolbar dropdown applies preset seed sets to every story, and
**Style → Theme Playground** has sliders for each seed, a swatch strip of the derived
ramp read back from the stylesheet, and a *Copy theme.css* button that gives you a
theme file holding only the seeds you changed.

The **Layering** toolbar item applies `layers.css` to every story, and
**Style → Layering** shows each layer with the lightness the browser painted.

## Safety net

Color seeds are registered with `@property`. If a value fails to parse — a typo like
`#gg0000` — the seed falls back to its default instead of invalidating every token
derived from it. The registrations sit outside the cascade layers, at the top of the
stylesheet.

## What is deliberately not a seed

`--space--*`, `--control-height--*`, `--font-size--*`, `--z-index--*`, `--shadow--*`
and `--duration--*` are density and motion scales, not brand. They are ordinary global
tokens and can be overridden the same way (an unlayered `:root` block), but they are not
in `theme.css`.

## Migrating from the SCSS mixin

If you called `generate-color-variants()`, delete the `@use` and the `@include` and set
the seed with the same three numbers:

```scss
// before
@use '@ericpitcock/epicenter-styles/mixins/_generate-color-variants.scss' as *;
:root { @include generate-color-variants(0.6, 0.2, 320deg); }

// after
:root { --primary-color: oklch(0.6 0.2 320); }
```

Then run the codemod to rename the ramp references:

```bash
node node_modules/@ericpitcock/epicenter-styles/scripts/codemod-v2.mjs src/
```

`--primary-color-base` becomes `--primary-color`, `--primary-color-600` becomes
`--primary-color--600`, and `--primary-color-up-15-*` becomes `--accent-color*`. The
other hue-shifted families are gone; the codemod lists any it finds. See
[MIGRATION-v2.md](MIGRATION-v2.md) for the full table.

## Reference

- [NAMING.md](NAMING.md) — the custom-property contract, including the seed layer
- `dist/custom-properties.json` — every global token; seeds carry `"seed": true`
- `tokens/theme.yaml` — the source the starter and the defaults are generated from
