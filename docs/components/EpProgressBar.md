# EpProgressBar



## Props
| Name | Description | Type | Default |
|------|-------------|------|---------|
| `indeterminate` | Hides the amount and animates a sweep instead, for work of unknown length. | `boolean` | `-` |
| `label` | Accessible name. Required unless the bar is labelled by aria-labelledby. | `string` | `-` |
| `max` | The value that means complete. | `number` | `-` |
| `size` | The size of the bar. | `union` | `-` |
| `status` | Fill color. | `union` | `-` |
| `value` | Current progress, from 0 to `max`. Clamped. | `number` | `-` |


::: info
This component does not use events, slots.
:::

## CSS Custom Properties

Set any of these with a selector that matches `.ep-progress-bar` itself. The published
stylesheet is wrapped in a cascade layer, so a plain selector in your own CSS wins —
no `!important`, no `:deep()`, no need to out-specify.

Target the component's own element, not an ancestor: the component declares these
defaults on its root class, and a declaration on the element beats an inherited one.

```css
.my-app .ep-progress-bar {
  --ep-progress-bar-bg-color: /* … */;
}
```

### Surface

| Property | Default | State |
|---|---|---|
| `--ep-progress-bar-bg-color` | `var(--border-color)` | — |
| `--ep-progress-bar-fill-bg-color` | `var(--primary-color)` | — |

### Border

| Property | Default | State |
|---|---|---|
| `--ep-progress-bar-border-radius` | `var(--border-radius--full)` | — |

### Effect

| Property | Default | State |
|---|---|---|
| `--ep-progress-bar-fill-scale` | `0` | — |
| `--ep-progress-bar-fill-transition` | `transform var(--duration--default) var(--ease--out)` | — |
| `--ep-progress-bar-indeterminate-duration` | `1.4s` | indeterminate |
| `--ep-progress-bar-indeterminate-opacity` | `0.5` | indeterminate |

### Box

| Property | Default | State |
|---|---|---|
| `--ep-progress-bar-height` | `0.6rem` | — |
| `--ep-progress-bar-indeterminate-width` | `40%` | indeterminate |
| `--ep-progress-bar-width` | `100%` | — |

## Component Code

```vue
<script setup lang="ts">
  import { computed } from 'vue'

  interface Props {
    /** Hides the amount and animates a sweep instead, for work of unknown length. */
    indeterminate?: boolean
    /** Accessible name. Required unless the bar is labelled by aria-labelledby. */
    label?: string
    /** The value that means complete. */
    max?: number
    /** The size of the bar. */
    size?: 'small' | 'default' | 'large'
    /** Fill color. */
    status?: 'primary' | 'success' | 'warning' | 'danger'
    /** Current progress, from 0 to `max`. Clamped. */
    value?: number
  }

  const {
    indeterminate = false,
    label = undefined,
    max = 100,
    size = 'default',
    status = 'primary',
    value = 0,
  } = defineProps<Props>()

  defineOptions({ name: 'EpProgressBar' })

  const clamped = computed(() => Math.min(Math.max(value, 0), max))

  const fraction = computed(() => (max > 0 ? clamped.value / max : 0))

  const classes = computed(() => ({
    [`ep-progress-bar--${size}`]: size !== 'default',
    [`ep-progress-bar--${status}`]: status !== 'primary',
    'ep-progress-bar--indeterminate': indeterminate,
  }))
</script>

<template>
  <div
    :class="['ep-progress-bar', classes]"
    role="progressbar"
    :aria-label="label"
    aria-valuemin="0"
    :aria-valuemax="max"
    :aria-valuenow="indeterminate ? undefined : clamped"
    :style="{ '--ep-progress-bar-fill-scale': fraction }"
  >
    <div class="ep-progress-bar__fill" />
  </div>
</template>

```

## Styles (SCSS)

```scss
.ep-progress-bar {
  // Box
  --ep-progress-bar-width: 100%;
  --ep-progress-bar-height: 0.6rem;

  // Surface
  --ep-progress-bar-bg-color: var(--border-color);
  --ep-progress-bar-fill-bg-color: var(--primary-color);

  // Border
  --ep-progress-bar-border-radius: var(--border-radius--full);

  // Effect. The component writes --ep-progress-bar-fill-scale inline from
  // value / max; it is declared here so the root block stays the complete list.
  --ep-progress-bar-fill-scale: 0;
  --ep-progress-bar-fill-transition: transform var(--duration--default) var(--ease--out);
  --ep-progress-bar-indeterminate-width: 40%;
  --ep-progress-bar-indeterminate-duration: 1.4s;
  --ep-progress-bar-indeterminate-opacity: 0.5;

  position: relative;
  overflow: hidden;
  width: var(--ep-progress-bar-width);
  height: var(--ep-progress-bar-height);
  border-radius: var(--ep-progress-bar-border-radius);
  background: var(--ep-progress-bar-bg-color);

  &__fill {
    position: absolute;
    border-radius: inherit;
    background: var(--ep-progress-bar-fill-bg-color);
    inset: 0;
    // scale, not width: a transform never triggers layout, so a bar updated
    // many times a second stays off the main thread's layout work.
    transform: scaleX(var(--ep-progress-bar-fill-scale));
    transform-origin: left;
    transition: var(--ep-progress-bar-fill-transition);
  }

  &--small {
    --ep-progress-bar-height: 0.4rem;
  }

  &--large {
    --ep-progress-bar-height: 1rem;
  }

  &--success {
    --ep-progress-bar-fill-bg-color: var(--status-success-color);
  }

  &--warning {
    --ep-progress-bar-fill-bg-color: var(--status-warning-color);
  }

  &--danger {
    --ep-progress-bar-fill-bg-color: var(--status-danger-color);
  }

  &--indeterminate &__fill {
    width: var(--ep-progress-bar-indeterminate-width);
    animation: ep-progress-bar-indeterminate var(--ep-progress-bar-indeterminate-duration) var(--ease--in-out) infinite;
    transform: none;
    transition: none;
  }

  // A sweeping bar is motion for its own sake. Hold it still at partial
  // opacity: still reads as "working", without the movement.
  @media (prefers-reduced-motion: reduce) {
    &--indeterminate &__fill {
      width: auto;
      animation: none;
      opacity: var(--ep-progress-bar-indeterminate-opacity);
    }
  }
}

@keyframes ep-progress-bar-indeterminate {
  0% {
    translate: -100% 0;
  }

  100% {
    translate: 250% 0;
  }
}

```