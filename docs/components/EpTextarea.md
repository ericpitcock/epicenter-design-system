# EpTextarea



## Props
| Name | Description | Type | Default |
|------|-------------|------|---------|
| `autocomplete` | Autofill is off unless this is set, e.g. `street-address`. | `string` | `-` |
| `autofocus` | - | `boolean` | `-` |
| `autosize` | Grows with its content. `rows` and `cols` are ignored; bound it with `--ep-textarea-min-height` and `--ep-textarea-max-height`. Falls back to the `rows` height in browsers without `field-sizing`. | `boolean` | `-` |
| `cols` | - | `number` | `-` |
| `disabled` | - | `boolean` | `-` |
| `error` | Shows the error border and marks the field invalid. Only needed for an error with no message. | `boolean` | `-` |
| `errorEnabled` | Keeps space below the field for `errorMessage`, so the form doesn’t move when one appears. | `boolean` | `-` |
| `errorMessage` | Shown below the field. Any text here puts the field in its error state, so leave it empty while the field is valid. | `string` | `-` |
| `id` | - | `string` | `-` |
| `label` | - | `string` | `-` |
| `labelPosition` | `inside` puts the label in the field, where it stands in for the placeholder until there is a value. `outside` puts it above. | `LabelPosition` | `-` |
| `maxlength` | - | `number` | `-` |
| `minlength` | - | `number` | `-` |
| `name` | - | `string` | `-` |
| `placeholder` | Not shown while the label is inside the field. | `string` | `-` |
| `readonly` | - | `boolean` | `-` |
| `required` | - | `boolean` | `-` |
| `rows` | - | `number` | `-` |
| `spellcheck` | - | `boolean` | `-` |
| `wrap` | - | `string` | `-` |

## Events
| Name    | Description                 | Payload    |
|---------|-----------------------------|------------|
| `update:modelValue` | - | - |
| `focus` | - | - |
| `blur` | - | - |


::: info
This component does not use slots.
:::

## CSS Custom Properties

Set any of these with a selector that matches `.ep-textarea` itself. The published
stylesheet is wrapped in a cascade layer, so a plain selector in your own CSS wins —
no `!important`, no `:deep()`, no need to out-specify.

Target the component's own element, not an ancestor: the component declares these
defaults on its root class, and a declaration on the element beats an inherited one.

```css
.my-app .ep-textarea {
  --ep-textarea-autofill-shadow: /* … */;
}
```

### Effect

| Property | Default | State |
|---|---|---|
| `--ep-textarea-autofill-shadow` | `inset 0 0 0 100vmax var(--ep-textarea-bg-color)` | — |
| `--ep-textarea-label-inside-transition` | `var(--duration--fast) var(--ease--out)` | — |

### Surface

| Property | Default | State |
|---|---|---|
| `--ep-textarea-bg-color` | `var(--interface-foreground)` | — |

### Border

| Property | Default | State |
|---|---|---|
| `--ep-textarea-border-color` | `var(--border-color)` | — |
| `--ep-textarea-border-radius` | `var(--border-radius--default)` | — |
| `--ep-textarea-border-style` | `solid` | — |
| `--ep-textarea-border-width` | `var(--border-width--hairline)` | — |
| `--ep-textarea-error-border-color` | `var(--status-danger-border-color)` | error |

### Text

| Property | Default | State |
|---|---|---|
| `--ep-textarea-disabled-text-color` | `var(--text-color--disabled)` | disabled |
| `--ep-textarea-error-font-size` | `var(--font-size--small)` | error |
| `--ep-textarea-error-text-color` | `var(--status-danger-text-color)` | error |
| `--ep-textarea-font-size` | `var(--font-size--body)` | — |
| `--ep-textarea-label-inside-font-size` | `var(--font-size--xsmall)` | — |
| `--ep-textarea-label-inside-text-color` | `var(--text-color--subtle)` | — |
| `--ep-textarea-label-text-color` | `var(--text-color--loud)` | — |
| `--ep-textarea-line-height` | `var(--text-line-height--normal)` | — |
| `--ep-textarea-text-color` | `var(--text-color)` | — |

### Spacing

| Property | Default | State |
|---|---|---|
| `--ep-textarea-error-margin-block` | `0.5rem 0` | error |
| `--ep-textarea-label-inside-empty-padding-block-end` | `1.2rem` | — |
| `--ep-textarea-label-inside-empty-padding-block-start` | `1.3rem` | — |
| `--ep-textarea-label-inside-padding-block-start` | `0.7rem` | — |
| `--ep-textarea-label-margin-block` | `0 1rem` | — |
| `--ep-textarea-padding` | `var(--space--4) var(--space--5)` | — |

### Box

| Property | Default | State |
|---|---|---|
| `--ep-textarea-height` | `100%` | — |
| `--ep-textarea-label-inside-height` | `2rem` | — |
| `--ep-textarea-max-height` | `none` | — |
| `--ep-textarea-max-width` | `70rem` | — |
| `--ep-textarea-min-height` | `none` | — |
| `--ep-textarea-min-width` | `20rem` | — |
| `--ep-textarea-width` | `100%` | — |

### Layout

| Property | Default | State |
|---|---|---|
| `--ep-textarea-resize` | `both` | — |

## Component Code

```vue
<script setup lang="ts">
  import { computed, useId } from 'vue'

  import type { LabelPosition } from '../../types'
  import { autofillAttrs } from '../../utils/autofill'

  interface Props {
    /** Autofill is off unless this is set, e.g. `street-address`. */
    autocomplete?: string
    autofocus?: boolean
    /** Grows with its content. `rows` and `cols` are ignored; bound it with `--ep-textarea-min-height` and `--ep-textarea-max-height`. Falls back to the `rows` height in browsers without `field-sizing`. */
    autosize?: boolean
    cols?: number
    disabled?: boolean
    /** Shows the error border and marks the field invalid. Only needed for an error with no message. */
    error?: boolean
    /** Keeps space below the field for `errorMessage`, so the form doesn’t move when one appears. */
    errorEnabled?: boolean
    /** Shown below the field. Any text here puts the field in its error state, so leave it empty while the field is valid. */
    errorMessage?: string
    id?: string
    label?: string
    /** `inside` puts the label in the field, where it stands in for the placeholder until there is a value. `outside` puts it above. */
    labelPosition?: LabelPosition
    maxlength?: number
    minlength?: number
    name?: string
    /** Not shown while the label is inside the field. */
    placeholder?: string
    readonly?: boolean
    required?: boolean
    rows?: number
    spellcheck?: boolean
    wrap?: string
  }

  const {
    autocomplete = undefined,
    autofocus = false,
    autosize = false,
    cols = 20,
    disabled = false,
    error = false,
    errorEnabled = false,
    errorMessage = '',
    id = undefined,
    label = '',
    labelPosition = 'inside',
    maxlength = undefined,
    minlength = undefined,
    name = undefined,
    placeholder = undefined,
    readonly = false,
    required = false,
    rows = 2,
    spellcheck = false,
    wrap = 'soft',
  } = defineProps<Props>()

  const emit = defineEmits<{
    'update:modelValue': [value: string]
    focus: [event: FocusEvent]
    blur: [event: FocusEvent]
  }>()

  const modelValue = defineModel<string>({ default: '' })

  defineOptions({ name: 'EpTextarea' })

  const generatedId = useId()
  // Only a label or an error message refers to the id, so without one none is made up
  const computedId = computed(() =>
    id || (label || errorEnabled || errorMessage ? generatedId : undefined)
  )

  const labelInside = computed(() => !!label && labelPosition === 'inside')

  const hasError = computed(() => error || !!errorMessage)

  const classes = computed(() => ({
    'ep-textarea--autosize': autosize,
    'ep-textarea--error': hasError.value,
    'ep-textarea--label-inside': labelInside.value,
  }))

  // Points assistive tech at the message
  const errorAttrs = computed(() => ({
    'aria-invalid': hasError.value || undefined,
    'aria-describedby': errorMessage
      ? `${computedId.value}-error`
      : undefined,
  }))

  const onFocus = (event: FocusEvent): void => {
    emit('focus', event)
  }

  const onBlur = (event: FocusEvent): void => {
    emit('blur', event)
  }
</script>

<template>
  <div :class="['ep-textarea', classes]">
    <div class="ep-textarea__field">
      <label
        v-if="label"
        class="ep-textarea__label"
        :for="computedId"
      >
        {{ label }}
      </label>
      <!-- The blank placeholder is how the styles tell an empty field -->
      <textarea
        :id="computedId"
        v-model="modelValue"
        :name="name"
        :placeholder="labelInside ? ' ' : placeholder"
        :data-focus-ring="labelInside ? 'none' : undefined"
        :disabled="disabled"
        :required="required"
        :rows="rows"
        :cols="cols"
        :maxlength="maxlength"
        :minlength="minlength"
        :readonly="readonly"
        :autofocus="autofocus"
        :spellcheck="spellcheck"
        :wrap="wrap"
        v-bind="{ ...autofillAttrs(autocomplete), ...errorAttrs, ...$attrs }"
        @focus="onFocus"
        @blur="onBlur"
      />
    </div>
    <p
      v-if="errorEnabled || errorMessage"
      :id="`${computedId}-error`"
      class="ep-textarea__error-message"
    >
      {{ errorMessage || '\u00A0' }}
    </p>
  </div>
</template>

```

## Styles (SCSS)

```scss
.ep-textarea {
  // Box
  --ep-textarea-width: 100%;
  --ep-textarea-min-width: 20rem;
  --ep-textarea-max-width: 70rem;
  --ep-textarea-height: 100%;
  --ep-textarea-min-height: none;
  --ep-textarea-max-height: none;
  --ep-textarea-padding: var(--space--4) var(--space--5);
  --ep-textarea-resize: both;

  // Surface
  --ep-textarea-bg-color: var(--interface-foreground);
  --ep-textarea-autofill-shadow: inset 0 0 0 100vmax var(--ep-textarea-bg-color);

  // Border
  --ep-textarea-border-width: var(--border-width--hairline);
  --ep-textarea-border-style: solid;
  --ep-textarea-border-color: var(--border-color);
  --ep-textarea-border-radius: var(--border-radius--default);

  // Text
  --ep-textarea-text-color: var(--text-color);
  --ep-textarea-font-size: var(--font-size--body);
  --ep-textarea-line-height: var(--text-line-height--normal);

  // Label
  --ep-textarea-label-text-color: var(--text-color--loud);
  --ep-textarea-label-margin-block: 0 1rem;

  // The label inside the field (see .ep-textarea--label-inside)
  --ep-textarea-label-inside-height: 2rem;
  --ep-textarea-label-inside-empty-padding-block-start: 1.3rem;
  --ep-textarea-label-inside-empty-padding-block-end: 1.2rem;
  --ep-textarea-label-inside-text-color: var(--text-color--subtle);
  --ep-textarea-label-inside-font-size: var(--font-size--xsmall);
  --ep-textarea-label-inside-padding-block-start: 0.7rem;
  --ep-textarea-label-inside-transition: var(--duration--fast) var(--ease--out);
  --ep-textarea-disabled-text-color: var(--text-color--disabled);

  // Error
  --ep-textarea-error-text-color: var(--status-danger-text-color);
  --ep-textarea-error-border-color: var(--status-danger-border-color);
  --ep-textarea-error-margin-block: 0.5rem 0;
  --ep-textarea-error-font-size: var(--font-size--small);

  width: 100%;

  textarea {
    width: var(--ep-textarea-width);
    min-width: var(--ep-textarea-min-width);
    max-width: var(--ep-textarea-max-width);
    height: var(--ep-textarea-height);
    min-height: var(--ep-textarea-min-height);
    max-height: var(--ep-textarea-max-height);
    padding: var(--ep-textarea-padding);
    border-width: var(--ep-textarea-border-width);
    border-style: var(--ep-textarea-border-style);
    border-color: var(--ep-textarea-border-color);
    border-radius: var(--ep-textarea-border-radius);
    background-color: var(--ep-textarea-bg-color);
    color: var(--ep-textarea-text-color);
    font-size: var(--ep-textarea-font-size);
    line-height: var(--ep-textarea-line-height);
    resize: var(--ep-textarea-resize);

    // Browsers and 1Password force their own background on a filled field with
    // !important. An inset shadow paints over it, so the field keeps its color.
    &:is(:autofill, [data-com-onepassword-filled]) {
      box-shadow: var(--ep-textarea-autofill-shadow);
      -webkit-text-fill-color: var(--ep-textarea-text-color);
    }
  }
}

.ep-textarea__field {
  height: var(--ep-textarea-height);
}

.ep-textarea__label {
  display: block;
  color: var(--ep-textarea-label-text-color);
  margin-block: var(--ep-textarea-label-margin-block);
  user-select: none;
}

// The label sits inside the field: on the first line of an empty one, where a
// placeholder would be, and above the text once there is some. The first line
// moves down to make room and the bottom padding gives up as much, so the field
// keeps its height. The field wrapper draws the box here instead of the textarea,
// so the text scrolls below the label rather than under it. It can't follow a
// horizontal drag, so only the height is resizable.
.ep-textarea--label-inside {
  --ep-textarea-resize: vertical;
  // Text lines up with an xlarge input's, and one line of it is as tall.
  --ep-textarea-padding: 0.5rem var(--control-padding-inline--xlarge);
  --ep-textarea-font-size: var(--font-size--default);

  .ep-textarea__field {
    position: relative;
    width: var(--ep-textarea-width);
    min-width: var(--ep-textarea-min-width);
    max-width: var(--ep-textarea-max-width);
    border-width: var(--ep-textarea-border-width);
    border-style: var(--ep-textarea-border-style);
    border-color: var(--ep-textarea-border-color);
    border-radius: var(--ep-textarea-border-radius);
    background-color: var(--ep-textarea-bg-color);
    padding-block-start: var(--ep-textarea-label-inside-height);

    // The textarea's own ring is off (data-focus-ring="none").
    &:has(textarea:focus-visible) {
      outline: var(--focus-outline);
      outline-offset: var(--focus-outline-offset);
    }

    textarea {
      display: block;
      min-width: 0;
      max-width: none;
      border: 0;
      background-color: transparent;
      padding-block-start: 0;
    }

    // Covers the strip above the text, so a click there focuses the field.
    .ep-textarea__label {
      position: absolute;
      top: 0;
      overflow: hidden;
      padding: var(--ep-textarea-padding);
      color: var(--ep-textarea-label-inside-text-color);
      cursor: text;
      font-size: var(--ep-textarea-label-inside-font-size);
      inset-inline: 0;
      line-height: var(--text-line-height--tight);
      margin-block: 0;
      padding-block: var(--ep-textarea-label-inside-padding-block-start) 0;
      text-overflow: ellipsis;
      transition: var(--ep-textarea-label-inside-transition);
      transition-property: padding, font-size;
      white-space: nowrap;
    }

    &:has(textarea:placeholder-shown:not(:autofill)) {
      padding-block-start: var(--ep-textarea-label-inside-empty-padding-block-start);

      textarea {
        padding-block-end: var(--ep-textarea-label-inside-empty-padding-block-end);
      }

      .ep-textarea__label {
        font-size: var(--ep-textarea-font-size);
        line-height: var(--ep-textarea-line-height);
        padding-block-start: var(--ep-textarea-label-inside-empty-padding-block-start);
      }
    }

    &:has(textarea:disabled) .ep-textarea__label {
      color: var(--ep-textarea-disabled-text-color);
      cursor: default;
    }
  }
}

.ep-textarea--error {
  textarea,
  .ep-textarea__field {
    border-color: var(--ep-textarea-error-border-color);
  }

  textarea:focus-visible,
  .ep-textarea__field:has(textarea:focus-visible) {
    outline-color: var(--ep-textarea-error-border-color);
  }
}

.ep-textarea__error-message {
  color: var(--ep-textarea-error-text-color);
  font-size: var(--ep-textarea-error-font-size);
  margin-block: var(--ep-textarea-error-margin-block);
}

// Height follows the content, starting at one line. rows and cols are ignored
// in this mode, so any floor or ceiling comes from min-height and max-height
// (border-box, so both include the padding). Dragging the resize
// handle writes an inline height that stops the growth, hence resize: none.
// Browsers without field-sizing skip the whole block and keep the rows height.
@supports (field-sizing: content) {
  .ep-textarea--autosize {
    --ep-textarea-height: auto;
    --ep-textarea-resize: none;

    textarea {
      field-sizing: content;
    }
  }
}

```