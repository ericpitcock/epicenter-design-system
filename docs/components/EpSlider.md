# EpSlider



## Props
| Name | Description | Type | Default |
|------|-------------|------|---------|
| `ariaLabel` | Accessible name, for a slider with no visible label. | `string` | `-` |
| `disabled` | If true, disables the slider. | `boolean` | `-` |
| `formatValue` | Words the value, e.g. "7 colors" for 7. It is shown, and read out in place of the number. | `TSFunctionType` | `-` |
| `label` | Label text displayed before the track. It is also the slider's accessible name. | `string` | `-` |
| `max` | The highest value. | `number` | `-` |
| `min` | The lowest value. | `number` | `-` |
| `showValue` | If true, shows the current value after the track. | `boolean` | `-` |
| `size` | The size variant of the slider. | `union` | `-` |
| `step` | The distance between values. | `number` | `-` |


::: info
This component does not use events, slots.
:::

## CSS Custom Properties

Set any of these with a selector that matches `.ep-slider` itself. The published
stylesheet is wrapped in a cascade layer, so a plain selector in your own CSS wins —
no `!important`, no `:deep()`, no need to out-specify.

Target the component's own element, not an ancestor: the component declares these
defaults on its root class, and a declaration on the element beats an inherited one.

```css
.my-app .ep-slider {
  --ep-slider-border-radius: /* … */;
}
```

### Border

| Property | Default | State |
|---|---|---|
| `--ep-slider-border-radius` | `var(--border-radius--full)` | — |

### Text

| Property | Default | State |
|---|---|---|
| `--ep-slider-disabled-text-color` | `var(--text-color--disabled)` | disabled |
| `--ep-slider-font-size` | `var(--font-size--default)` | — |

### Surface

| Property | Default | State |
|---|---|---|
| `--ep-slider-fill-bg-color` | `var(--primary-color)` | — |
| `--ep-slider-fill-disabled-bg-color` | `var(--text-color--disabled)` | disabled |
| `--ep-slider-thumb-bg-color` | `var(--primary-color)` | — |
| `--ep-slider-thumb-disabled-bg-color` | `var(--text-color--disabled)` | disabled |
| `--ep-slider-track-bg-color` | `var(--border-color)` | — |
| `--ep-slider-track-bg-image` | `linear-gradient( to right, var(--ep-slider-fill-bg-color) calc(var(--ep-slider-thumb-size) / 2 + (100% - var(--ep-slider-thumb-size)) * var(--ep-slider-fill-scale)), var(--ep-slider-track-bg-color) 0 )` | — |

### Effect

| Property | Default | State |
|---|---|---|
| `--ep-slider-fill-scale` | `0` | — |

### Spacing

| Property | Default | State |
|---|---|---|
| `--ep-slider-gap` | `1rem` | — |

### Box

| Property | Default | State |
|---|---|---|
| `--ep-slider-input-height` | `2.4rem` | — |
| `--ep-slider-thumb-size` | `1.6rem` | — |
| `--ep-slider-track-height` | `0.4rem` | — |
| `--ep-slider-track-width` | `16rem` | — |
| `--ep-slider-value-min-width` | `0` | — |

## Component Code

```vue
<script setup lang="ts">
  import { computed } from 'vue'

  interface Props {
    /** Accessible name, for a slider with no visible label. */
    ariaLabel?: string
    /** If true, disables the slider. */
    disabled?: boolean
    /** Words the value, e.g. "7 colors" for 7. It is shown, and read out in place of the number. */
    formatValue?: (value: number) => string
    /** Label text displayed before the track. It is also the slider's accessible name. */
    label?: string
    /** The highest value. */
    max?: number
    /** The lowest value. */
    min?: number
    /** If true, shows the current value after the track. */
    showValue?: boolean
    /** The size variant of the slider. */
    size?: 'small' | 'default' | 'large'
    /** The distance between values. */
    step?: number
  }

  const {
    ariaLabel = undefined,
    disabled = false,
    formatValue = undefined,
    label = '',
    max = 100,
    min = 0,
    showValue = false,
    size = 'default',
    step = 1,
  } = defineProps<Props>()

  const model = defineModel<number>({ required: true })

  defineOptions({ name: 'EpSlider' })

  const classes = computed(() => ({
    [`ep-slider--${size}`]: size !== 'default',
    'ep-slider--disabled': disabled,
  }))

  const toText = (value: number): string => (formatValue ? formatValue(value) : String(value))

  // Where the value sits between min and max, 0 to 1, and room for the longer
  // of the two ends' text. Both are continuous, so they bind as properties.
  const styles = computed(() => {
    const scale = max > min ? (model.value - min) / (max - min) : 0
    const longest = Math.max(toText(min).length, toText(max).length)
    return {
      '--ep-slider-fill-scale': String(Math.min(1, Math.max(0, scale))),
      '--ep-slider-value-min-width': showValue ? `${longest}ch` : undefined,
    }
  })
</script>

<template>
  <!-- A native range input brings dragging, arrow keys, Home, End and the
       slider role with it. The label wraps it, so clicking the text focuses
       the thumb. -->
  <label
    :class="['ep-slider', classes]"
    :style="styles"
  >
    <span
      v-if="label"
      class="ep-slider__label"
    >
      {{ label }}
    </span>
    <input
      v-model.number="model"
      class="ep-slider__input"
      type="range"
      :min="min"
      :max="max"
      :step="step"
      :disabled="disabled"
      :aria-label="ariaLabel || label || undefined"
      :aria-valuetext="formatValue ? toText(model) : undefined"
    >
    <span
      v-if="showValue"
      class="ep-slider__value"
      aria-hidden="true"
    >
      {{ toText(model) }}
    </span>
  </label>
</template>

```

## Styles (SCSS)

```scss
.ep-slider {
  // Box
  --ep-slider-gap: 1rem;
  --ep-slider-track-width: 16rem;
  --ep-slider-track-height: 0.4rem;
  --ep-slider-thumb-size: 1.6rem;
  // Taller than the track looks, so it is easy to grab.
  --ep-slider-input-height: 2.4rem;
  // The component writes this inline, from the longest value it can show, so
  // the track holds still as the value changes.
  --ep-slider-value-min-width: 0;

  // Surface
  --ep-slider-track-bg-color: var(--border-color);
  --ep-slider-fill-bg-color: var(--primary-color);
  --ep-slider-thumb-bg-color: var(--primary-color);
  --ep-slider-fill-disabled-bg-color: var(--text-color--disabled);
  --ep-slider-thumb-disabled-bg-color: var(--text-color--disabled);

  // Border
  --ep-slider-border-radius: var(--border-radius--full);

  // Text
  --ep-slider-font-size: var(--font-size--default);
  --ep-slider-disabled-text-color: var(--text-color--disabled);

  // Effect. The component writes --ep-slider-fill-scale inline from where the
  // value sits between min and max; it is declared here so the root block
  // stays the complete list.
  --ep-slider-fill-scale: 0;
  // One gradient draws both halves of the track. The fill stops at the thumb's
  // center, which travels the track's width less one thumb.
  --ep-slider-track-bg-image:
    linear-gradient(
      to right,
      var(--ep-slider-fill-bg-color)
        calc(var(--ep-slider-thumb-size) / 2 + (100% - var(--ep-slider-thumb-size)) * var(--ep-slider-fill-scale)),
      var(--ep-slider-track-bg-color) 0
    );

  display: inline-flex;
  max-width: 100%;
  align-items: center;
  font-size: var(--ep-slider-font-size);
  gap: var(--ep-slider-gap);

  &__label,
  &__value {
    flex: none;
    white-space: nowrap;
  }

  &__value {
    min-width: var(--ep-slider-value-min-width);
    font-variant-numeric: tabular-nums;
  }

  &__input {
    width: var(--ep-slider-track-width);
    min-width: 0;
    height: var(--ep-slider-input-height);
    flex: 0 1 auto;
    padding: 0;
    border: 0;
    border-radius: var(--ep-slider-border-radius);
    margin: 0;
    appearance: none;
    background: transparent;
    cursor: pointer;

    // WebKit and Firefox each get their own rules, not a shared list: a browser
    // drops the whole list over the one selector it doesn't know.
    &::-webkit-slider-runnable-track {
      height: var(--ep-slider-track-height);
      border-radius: var(--ep-slider-border-radius);
      background-image: var(--ep-slider-track-bg-image);
    }

    &::-moz-range-track {
      height: var(--ep-slider-track-height);
      border-radius: var(--ep-slider-border-radius);
      background-image: var(--ep-slider-track-bg-image);
    }

    // WebKit hangs the thumb from the top of the track, so it's pulled up to
    // center on it. Firefox centers its own.
    &::-webkit-slider-thumb {
      width: var(--ep-slider-thumb-size);
      height: var(--ep-slider-thumb-size);
      border: 0;
      border-radius: var(--ep-slider-border-radius);
      margin-top: calc(var(--ep-slider-track-height) / 2 - var(--ep-slider-thumb-size) / 2);
      appearance: none;
      background: var(--ep-slider-thumb-bg-color);
    }

    &::-moz-range-thumb {
      width: var(--ep-slider-thumb-size);
      height: var(--ep-slider-thumb-size);
      border: 0;
      border-radius: var(--ep-slider-border-radius);
      background: var(--ep-slider-thumb-bg-color);
    }
  }

  &--small {
    --ep-slider-gap: 0.8rem;
    --ep-slider-thumb-size: 1.2rem;
    --ep-slider-font-size: var(--font-size--small);
  }

  &--large {
    --ep-slider-gap: 1.2rem;
    --ep-slider-track-height: 0.6rem;
    --ep-slider-thumb-size: 2rem;
    --ep-slider-font-size: var(--font-size--body);
  }

  &--disabled {
    --ep-slider-fill-bg-color: var(--ep-slider-fill-disabled-bg-color);
    --ep-slider-thumb-bg-color: var(--ep-slider-thumb-disabled-bg-color);

    color: var(--ep-slider-disabled-text-color);
  }

  &--disabled &__input {
    cursor: not-allowed;
  }

  // High-contrast modes drop backgrounds, and the track with them, so the
  // browser draws its own slider there.
  @media (forced-colors: active) {
    &__input,
    &__input::-webkit-slider-thumb {
      appearance: auto;
    }
  }
}

```