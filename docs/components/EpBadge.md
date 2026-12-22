# EpBadge



## Props
| Name | Description | Type | Default |
|------|-------------|------|---------|
| `label` | The label to display in the badge. | `string` | `-` |
| `size` | The size of the badge. `default` matches a small button’s height, `large` a default button’s. | `union` | `-` |

## Slots
| Name | Description |
|------|-------------|
| `icon-left` | Icon displayed on the left side of the badge label |
| `default` | Default slot for badge content. Falls back to label prop if not provided. |
| `icon-right` | Icon displayed on the right side of the badge label |


::: info
This component does not use events.
:::

## CSS Custom Properties

Set any of these with a selector that matches `.ep-badge` itself. The published
stylesheet is wrapped in a cascade layer, so a plain selector in your own CSS wins —
no `!important`, no `:deep()`, no need to out-specify.

Target the component's own element, not an ancestor: the component declares these
defaults on its root class, and a declaration on the element beats an inherited one.

```css
.my-app .ep-badge {
  --ep-badge-bg-color: /* … */;
}
```

### Surface

| Property | Default | State |
|---|---|---|
| `--ep-badge-bg-color` | `var(--interface-overlay)` | — |

### Border

| Property | Default | State |
|---|---|---|
| `--ep-badge-border-color` | `var(--border-color--lighter)` | — |
| `--ep-badge-border-radius` | `var(--border-radius--default)` | — |
| `--ep-badge-border-style` | `solid` | — |
| `--ep-badge-border-width` | `var(--border-width--hairline)` | — |

### Text

| Property | Default | State |
|---|---|---|
| `--ep-badge-font-size` | `var(--font-size--tiny)` | — |
| `--ep-badge-font-variation-settings` | `var(--font-weight--semi-bold)` | — |
| `--ep-badge-letter-spacing` | `normal` | — |
| `--ep-badge-line-height` | `normal` | — |
| `--ep-badge-text-color` | `var(--text-color)` | — |
| `--ep-badge-text-transform` | `none` | — |

### Spacing

| Property | Default | State |
|---|---|---|
| `--ep-badge-gap` | `var(--space--1)` | — |
| `--ep-badge-icon-padding-inline` | `var(--space--1)` | — |
| `--ep-badge-padding` | `0 var(--space--2)` | — |

### Box

| Property | Default | State |
|---|---|---|
| `--ep-badge-height` | `var(--control-height--small)` | — |

## Component Code

```vue
<script setup lang="ts">
  interface Props {
    /**
     * The label to display in the badge.
     */
    label?: string
    /**
     * The size of the badge. `default` matches a small button’s height, `large` a default button’s.
     */
    size?: 'default' | 'large'
  }

  const { label = '', size = 'default' } = defineProps<Props>()

  defineOptions({ name: 'EpBadge' })
</script>

<template>
  <div :class="['ep-badge', { [`ep-badge--${size}`]: size !== 'default' }]">
    <span
      v-if="$slots['icon-left']"
      class="ep-badge__icon ep-badge__icon--left"
    >
      <!-- @slot Icon displayed on the left side of the badge label -->
      <slot name="icon-left" />
    </span>
    <span
      v-if="$slots.default || label"
      class="ep-badge__label"
    >
      <!-- @slot Default slot for badge content. Falls back to label prop if not provided. -->
      <slot>{{ label }}</slot>
    </span>
    <span
      v-if="$slots['icon-right']"
      class="ep-badge__icon ep-badge__icon--right"
    >
      <!-- @slot Icon displayed on the right side of the badge label -->
      <slot name="icon-right" />
    </span>
  </div>
</template>

```

## Styles (SCSS)

```scss
.ep-badge {
  // Heights come from the control ladder: a default badge lines up with a small
  // button, a large badge with a default button.
  --ep-badge-height: var(--control-height--small);
  --ep-badge-padding: 0 var(--space--2);
  // An icon sits closer to its edge than a label does.
  --ep-badge-icon-padding-inline: var(--space--1);
  --ep-badge-gap: var(--space--1);
  --ep-badge-bg-color: var(--interface-overlay);
  --ep-badge-border-width: var(--border-width--hairline);
  --ep-badge-border-style: solid;
  --ep-badge-border-color: var(--border-color--lighter);
  --ep-badge-border-radius: var(--border-radius--default);
  --ep-badge-text-color: var(--text-color);
  --ep-badge-font-size: var(--font-size--tiny);
  --ep-badge-font-variation-settings: var(--font-weight--semi-bold);
  --ep-badge-letter-spacing: normal;
  --ep-badge-line-height: normal;
  --ep-badge-text-transform: none;

  display: inline-flex;
  height: var(--ep-badge-height);
  align-items: center;
  padding: var(--ep-badge-padding);
  border-width: var(--ep-badge-border-width);
  border-style: var(--ep-badge-border-style);
  border-color: var(--ep-badge-border-color);
  border-radius: var(--ep-badge-border-radius);
  background: var(--ep-badge-bg-color);
  color: var(--ep-badge-text-color);
  font-size: var(--ep-badge-font-size);
  font-variation-settings: var(--ep-badge-font-variation-settings);
  gap: var(--ep-badge-gap);
  letter-spacing: var(--ep-badge-letter-spacing);
  line-height: var(--ep-badge-line-height);
  text-transform: var(--ep-badge-text-transform);
  user-select: none;
  white-space: nowrap;

  &:has(> .ep-badge__icon--left) {
    padding-inline-start: var(--ep-badge-icon-padding-inline);
  }

  &:has(> .ep-badge__icon--right) {
    padding-inline-end: var(--ep-badge-icon-padding-inline);
  }

  // A lone icon makes a square badge at any height.
  &:has(> .ep-badge__icon:only-child) {
    justify-content: center;
    aspect-ratio: 1;
    padding-inline: 0;
  }

  // A badge held to a width cuts its label short rather than its icons.
  &__label {
    overflow: hidden;
    min-width: 0;
    text-overflow: ellipsis;
  }

  &__icon {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
  }
}

.ep-badge--large {
  --ep-badge-height: var(--control-height--default);
  --ep-badge-padding: 0 var(--space--3);
  --ep-badge-icon-padding-inline: var(--space--2);
  --ep-badge-gap: 0.6rem;
  --ep-badge-font-size: var(--font-size--small);
}

```