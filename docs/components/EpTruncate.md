# EpTruncate



## Props
| Name | Description | Type | Default |
|------|-------------|------|---------|
| `fade` | Fade the text out where it is cut instead of showing an ellipsis. | `boolean` | `-` |
| `focusable` | Make truncated text a tab stop. Turn off in dense tables, links, and buttons; the tooltip is then hover only. | `boolean` | `-` |
| `position` | Where the text is cut. `middle` keeps the last characters visible. | `union` | `-` |
| `tailLength` | How many characters `middle` keeps at the end. | `number` | `-` |
| `text` | The full string. Shown in the tooltip when it does not fit. | `string` | `-` |
| `tooltipDelay` | Delay in milliseconds before the tooltip shows. | `number` | `-` |
| `tooltipPosition` | Position of the tooltip relative to the text. | `TooltipPosition` | `-` |

## Events
| Name    | Description                 | Payload    |
|---------|-----------------------------|------------|
| `overflow-change` | The text started or stopped being truncated. | - |


::: info
This component does not use slots.
:::

## CSS Custom Properties

Set any of these with a selector that matches `.ep-truncate` itself. The published
stylesheet is wrapped in a cascade layer, so a plain selector in your own CSS wins —
no `!important`, no `:deep()`, no need to out-specify.

Target the component's own element, not an ancestor: the component declares these
defaults on its root class, and a declaration on the element beats an inherited one.

```css
.my-app .ep-truncate {
  --ep-truncate-fade-width: /* … */;
}
```

### Box

| Property | Default | State |
|---|---|---|
| `--ep-truncate-fade-width` | `3rem` | — |
| `--ep-truncate-label-min-width` | `2ch` | — |

## Component Code

```vue
<script setup lang="ts">
  import { computed, useTemplateRef, watch } from 'vue'

  import { useOverflow } from '../../composables/useOverflow'
  import { getTail } from '../../utils/truncate'
  import EpTooltip from '../tooltip/EpTooltip.vue'

  type TooltipPosition =
    | 'top left'
    | 'top center'
    | 'top right'
    | 'right top'
    | 'right center'
    | 'right bottom'
    | 'bottom left'
    | 'bottom center'
    | 'bottom right'
    | 'left top'
    | 'left center'
    | 'left bottom'

  interface Props {
    /** Fade the text out where it is cut instead of showing an ellipsis. */
    fade?: boolean
    /** Make truncated text a tab stop. Turn off in dense tables, links, and buttons; the tooltip is then hover only. */
    focusable?: boolean
    /** Where the text is cut. `middle` keeps the last characters visible. */
    position?: 'end' | 'middle'
    /** How many characters `middle` keeps at the end. */
    tailLength?: number
    /** The full string. Shown in the tooltip when it does not fit. */
    text: string
    /** Delay in milliseconds before the tooltip shows. */
    tooltipDelay?: number
    /** Position of the tooltip relative to the text. */
    tooltipPosition?: TooltipPosition
  }

  const {
    fade = false,
    focusable = true,
    position = 'end',
    tailLength = 8,
    text,
    tooltipDelay = 150,
    tooltipPosition = 'top left',
  } = defineProps<Props>()

  const emit = defineEmits<{
    /** The text started or stopped being truncated. */
    'overflow-change': [truncated: boolean]
  }>()

  // Renders a `div`, so it cannot go inside a `<p>`.
  defineOptions({ name: 'EpTruncate' })

  const textRef = useTemplateRef<HTMLSpanElement>('textElement')

  // Measured on the outer element. The label inside it shrinks to make room for
  // the tail, so measured on its own it would stay truncated once it had been.
  const truncated = useOverflow(textRef)

  const tail = computed(() => {
    if (position !== 'middle' || !truncated.value) return undefined
    return getTail(text, tailLength)
  })

  const classes = computed(() => ({
    'ep-truncate--fade': fade,
    'ep-truncate--truncated': truncated.value,
  }))

  watch(truncated, value => emit('overflow-change', value))
</script>

<template>
  <ep-tooltip
    :class="['ep-truncate', classes]"
    :delay="tooltipDelay"
    :disabled="!truncated"
    open-on-focus
    :position="tooltipPosition"
  >
    <!-- Hidden from assistive technology: it only repeats the text, which is
         always complete in the DOM. -->
    <template
      v-if="truncated"
      #tooltip
    >
      <span aria-hidden="true">{{ text }}</span>
    </template>
    <span
      ref="textElement"
      class="ep-truncate__text"
      :data-tail="tail"
      :tabindex="truncated && focusable ? 0 : undefined"
    ><span class="ep-truncate__label">{{ text }}</span></span>
  </ep-tooltip>
</template>

```

## Styles (SCSS)

```scss
// The root is an EpTooltip wrapper, so this file has to come after _tooltip.scss
// for its `display` to win.
.ep-truncate {
  --ep-truncate-fade-width: 3rem;
  // Keeps the start of the text in view when the tail nearly fills the box.
  --ep-truncate-label-min-width: 2ch;

  display: block;
  min-width: 0;
  max-width: 100%;

  // Flex so that the tail, when there is one, sits after the shrinking label.
  // The string itself is never split: the tail is generated content that
  // repeats its last characters, and the label's ellipsis hides the originals.
  // Copy, find in page, and screen readers all get the string once, whole.
  &__text {
    display: flex;
    overflow: hidden;

    &[data-tail]::after {
      flex: none;
      content: attr(data-tail);
      // Same again with empty alternative text, so it is not announced.
      content: attr(data-tail) / '';
      white-space: pre;
    }

    &[data-tail] > .ep-truncate__label {
      min-width: var(--ep-truncate-label-min-width);
    }
  }

  &__label {
    overflow: hidden;
    min-width: 0;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  // A mask on the label rather than on the focusable element around it, whose
  // focus ring it would hide.
  &--fade.ep-truncate--truncated &__label {
    mask-image: linear-gradient(to left, transparent, currentcolor var(--ep-truncate-fade-width));
    text-overflow: clip;

    &:dir(rtl) {
      mask-image: linear-gradient(to right, transparent, currentcolor var(--ep-truncate-fade-width));
    }
  }
}

```