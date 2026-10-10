# @ericpitcock/epicenter-icons-react

React icon components for Epicenter Design System. Over 6,000 stroke-based SVG icons, generated from Hugeicons Pro with full TypeScript support.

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

2. Install both packages, pinning the Pro package to an exact version (see
   [Artwork changes](#artwork-changes)):

   ```bash
   npm install @ericpitcock/epicenter-icons-react
   npm install --save-exact @hugeicons-pro/core-stroke-standard
   ```

3. Generate the components from your project's `postinstall`, so every fresh
   install regenerates them:

   ```json
   {
     "scripts": {
       "postinstall": "epicenter-icons-react"
     }
   }
   ```

   Then run `npm run postinstall` once. The components are written into
   `node_modules/@ericpitcock/epicenter-icons-react/icons/`, and the package's
   exports map resolves imports there as usual.

Icon names are Hugeicons' names without the `Icon` suffix (`ArrowRight01Icon`
becomes `ArrowRight01`). A few older names, such as `Num3dMove`, are kept as
aliases of the current icon.

## Artwork changes

The components are built from whatever version of the Pro package is
installed, so when Hugeicons redraws an icon, your app picks it up on the next
install. Usually that's fine. It isn't when the redraw interacts with a custom
size or stroke width, as when `MoreVertical`'s dots became circles and merged
into a bar at a stroke of 4.

So each run records a fingerprint of every icon your project uses in
`epicenter-icons.lock.json`, in the project root, and compares against it next
time. That covers the icons your own code imports and the ones
`@ericpitcock/epicenter-components-*` uses internally. The file holds hashes
only, never artwork. **Commit it.**

When a fingerprint changes, the generator names the icon:

```
epicenter-icons-react: artwork changed for 1 icon this project uses (@hugeicons-pro/core-stroke-standard 4.2.3 → 4.3.4):
    UserCircle02
  Check how it renders, especially at custom sizes or stroke widths, then commit epicenter-icons.lock.json.
```

and the lock file's diff shows the same thing in review. To make artwork change
only when you choose, pin the Pro package to an exact version (`"4.3.4"`, not
`"^4.3.4"`) and bump it deliberately.

In CI, `epicenter-icons-react --check` reports without updating the file
and exits non-zero if it is out of date.

## Usage

Import each icon from its own path. There is no barrel import, which keeps
builds fast with a set this large.

```jsx
import { Heart } from '@ericpitcock/epicenter-icons-react/Heart';
import { Coffee02 } from '@ericpitcock/epicenter-icons-react/Coffee02';

function MyComponent() {
  return (
    <div>
      <Heart />
      <Coffee02 />
    </div>
  );
}
```

### Custom Props

All standard SVG props are supported:

```jsx
<Heart
  width={32}
  height={32}
  stroke="currentColor"
  fill="none"
  strokeWidth={2}
/>
```

### Ref Forwarding

All icons support `ref` forwarding for direct DOM access:

```jsx
import { useRef } from 'react';
import { Heart } from '@ericpitcock/epicenter-icons-react/Heart';

function MyComponent() {
  const iconRef = useRef(null);
  return <Heart ref={iconRef} />;
}
```

## Styling

### Base Styles

Import the base stylesheet for consistent default styling:

```js
import '@ericpitcock/epicenter-icons-react/base.scss'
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

## TypeScript

Full TypeScript support is included. All icons are typed as `ForwardRefExoticComponent` and wrapped in `memo` for optimal performance.

```tsx
import type { ComponentProps } from 'react';
import { Heart } from '@ericpitcock/epicenter-icons-react/Heart';

type IconProps = ComponentProps<typeof Heart>;
```

## License

The code in this package (the generator, `base.scss` and types) is MIT.
The icon artwork is not part of it: it comes from your own installation of
`@hugeicons-pro/core-stroke-standard` and is covered by your
[Hugeicons Pro license](https://hugeicons.com/license-agreement).
