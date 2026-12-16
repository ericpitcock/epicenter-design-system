# EpTooltip



## Props
| Name | Description | Type | Default |
|------|-------------|------|---------|
| `delay` | Delay in milliseconds before showing the tooltip on hover. | `number` | `-` |
| `disabled` | Whether the tooltip is disabled. | `boolean` | `-` |
| `dismissOnClick` | Whether to dismiss the tooltip when clicked. | `boolean` | `-` |
| `openOnFocus` | Also open on keyboard focus, close on Escape, and stay open while the pointer is on the tooltip. | `boolean` | `-` |
| `position` | Position of the tooltip relative to the trigger element. | `TooltipPosition` | `-` |

## Slots
| Name | Description |
|------|-------------|
| `tooltip` | Tooltip content to display on hover |
| `default` | Trigger element that shows the tooltip on hover |


::: info
This component does not use events.
:::

## CSS Custom Properties

Set any of these with a selector that matches `.ep-tooltip-wrapper` itself. The published
stylesheet is wrapped in a cascade layer, so a plain selector in your own CSS wins —
no `!important`, no `:deep()`, no need to out-specify.

Target the component's own element, not an ancestor: the component declares these
defaults on its root class, and a declaration on the element beats an inherited one.

```css
.my-app .ep-tooltip-wrapper {
  --ep-tooltip-bg-color: /* … */;
}
```

### Surface

| Property | Default | State |
|---|---|---|
| `--ep-tooltip-bg-color` | `var(--interface-overlay)` | — |

### Border

| Property | Default | State |
|---|---|---|
| `--ep-tooltip-border-radius` | `var(--border-radius--default)` | — |

### Effect

| Property | Default | State |
|---|---|---|
| `--ep-tooltip-box-shadow` | `var(--shadow--tooltip)` | — |
| `--ep-tooltip-duration` | `var(--duration--default)` | — |
| `--ep-tooltip-transition` | `opacity var(--ep-tooltip-duration) ease` | — |

### Text

| Property | Default | State |
|---|---|---|
| `--ep-tooltip-font-size` | `var(--font-size--small)` | — |
| `--ep-tooltip-font-variation-settings` | `var(--font-weight--regular)` | — |
| `--ep-tooltip-text-color` | `var(--text-color)` | — |

### Box

| Property | Default | State |
|---|---|---|
| `--ep-tooltip-max-width` | `min(36rem, 100vw - 2rem)` | — |

### Layout

| Property | Default | State |
|---|---|---|
| `--ep-tooltip-offset` | `0.5rem` | — |
| `--ep-tooltip-offset-x` | `0rem` | — |
| `--ep-tooltip-offset-y` | `0rem` | — |
| `--ep-tooltip-position-area` | `top span-all` | — |
| `--ep-tooltip-position-try-fallbacks` | `flip-block, flip-inline, flip-block flip-inline` | — |

### Spacing

| Property | Default | State |
|---|---|---|
| `--ep-tooltip-padding` | `1rem` | — |

## Component Code

```vue
<script setup lang="ts">
  import { computed, onBeforeUnmount, useTemplateRef, watch } from 'vue'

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
    /** Delay in milliseconds before showing the tooltip on hover. */
    delay?: number
    /** Whether the tooltip is disabled. */
    disabled?: boolean
    /** Whether to dismiss the tooltip when clicked. */
    dismissOnClick?: boolean
    /** Also open on keyboard focus, close on Escape, and stay open while the pointer is on the tooltip. */
    openOnFocus?: boolean
    /** Position of the tooltip relative to the trigger element. */
    position?: TooltipPosition
  }

  const {
    delay = 0,
    disabled = false,
    dismissOnClick = false,
    openOnFocus = false,
    position = 'top center',
  } = defineProps<Props>()

  defineOptions({ name: 'EpTooltip' })

  // Long enough for the pointer to cross the gap onto the bubble.
  const HIDE_GRACE = 100

  const wrapperRef = useTemplateRef<HTMLDivElement>('wrapper')
  const bubbleRef = useTemplateRef<HTMLDivElement>('bubble')

  let showTimer: ReturnType<typeof setTimeout> | undefined
  let hideTimer: ReturnType<typeof setTimeout> | undefined

  const clearTimers = (): void => {
    clearTimeout(showTimer)
    clearTimeout(hideTimer)
  }

  const onEscape = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') hideTooltip()
  }

  const showTooltip = (): void => {
    clearTimers()
    if (disabled) return
    showTimer = setTimeout(() => {
      const bubble = bubbleRef.value
      if (!bubble || bubble.matches(':popover-open')) return
      bubble.showPopover()
      if (openOnFocus) document.addEventListener('keydown', onEscape)
    }, delay)
  }

  const hideTooltip = (): void => {
    clearTimers()
    document.removeEventListener('keydown', onEscape)
    const bubble = bubbleRef.value
    if (bubble?.matches(':popover-open')) bubble.hidePopover()
  }

  const onMouseleave = (): void => {
    if (!openOnFocus) {
      hideTooltip()
      return
    }
    // Keyboard focus keeps the tooltip open on its own.
    if (wrapperRef.value?.querySelector(':focus-visible')) return
    clearTimers()
    hideTimer = setTimeout(hideTooltip, HIDE_GRACE)
  }

  const onFocusin = (event: FocusEvent): void => {
    if (!openOnFocus) return
    if ((event.target as Element).matches(':focus-visible')) showTooltip()
  }

  const onFocusout = (): void => {
    if (!openOnFocus || wrapperRef.value?.matches(':hover')) return
    hideTooltip()
  }

  // The tooltip may stop applying while it is open, e.g. when truncated text
  // gains enough room to fit.
  watch(() => disabled, isDisabled => {
    if (isDisabled) hideTooltip()
  })

  onBeforeUnmount(() => {
    clearTimers()
    document.removeEventListener('keydown', onEscape)
  })

  const onClick = (): void => {
    if (dismissOnClick) {
      hideTooltip()
    }
  }

  const positionClass = computed(() => {
    return `ep-tooltip--${position.replace(' ', '-')}`
  })
</script>

<template>
  <div
    ref="wrapper"
    class="ep-tooltip-wrapper"
    @mouseenter="showTooltip"
    @mouseleave="onMouseleave"
    @focusin="onFocusin"
    @focusout="onFocusout"
    @click="onClick"
  >
    <!--
      `manual`, not `auto`: showing an auto popover closes every other one, so a
      tooltip would shut an open dropdown.
    -->
    <div
      ref="bubble"
      popover="manual"
      :class="['ep-tooltip', positionClass]"
    >
      <!-- @slot Tooltip content to display on hover -->
      <slot name="tooltip" />
    </div>
    <!-- @slot Trigger element that shows the tooltip on hover -->
    <slot />
  </div>
</template>

```

## Styles (SCSS)

```scss
// @block tooltip
// @root .ep-tooltip-wrapper
.ep-tooltip-wrapper {
  --ep-tooltip-padding: 1rem;
  --ep-tooltip-bg-color: var(--interface-overlay);
  --ep-tooltip-text-color: var(--text-color);
  --ep-tooltip-border-radius: var(--border-radius--default);
  --ep-tooltip-font-size: var(--font-size--small);

  // The bubble is its own surface, so it sets its own weight rather than
  // inheriting the trigger's. Without this a tooltip on a table header or any
  // other bold element came out bold.
  --ep-tooltip-font-variation-settings: var(--font-weight--regular);

  // --shadow--tooltip has existed since the shadow scale was written and was
  // wired to nothing, so a tooltip had no edge at all: --interface-overlay sits
  // two steps from --interface-surface in both themes, and with no border and
  // no shadow the bubble read as text printed onto whatever was behind it.
  --ep-tooltip-box-shadow: var(--shadow--tooltip);
  --ep-tooltip-duration: var(--duration--default);
  --ep-tooltip-transition: opacity var(--ep-tooltip-duration) ease;

  // A tooltip wraps once it reaches this width, so a sentence or a long string
  // reads as a block rather than one line running off the screen.
  --ep-tooltip-max-width: min(36rem, 100vw - 2rem);

  // Gap between the tooltip and its trigger.
  --ep-tooltip-offset: 0.5rem;

  // Consumer nudge on either axis, on top of the placement.
  --ep-tooltip-offset-x: 0rem;
  --ep-tooltip-offset-y: 0rem;

  // Which side of the trigger, and how it lines up along that side. Set by the
  // placement modifiers below.
  --ep-tooltip-position-area: top span-all;
  --ep-tooltip-position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline;

  position: relative;
  display: inline-block;
  anchor-name: --ep-tooltip-anchor;
  anchor-scope: --ep-tooltip-anchor;
}

// The bubble is a [popover]: it renders in the top layer, so no ancestor's
// overflow clips it and it needs no z-index, and it is anchor-positioned back
// onto the wrapper. Idle, it is `display: none` and adds nothing to a scroll
// container's overflow.
.ep-tooltip {
  // position must be declared here, not inherited from the UA [popover] sheet:
  // Safari only applies the UA position while the popover is open, so during
  // the close fade the bubble would fall into normal flow and shove the layout.
  position: fixed;
  // overflow/border/margin/inset reset the UA [popover] sheet.
  overflow: visible;
  width: max-content;
  max-width: var(--ep-tooltip-max-width);
  padding: var(--ep-tooltip-padding);
  border: 0;
  border-radius: var(--ep-tooltip-border-radius);
  margin: 0;
  background-color: var(--ep-tooltip-bg-color);
  box-shadow: var(--ep-tooltip-box-shadow);
  color: var(--ep-tooltip-text-color);
  font-size: var(--ep-tooltip-font-size);
  font-variation-settings: var(--ep-tooltip-font-variation-settings);
  inset: auto;
  opacity: 0;
  // IDs and URLs have nowhere to break, so let them break anywhere.
  overflow-wrap: anywhere;
  position-anchor: --ep-tooltip-anchor;
  position-area: var(--ep-tooltip-position-area);
  position-try-fallbacks: var(--ep-tooltip-position-try-fallbacks);
  text-align: start;
  transform: translate(var(--ep-tooltip-offset-x), var(--ep-tooltip-offset-y));
  transition:
    var(--ep-tooltip-transition),
    display var(--ep-tooltip-duration) allow-discrete,
    overlay var(--ep-tooltip-duration) allow-discrete;
  white-space: normal;

  // Content can be removed while the bubble is still fading out. Without it
  // there is only a padded square left to look at.
  &:empty {
    visibility: hidden;
  }

  &:popover-open {
    opacity: 1;

    // An element that was not being rendered has no previous value to
    // transition from, so without a starting style it would appear at full
    // opacity on the first show.
    @starting-style {
      opacity: 0;
    }

    // Safari (detectable as no `overlay` support) blanks a popover for a frame
    // at the end of its entry transition. `none` here makes only the entry
    // instant. See the same rule in _dropdown.scss.
    @supports not (overlay: auto) {
      transition: none;
    }
  }

  // Main axis — which side of the trigger the tooltip sits on. The gap is a
  // margin rather than a transform because position-try mirrors margins, so it
  // stays between bubble and trigger when the bubble flips.
  &--top-left,
  &--top-center,
  &--top-right {
    margin-bottom: var(--ep-tooltip-offset);
  }

  &--bottom-left,
  &--bottom-center,
  &--bottom-right {
    margin-top: var(--ep-tooltip-offset);
  }

  &--left-top,
  &--left-center,
  &--left-bottom {
    margin-right: var(--ep-tooltip-offset);
  }

  &--right-top,
  &--right-center,
  &--right-bottom {
    margin-left: var(--ep-tooltip-offset);
  }

  // Cross axis. `top left` lines up the left edges and extends right, so it
  // spans right; the others follow the same way.
  &--top-left {
    --ep-tooltip-position-area: top span-right;
  }

  &--top-center {
    --ep-tooltip-position-area: top span-all;
  }

  &--top-right {
    --ep-tooltip-position-area: top span-left;
  }

  &--bottom-left {
    --ep-tooltip-position-area: bottom span-right;
  }

  &--bottom-center {
    --ep-tooltip-position-area: bottom span-all;
  }

  &--bottom-right {
    --ep-tooltip-position-area: bottom span-left;
  }

  &--left-top {
    --ep-tooltip-position-area: left span-bottom;
  }

  &--left-center {
    --ep-tooltip-position-area: left span-all;
  }

  &--left-bottom {
    --ep-tooltip-position-area: left span-top;
  }

  &--right-top {
    --ep-tooltip-position-area: right span-bottom;
  }

  &--right-center {
    --ep-tooltip-position-area: right span-all;
  }

  &--right-bottom {
    --ep-tooltip-position-area: right span-top;
  }
}

```