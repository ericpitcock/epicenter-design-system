# @ericpitcock/epicenter-icons-vue

Vue 3 icon components for Epicenter Design System. Over 6,000 stroke-based SVG icons, generated from Hugeicons Pro.

## Installation

This package ships the generator, `base.scss` and types, but **no icon
artwork**. The icons are Hugeicons Pro Stroke Standard, which is licensed per
seat and may not be redistributed, so you install the artwork yourself under
your own license and generate the components from it.

1. Add your Hugeicons Pro license key to your npm user config:

   ```bash
   npm config set @hugeicons-pro:registry=https://npm.hugeicons.com/
   npm config set //npm.hugeicons.com/:_authToken=<license key>
   ```

2. Install both packages:

   ```bash
   npm install @ericpitcock/epicenter-icons-vue @hugeicons-pro/core-stroke-standard
   ```

3. Generate the components from your project's `postinstall`, so every fresh
   install regenerates them:

   ```json
   {
     "scripts": {
       "postinstall": "epicenter-icons-vue"
     }
   }
   ```

   Then run `npm run postinstall` once. The components are written into
   `node_modules/@ericpitcock/epicenter-icons-vue/icons/`, and the package's
   exports map resolves imports there as usual.

Icon names are Hugeicons' names without the `Icon` suffix (`ArrowRight01Icon`
becomes `ArrowRight01`). A few older names, such as `Num3dMove`, are kept as
aliases of the current icon.

## Usage

Import icons individually for optimal tree-shaking:

```vue
<script setup>
import Heart from '@ericpitcock/epicenter-icons-vue/Heart'
import Coffee02 from '@ericpitcock/epicenter-icons-vue/Coffee02'
import ArrowRight01 from '@ericpitcock/epicenter-icons-vue/ArrowRight01'
</script>

<template>
  <Heart />
  <Coffee02 />
  <ArrowRight01 />
</template>
```

> **Note:** Barrel imports (importing from the package root) are not provided. Direct imports ensure fast build times and optimal tree-shaking with large icon sets.

## Styling

### Base Styles

Import the base stylesheet for consistent default styling:

```js
import '@ericpitcock/epicenter-icons-vue/base.scss'
```

### CSS Custom Properties

All icons support customization via CSS custom properties:

```css
.my-icon {
  --ep-icon-width: 2rem;
  --ep-icon-height: 2rem;
  --ep-icon-text-color: #3b82f6;
  --ep-icon-stroke-width: 2;
}
```

| Property | Default | Description |
|---|---|---|
| `--ep-icon-size` | `1.5em` | Base size (width and height) |
| `--ep-icon-width` | `var(--ep-icon-size)` | Icon width |
| `--ep-icon-height` | `var(--ep-icon-size)` | Icon height |
| `--ep-icon-text-color` | `currentColor` | Stroke color |
| `--ep-icon-stroke-width` | `1.5` | Stroke thickness |

### Props

You can also pass styles as props:

```vue
<template>
  <Heart
    :style="{
      '--ep-icon-width': '32px',
      '--ep-icon-text-color': '#ef4444'
    }"
  />
</template>
```

## TypeScript

Full TypeScript support is included. All icons are typed as `FunctionalComponent<SVGAttributes>`.

```vue
<script setup lang="ts">
import Heart from '@ericpitcock/epicenter-icons-vue/Heart'
</script>
```

## License

The code in this package (the generator, `base.scss` and types) is MIT.
The icon artwork is not part of it: it comes from your own installation of
`@hugeicons-pro/core-stroke-standard` and is covered by your
[Hugeicons Pro license](https://hugeicons.com/license-agreement).
