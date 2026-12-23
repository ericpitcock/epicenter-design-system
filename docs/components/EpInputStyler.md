# EpInputStyler



`EpInputStyler` is a style wrapper for `<input>` elements. It provides icons and common appearance for `EpInput` and `EpSelect` components.
    

## Props
| Name | Description | Type | Default |
|------|-------------|------|---------|
| `clearable` | - | `boolean` | `-` |
| `disabled` | - | `boolean` | `-` |
| `error` | Shows the error border and marks the field invalid. Only needed for an error with no message. | `boolean` | `-` |
| `errorEnabled` | Keeps space below the field for `errorMessage`, so the form doesn’t move when one appears. | `boolean` | `-` |
| `errorMessage` | Shown below the field. Any text here puts the field in its error state, so leave it empty while the field is valid. | `string` | `-` |
| `hasInput` | - | `boolean` | `-` |
| `id` | - | `string` | `-` |
| `label` | - | `string` | `-` |
| `labelInside` | Places the label inside the field instead of above it. The control needs a blank placeholder, or a blank `ep-select__placeholder` option. | `boolean` | `-` |
| `size` | - | `Size` | `-` |

## Events
| Name    | Description                 | Payload    |
|---------|-----------------------------|------------|
| `click` | - | - |

## Slots
| Name | Description |
|------|-------------|
| `icon-left` | No description available. |
| `icon-right` | No description available. |
| `default` | No description available. |

## CSS Custom Properties

Set any of these with a selector that matches `.ep-input-styler__container` itself. The published
stylesheet is wrapped in a cascade layer, so a plain selector in your own CSS wins —
no `!important`, no `:deep()`, no need to out-specify.

Target the component's own element, not an ancestor: the component declares these
defaults on its root class, and a declaration on the element beats an inherited one.

```css
.my-app .ep-input-styler__container {
  --ep-input-styler-disabled-text-color: /* … */;
}
```

### Text

| Property | Default | State |
|---|---|---|
| `--ep-input-styler-disabled-text-color` | `var(--text-color--disabled)` | disabled |
| `--ep-input-styler-error-font-size` | `var(--font-size--small)` | error |
| `--ep-input-styler-error-text-color` | `var(--status-danger-text-color)` | error |
| `--ep-input-styler-label-inside-empty-font-size` | `var(--font-size--default)` | — |
| `--ep-input-styler-label-inside-font-size` | `var(--font-size--xsmall)` | — |
| `--ep-input-styler-label-inside-text-color` | `var(--text-color--subtle)` | — |
| `--ep-input-styler-label-text-color` | `var(--text-color--loud)` | — |

### Border

| Property | Default | State |
|---|---|---|
| `--ep-input-styler-error-border-color` | `var(--status-danger-border-color)` | error |
| `--ep-input-styler-label-inside-border-width` | `var(--border-width--hairline)` | — |

### Spacing

| Property | Default | State |
|---|---|---|
| `--ep-input-styler-error-margin-block` | `0.5rem 0` | error |
| `--ep-input-styler-label-inside-padding-inline` | `var(--control-padding-inline--xlarge)` | — |
| `--ep-input-styler-label-inside-value-padding-block` | `1.9rem 0.5rem` | — |
| `--ep-input-styler-label-margin-block` | `0 1rem` | — |

### Box

| Property | Default | State |
|---|---|---|
| `--ep-input-styler-height` | `var(--control-height--default)` | — |
| `--ep-input-styler-icon-size` | `45%` | — |
| `--ep-input-styler-icon-width` | `var(--control-icon-width--default)` | — |
| `--ep-input-styler-width` | `100%` | — |

### Layout

| Property | Default | State |
|---|---|---|
| `--ep-input-styler-label-inside-top` | `0.7rem` | — |

### Effect

| Property | Default | State |
|---|---|---|
| `--ep-input-styler-label-inside-transition` | `var(--duration--fast) var(--ease--out)` | — |

## Component Code

```vue
<script setup lang="ts">
  import Cancel01 from '@ericpitcock/epicenter-icons-vue/Cancel01'
  import { computed } from 'vue'

  import type { Size } from '../../types'

  interface Props {
    clearable?: boolean
    disabled?: boolean
    /** Shows the error border and marks the field invalid. Only needed for an error with no message. */
    error?: boolean
    /** Keeps space below the field for `errorMessage`, so the form doesn’t move when one appears. */
    errorEnabled?: boolean
    /** Shown below the field. Any text here puts the field in its error state, so leave it empty while the field is valid. */
    errorMessage?: string
    hasInput?: boolean
    id?: string
    label?: string
    /** Places the label inside the field instead of above it. The control needs a blank placeholder, or a blank `ep-select__placeholder` option. */
    labelInside?: boolean
    size?: Size
  }

  const {
    clearable = false,
    disabled = false,
    error = false,
    errorEnabled = false,
    errorMessage = '',
    hasInput = false,
    id = '',
    label = '',
    labelInside = false,
    size = 'default',
  } = defineProps<Props>()

  defineEmits<{
    click: []
  }>()

  defineOptions({ name: 'EpInputStyler' })

  const hasError = computed(() => error || !!errorMessage)

  const computedClasses = computed(() => ({
    [`ep-input-styler--${size}`]: size !== 'default',
    'ep-input-styler--disabled': disabled,
    'ep-input-styler--error': hasError.value,
    'ep-input-styler--label-inside': label && labelInside,
  }))
</script>

<template>
  <div class="ep-input-styler__container">
    <label
      v-if="label && !labelInside"
      class="ep-input-styler__label"
      :for="id"
    >
      {{ label }}
    </label>
    <div :class="['ep-input-styler', computedClasses]">
      <label
        v-if="label && labelInside"
        class="ep-input-styler__label"
        :for="id"
      >
        {{ label }}
      </label>
      <div class="ep-input-styler__inner">
        <div
          v-if="$slots['icon-left']"
          :class="[
            'ep-input-styler__icon-left',
            `ep-input-styler__icon-left--${size}`
          ]"
        >
          <slot name="icon-left" />
        </div>
        <div
          v-if="$slots['icon-right'] || clearable"
          :class="[
            'ep-input-styler__icon-right',
            `ep-input-styler__icon-right--${size}`
          ]"
        >
          <slot
            v-if="$slots['icon-right'] && !clearable"
            name="icon-right"
          />
          <!-- A real button, so the clear control is reachable by keyboard and
               announced; a bare icon with a click handler was neither. -->
          <button
            v-if="clearable && hasInput && !disabled"
            type="button"
            class="ep-input-styler__icon-right--clickable"
            aria-label="Clear"
            title="Clear"
            @click="$emit('click')"
          >
            <Cancel01 />
          </button>
        </div>
      </div>
      <slot />
    </div>
    <p
      v-if="errorEnabled || errorMessage"
      :id="id ? `${id}-error` : undefined"
      class="ep-input-styler__error-message"
    >
      {{ errorMessage || '\u00A0' }}
    </p>
  </div>
</template>
```

## Styles (SCSS)

```scss
// The wrapper every input and select renders inside. It owns the control's
// outer size and the icon slots; the field itself owns its border and text.
// @root .ep-input-styler__container
.ep-input-styler__container {
  --ep-input-styler-width: 100%;
  --ep-input-styler-height: var(--control-height--default);
  --ep-input-styler-icon-width: var(--control-icon-width--default);
  --ep-input-styler-icon-size: 45%;
  --ep-input-styler-label-margin-block: 0 1rem;
  --ep-input-styler-label-text-color: var(--text-color--loud);
  // The label inside the field (see .ep-input-styler--label-inside)
  --ep-input-styler-label-inside-text-color: var(--text-color--subtle);
  --ep-input-styler-label-inside-font-size: var(--font-size--xsmall);
  --ep-input-styler-label-inside-top: 0.7rem;
  --ep-input-styler-label-inside-padding-inline: var(--control-padding-inline--xlarge);
  --ep-input-styler-label-inside-border-width: var(--border-width--hairline);
  --ep-input-styler-label-inside-empty-font-size: var(--font-size--default);
  --ep-input-styler-label-inside-transition: var(--duration--fast) var(--ease--out);
  --ep-input-styler-label-inside-value-padding-block: 1.9rem 0.5rem;
  --ep-input-styler-disabled-text-color: var(--text-color--disabled);
  --ep-input-styler-error-text-color: var(--status-danger-text-color);
  --ep-input-styler-error-border-color: var(--status-danger-border-color);
  --ep-input-styler-error-margin-block: 0.5rem 0;
  --ep-input-styler-error-font-size: var(--font-size--small);

  width: var(--ep-input-styler-width);
}

.ep-input-styler {
  position: relative;
  height: var(--ep-input-styler-height);

  &--small {
    --ep-input-styler-height: var(--control-height--small);
    --ep-input-styler-icon-width: var(--control-icon-width--small);
  }

  &--large {
    --ep-input-styler-height: var(--control-height--large);
    --ep-input-styler-icon-width: var(--control-icon-width--large);
  }

  &--xlarge {
    --ep-input-styler-height: var(--control-height--xlarge);
    --ep-input-styler-icon-width: var(--control-icon-width--xlarge);
  }
}

.ep-input-styler--disabled {
  color: var(--ep-input-styler-disabled-text-color);
  user-select: none;
}

.ep-input-styler__inner {
  position: absolute;
  top: 0;
  left: 0;
  display: flex;
  width: 100%;
  height: 100%;
  align-items: center;
  pointer-events: none;

  &:has(.ep-input-styler__icon-left) {
    justify-content: flex-start;
  }

  &:has(.ep-input-styler__icon-right) {
    justify-content: flex-end;
  }

  &:has(.ep-input-styler__icon-left):has(.ep-input-styler__icon-right) {
    display: flex;
    justify-content: space-between;
  }
}

.ep-input-styler__label {
  display: block;
  color: var(--ep-input-styler-label-text-color);
  margin-block: var(--ep-input-styler-label-margin-block);
  user-select: none;
  white-space: nowrap;
}

// The label sits inside the field: over an empty one, where a placeholder would
// be, and above the value once there is one. The state is read from the control
// rather than from a prop, so autofill, form resets, and values set by scripts
// all move it. Raised is the default and resting is the exception, so a browser
// that can't answer never leaves the label on top of the value.
.ep-input-styler--label-inside {
  .ep-input-styler__label {
    position: absolute;
    top: var(--ep-input-styler-label-inside-top);
    overflow: hidden;
    color: var(--ep-input-styler-label-inside-text-color);
    font-size: var(--ep-input-styler-label-inside-font-size);
    // The value starts inside the control's border, so the label does too.
    inset-inline: calc(var(--ep-input-styler-label-inside-padding-inline) + var(--ep-input-styler-label-inside-border-width));
    line-height: var(--text-line-height--tight);
    margin-block: 0;
    // Clicks land on the control beneath, which opens a select and places the
    // caret in an input.
    pointer-events: none;
    text-overflow: ellipsis;
    transition: var(--ep-input-styler-label-inside-transition);
    transition-property: top, translate, font-size;
  }

  &:has(.ep-input-styler__icon-left:not(:empty)) .ep-input-styler__label {
    inset-inline-start: calc(var(--ep-input-styler-icon-width) + var(--ep-input-styler-label-inside-border-width));
  }

  &:has(.ep-input-styler__icon-right:not(:empty)) .ep-input-styler__label {
    inset-inline-end: calc(var(--ep-input-styler-icon-width) + var(--ep-input-styler-label-inside-border-width));
  }

  // Empty: an input showing its (blank) placeholder, or a select on its blank
  // option or on no option at all.
  &:has(.ep-input:placeholder-shown:not(:autofill)),
  &:has(.ep-select__placeholder:checked),
  &:has(.ep-select):not(:has(option:checked)) {
    .ep-input-styler__label {
      top: 50%;
      font-size: var(--ep-input-styler-label-inside-empty-font-size);
      translate: 0 -50%;
    }
  }

  .ep-select,
  .ep-input:not(:placeholder-shown),
  .ep-input:autofill {
    padding-block: var(--ep-input-styler-label-inside-value-padding-block);
  }

  &.ep-input-styler--disabled .ep-input-styler__label {
    color: var(--ep-input-styler-disabled-text-color);
  }
}

.ep-input-styler__icon-left,
.ep-input-styler__icon-right {
  display: flex;
  width: var(--ep-input-styler-icon-width);
  height: 100%;
  align-items: center;
  justify-content: center;

  .ep-icon {
    --ep-icon-width: var(--ep-input-styler-icon-size);
    --ep-icon-height: var(--ep-input-styler-icon-size);
  }

  // The size modifier lands on the icon element itself as well as the wrapper,
  // so both routes to a width are kept.
  &--large {
    --ep-input-styler-icon-width: var(--control-icon-width--large);
  }

  &--xlarge {
    --ep-input-styler-icon-width: var(--control-icon-width--xlarge);
  }
}

// A <button> wrapping the clear icon. It fills the icon slot so the hit area
// is the whole slot rather than the glyph; the icon keeps the slot's sizing.
.ep-input-styler__icon-right--clickable {
  display: flex;
  width: 100%;
  height: 100%;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  pointer-events: auto;
}

.ep-input-styler--error .ep-input,
.ep-input-styler--error .ep-select {
  border-color: var(--ep-input-styler-error-border-color);

  &:focus-visible {
    outline-color: var(--ep-input-styler-error-border-color);
  }
}

.ep-input-styler__error-message {
  color: var(--ep-input-styler-error-text-color);
  font-size: var(--ep-input-styler-error-font-size);
  margin-block: var(--ep-input-styler-error-margin-block);
}

```