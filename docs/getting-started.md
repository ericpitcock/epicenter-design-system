# Getting Started

## Install via NPM

```shell
npm install @ericpitcock/epicenter-components-vue
npm install @ericpitcock/epicenter-styles
```

## Stylesheets

`@ericpitcock/epicenter-styles` is the only stylesheet the design system asks you to
import. The component packages ship **no CSS of their own** — Vue SFCs carry no `<style>`
block on purpose, so that consumers can override any rule without `:deep()`.

```js
import '@ericpitcock/epicenter-styles'
```

Some components wrap a third-party library, and those libraries each have their own
stylesheet. The rule is not uniform, so here it is in full:

| Component | Library | What you import |
|---|---|---|
| `EpMap` | `mapbox-gl` | **`import 'mapbox-gl/dist/mapbox-gl.css'`** — required |
| `EpDatePicker` | `flatpickr` | **Nothing.** Do not import flatpickr's CSS |
| `EpChart`, `EpDonutChart` | `highcharts` | Nothing — but [register its modules](./components/EpChart#setup) |
| `EpCodeView` | `shiki` | Nothing — Shiki emits inline styles |

### Why `EpMap` is your job now

The component used to import mapbox's stylesheet itself. It cannot any more. These four
libraries are **optional peer dependencies**, and a bundler resolving this package can
handle the bare specifier of one you have not installed — Vite substitutes a stub that
throws only if the code actually runs — but it cannot resolve a **subpath** of one.
`mapbox-gl/dist/mapbox-gl.css` becomes a `__vite-optional-peer-dep:` specifier that
Vite's own import-analysis then refuses, whether the import is static or dynamic. Because
the component sits in the package barrel's graph, that single import broke the dev server
of every app using the design system, including apps with no map anywhere.

Without it the map does not lay out — the canvas collapses and the controls are unstyled.

### Why `EpDatePicker` is not

`epicenter-styles` ships a complete tokenized replacement for flatpickr's stylesheet, so
flatpickr's own CSS is redundant. Worse, it arrives unlayered and therefore outranks
every cascade layer: adding it reverts the calendar to flatpickr's default light theme.
A white calendar on a dark page means something in your app is importing it.

### Optional peers and install size

`highcharts`, `mapbox-gl`, `shiki` and `flatpickr` are optional peers, so install
only the ones you use. Note that GitHub Packages drops `peerDependenciesMeta` from its
registry metadata, and npm reads peers from that metadata rather than from the package
itself — so npm installs all four regardless of the `optional` flag. Marking them
optional is still the correct contract; it just does not shrink an `npm install` against
this registry today.

## Theming

The stylesheet works as-is. To rebrand it, copy the starter theme, edit it, and load it
**after** the package stylesheet:

```shell
cp node_modules/@ericpitcock/epicenter-styles/dist/theme.css src/theme.css
```

```js
import '@ericpitcock/epicenter-styles'
import './theme.css'
```

The starter lists every seed with its default and a note on what it drives. It is
unlayered, so each line in it beats the package defaults with no `!important` — delete
what you do not change. The smallest useful theme is one line:

```css
:root { --primary-color: oklch(0.55 0.22 145); }
```

Every `--primary-color--100 … --1000` step, the focus ring, selection and checked
controls derive from that one value at runtime. Any color space works. `--neutral-color`
tints every surface, border and text color; the four `--status-*-color` seeds drive
banners, badges and form errors; `--font-family` and `--border-radius--*` do what they
say. Light and dark are not separate themes — one set of seeds covers both. The full
guide, with recipes, ships in the package as
[THEMING.md](https://github.com/ericpitcock/epicenter-design-system/blob/main/packages/epicenter-styles/THEMING.md).

## The page and its surfaces

Add `ep-level-0` to any area that is the page itself, such as `<main>`, and `ep-level-1` to
your own panels inside it. Controls then stand out from whatever they are on. Cards, menus,
and dialogs don't need a class.

```html
<main class="ep-level-0">
  <section class="ep-level-1">…</section>
</main>
```

## Your app's global styles

Put your global stylesheet in a cascade layer of its own, and load it after the package
stylesheet:

```css
/* src/app.css */
@layer app {
  body {
    background: var(--interface-bg);
    color: var(--text-color);
  }

  .ep-badge { --ep-badge-font-size: 0.9rem; }
}
```

```js
import '@ericpitcock/epicenter-styles'
import './theme.css'
import './app.css'
```

You don't need the layer to override the design system: everything it styles is in an
`epicenter.*` layer, so unlayered CSS already wins. The layer keeps your global rules
below your own components. From weakest to strongest:

1. `epicenter.*` — the design system
2. `app` — element defaults, app-wide `.ep-*` tweaks and helper classes
3. Unlayered — your theme seeds and your components' `<style>` blocks

A global `h1` or `.ep-button` rule then never beats a component's own styles, whatever
its specificity or load order.

- **Import order matters.** Layers rank in the order they first appear, so if `app.css`
  loads first, the design system beats it.
- **Third-party CSS is usually unlayered**, so it beats `app`. Keep overrides for it,
  such as mapbox's, outside the layer. The same goes for
  `@ericpitcock/epicenter-icons-vue/base.scss`.
- **Avoid `!important` in the layer.** It reverses layer order, so an `!important` in
  `app` beats one in a component.

## Import _all_ components globally

```js
// main.js
import { createApp } from 'vue'
import App from './App.vue'
import Epicenter from '@ericpitcock/epicenter-components-vue'

import '@ericpitcock/epicenter-styles'
// optionally import app variables and overrides
import './assets/app.scss'

const app = createApp(App)

app.use(Epicenter)
app.mount('#app')
```
This will make all components available globally — no need to import indivdually, but you can if you want to:

## Import _some_ components globally

```js
// main.js
import { createApp } from 'vue'
import App from './App.vue'
import {
  EpButton,
  EpContainer,
  EpDivider,
  EpMap,
  EpSelect,
  EpThreatCaseMap,
  EpThemeToggle,
  EpToggle,
  EpUpsetPlot,
} from '@ericpitcock/epicenter-components-vue'

const components = {
  EpButton,
  EpContainer,
  EpDivider,
  EpMap,
  EpSelect,
  EpThreatCaseMap,
  EpThemeToggle,
  EpToggle,
  EpUpsetPlot,
}

Object.entries(components).forEach(([name, component]) => {
  app.component(name, component)
})

import '@ericpitcock/epicenter-styles'
// optionally import app variables and overrides
import './assets/app.scss'

const app = createApp(App)

app.mount('#app')
```

## Import components individually

```vue
<!-- App.vue -->
<template>
  ...
  <ep-button v-bind="buttonProps" />
  ...
</template>

<script setup>
  import { EpButton } from '@ericpitcock/epicenter-components-vue'

  const buttonProps = {
    label: 'Click me'
    size: 'large'
    iconLeft: { name: 'circle' }
  }
</script>
```
