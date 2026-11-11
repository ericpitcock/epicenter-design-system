# EpKbd



## Props
| Name | Description | Type | Default |
|------|-------------|------|---------|
| `keys` | Keys to show, e.g. `['mod', 'k']`. `mod` is ⌘ on Apple platforms and
Ctrl elsewhere. Without it, the default slot is one key. | `Array` | `-` |

## Slots
| Name | Description |
|------|-------------|
| `default` | A single key's text |


::: info
This component does not use events.
:::

## CSS Custom Properties

Set any of these with a selector that matches `.ep-kbd` itself. The published
stylesheet is wrapped in a cascade layer, so a plain selector in your own CSS wins —
no `!important`, no `:deep()`, no need to out-specify.

Target the component's own element, not an ancestor: the component declares these
defaults on its root class, and a declaration on the element beats an inherited one.

```css
.my-app .ep-kbd {
  --ep-kbd-bg-color: /* … */;
}
```

### Surface

| Property | Default | State |
|---|---|---|
| `--ep-kbd-bg-color` | `transparent` | — |

### Border

| Property | Default | State |
|---|---|---|
| `--ep-kbd-border-color` | `var(--border-color)` | — |
| `--ep-kbd-border-radius` | `var(--border-radius--default)` | — |
| `--ep-kbd-border-style` | `solid` | — |
| `--ep-kbd-border-width` | `var(--border-width--hairline)` | — |

### Text

| Property | Default | State |
|---|---|---|
| `--ep-kbd-font-family` | `var(--font-family)` | — |
| `--ep-kbd-font-size` | `var(--font-size--tiny)` | — |
| `--ep-kbd-font-variation-settings` | `var(--font-weight--semi-bold)` | — |
| `--ep-kbd-letter-spacing` | `0.03em` | — |
| `--ep-kbd-text-color` | `inherit` | — |
| `--ep-kbd-text-transform` | `uppercase` | — |

### Spacing

| Property | Default | State |
|---|---|---|
| `--ep-kbd-gap` | `var(--space--1)` | — |
| `--ep-kbd-padding` | `var(--space--1)` | — |

### Box

| Property | Default | State |
|---|---|---|
| `--ep-kbd-min-width` | `2.2rem` | — |

## Component Code

```vue
<script setup lang="ts">
  import { computed } from 'vue'

  import { describeKeys, formatKey } from '../../utils/command-core'

  interface Props {
    /**
     * Keys to show, e.g. `['mod', 'k']`. `mod` is ⌘ on Apple platforms and
     * Ctrl elsewhere. Without it, the default slot is one key.
     */
    keys?: string[]
  }

  const { keys = undefined } = defineProps<Props>()

  defineOptions({ name: 'EpKbd' })

  const labels = computed(() => keys?.map(key => formatKey(key)) ?? [])
  const spoken = computed(() => keys?.length ? describeKeys(keys) : undefined)
</script>

<template>
  <kbd
    class="ep-kbd"
    :aria-label="spoken"
  >
    <template v-if="keys?.length">
      <kbd
        v-for="(label, index) in labels"
        :key="index"
        class="ep-kbd__key"
      >{{ label }}</kbd>
    </template>
    <kbd
      v-else
      class="ep-kbd__key"
    >
      <!-- @slot A single key's text -->
      <slot />
    </kbd>
  </kbd>
</template>

```

## Styles (SCSS)

```scss
// A key cap, or a row of them for a combination: <kbd class="ep-kbd"> holding
// one <kbd class="ep-kbd__key"> per key, the nesting HTML uses for "press
// these together".
.ep-kbd {
  --ep-kbd-gap: var(--space--1);
  // Same block padding, font and line height as EpBadge, so the two line up.
  --ep-kbd-padding: var(--space--1);
  // Square for a single key at that height.
  --ep-kbd-min-width: 2.2rem;
  --ep-kbd-bg-color: transparent;
  --ep-kbd-border-width: var(--border-width--hairline);
  --ep-kbd-border-style: solid;
  --ep-kbd-border-color: var(--border-color);
  --ep-kbd-border-radius: var(--border-radius--default);
  --ep-kbd-text-color: inherit;
  --ep-kbd-font-family: var(--font-family);
  --ep-kbd-font-size: var(--font-size--tiny);
  --ep-kbd-font-variation-settings: var(--font-weight--semi-bold);
  --ep-kbd-letter-spacing: 0.03em;
  --ep-kbd-text-transform: uppercase;

  display: inline-flex;
  align-items: center;
  color: var(--ep-kbd-text-color);
  font-family: var(--ep-kbd-font-family);
  gap: var(--ep-kbd-gap);
  white-space: nowrap;
}

.ep-kbd__key {
  display: inline-flex;
  min-width: var(--ep-kbd-min-width);
  justify-content: center;
  padding: var(--ep-kbd-padding);
  border-width: var(--ep-kbd-border-width);
  border-style: var(--ep-kbd-border-style);
  border-color: var(--ep-kbd-border-color);
  border-radius: var(--ep-kbd-border-radius);
  background: var(--ep-kbd-bg-color);
  font-family: inherit;
  font-size: var(--ep-kbd-font-size);
  font-variation-settings: var(--ep-kbd-font-variation-settings);
  letter-spacing: var(--ep-kbd-letter-spacing);
  line-height: normal;
  text-transform: var(--ep-kbd-text-transform);
}

```