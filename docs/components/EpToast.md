# EpToast



## Props
| Name | Description | Type | Default |
|------|-------------|------|---------|
| `ariaLabel` | Accessible name for the toast region. | `string` | `-` |
| `dismissible` | Shows a dismiss button in the header. | `boolean` | `-` |
| `dismissLabel` | Accessible name for the dismiss button. | `string` | `-` |
| `duration` | Milliseconds before the toast closes itself. 0 keeps it open. Paused while hovered or focused. | `number` | `-` |
| `placement` | Which corner or edge of the viewport the toast sits in. | `ToastPlacement` | `-` |

## Slots
| Name | Description |
|------|-------------|
| `header` | Title row |
| `default` | Toast content |
| `actions` | Buttons, end-aligned |


::: info
This component does not use events.
:::

## CSS Custom Properties

Set any of these with a selector that matches `.ep-toast` itself. The published
stylesheet is wrapped in a cascade layer, so a plain selector in your own CSS wins —
no `!important`, no `:deep()`, no need to out-specify.

Target the component's own element, not an ancestor: the component declares these
defaults on its root class, and a declaration on the element beats an inherited one.

```css
.my-app .ep-toast {
  --ep-toast-actions-gap: /* … */;
}
```

### Spacing

| Property | Default | State |
|---|---|---|
| `--ep-toast-actions-gap` | `var(--space--2)` | — |
| `--ep-toast-body-gap` | `var(--space--3)` | — |
| `--ep-toast-gap` | `var(--space--3)` | — |
| `--ep-toast-header-gap` | `var(--space--3)` | — |
| `--ep-toast-padding` | `var(--space--4)` | — |

### Surface

| Property | Default | State |
|---|---|---|
| `--ep-toast-bg-color` | `var(--interface-surface)` | — |

### Border

| Property | Default | State |
|---|---|---|
| `--ep-toast-border-color` | `var(--border-color)` | — |
| `--ep-toast-border-radius` | `var(--border-radius--large)` | — |
| `--ep-toast-border-style` | `solid` | — |
| `--ep-toast-border-width` | `var(--border-width--hairline)` | — |

### Layout

| Property | Default | State |
|---|---|---|
| `--ep-toast-bottom` | `var(--ep-toast-offset)` | — |
| `--ep-toast-left` | `auto` | — |
| `--ep-toast-offset` | `var(--space--5)` | — |
| `--ep-toast-right` | `var(--ep-toast-offset)` | — |
| `--ep-toast-top` | `auto` | — |
| `--ep-toast-z-index` | `var(--z-index--fixed)` | — |

### Text

| Property | Default | State |
|---|---|---|
| `--ep-toast-header-font-variation-settings` | `var(--font-weight--semi-bold)` | — |
| `--ep-toast-text-color` | `var(--text-color)` | — |

### Box

| Property | Default | State |
|---|---|---|
| `--ep-toast-max-height` | `calc(100dvh - var(--space--5) * 2)` | — |
| `--ep-toast-width` | `min(36rem, calc(100vw - var(--space--5) * 2))` | — |

### Effect

| Property | Default | State |
|---|---|---|
| `--ep-toast-shadow` | `var(--shadow--dropdown)` | — |
| `--ep-toast-transition` | `opacity var(--duration--default) var(--ease--out), translate var(--duration--default) var(--ease--out), display var(--duration--default) allow-discrete, overlay var(--duration--default) allow-discrete` | — |
| `--ep-toast-translate-x` | `0` | — |
| `--ep-toast-translate-y` | `var(--space--3)` | — |

## Component Code

```vue
<script setup lang="ts">
  import Cancel01 from '@ericpitcock/epicenter-icons-vue/Cancel01'
  import { onBeforeUnmount, watch } from 'vue'

  import EpButton from '../button/EpButton.vue'

  type ToastPlacement =
    | 'top-start'
    | 'top-center'
    | 'top-end'
    | 'bottom-start'
    | 'bottom-center'
    | 'bottom-end'

  interface Props {
    /** Accessible name for the toast region. */
    ariaLabel?: string
    /** Shows a dismiss button in the header. */
    dismissible?: boolean
    /** Accessible name for the dismiss button. */
    dismissLabel?: string
    /** Milliseconds before the toast closes itself. 0 keeps it open. Paused while hovered or focused. */
    duration?: number
    /** Which corner or edge of the viewport the toast sits in. */
    placement?: ToastPlacement
  }

  const {
    ariaLabel = undefined,
    dismissLabel = 'Dismiss',
    dismissible = true,
    duration = 0,
    placement = 'bottom-end',
  } = defineProps<Props>()

  const model = defineModel<boolean>({ default: false })

  // A Teleport root has no element for attributes to fall through to, so class
  // and style are bound to the toast itself.
  defineOptions({ name: 'EpToast', inheritAttrs: false })

  let timer: ReturnType<typeof setTimeout> | undefined
  let remaining = 0
  let startedAt = 0
  let hovered = false
  let focused = false

  const clearTimer = (): void => {
    clearTimeout(timer)
    timer = undefined
  }

  const onDismiss = (): void => {
    clearTimer()
    model.value = false
  }

  const startTimer = (ms: number): void => {
    clearTimer()
    if (!model.value || duration <= 0) return

    remaining = ms
    startedAt = Date.now()
    timer = setTimeout(onDismiss, ms)
  }

  watch(
    () => [model.value, duration] as const,
    ([open]) => {
      if (open) {
        startTimer(duration)
      } else {
        clearTimer()
        hovered = false
        focused = false
      }
    },
    { immediate: true }
  )

  // A toast that vanishes while someone is reading it, or while focus is on
  // its button, fails them. Hover and focus hold the clock; leaving resumes it
  // with what was left, floored so it never disappears the instant you leave.
  const onPause = (): void => {
    if (timer === undefined) return

    clearTimer()
    remaining -= Date.now() - startedAt
  }

  const onResume = (): void => {
    if (timer !== undefined || !model.value || duration <= 0) return

    startTimer(Math.max(remaining, 1000))
  }

  // Hover and focus are tracked apart so that the pointer leaving does not
  // restart the clock while focus is still inside, and the reverse.
  const onPointerEnter = (): void => {
    hovered = true
    onPause()
  }

  const onPointerLeave = (): void => {
    hovered = false
    if (!focused) onResume()
  }

  const onFocusIn = (): void => {
    focused = true
    onPause()
  }

  const onFocusOut = (event: FocusEvent): void => {
    const toast = event.currentTarget as HTMLElement
    // Focus moving between the toast's own buttons is still inside it
    if (toast.contains(event.relatedTarget as Node | null)) return

    focused = false
    if (!hovered) onResume()
  }

  onBeforeUnmount(clearTimer)
</script>

<template>
  <Teleport to="body">
    <section
      v-bind="$attrs"
      :class="[
        'ep-toast',
        `ep-toast--${placement}`,
        { 'ep-toast--open': model },
      ]"
      role="status"
      aria-live="polite"
      :aria-label="ariaLabel"
      @pointerenter="onPointerEnter"
      @pointerleave="onPointerLeave"
      @focusin="onFocusIn"
      @focusout="onFocusOut"
    >
      <header
        v-if="$slots.header || dismissible"
        class="ep-toast__header"
      >
        <div class="ep-toast__title">
          <!-- @slot Title row -->
          <slot name="header" />
        </div>
        <ep-button
          v-if="dismissible"
          class="ep-button-var--ghost"
          size="small"
          :aria-label="dismissLabel"
          :title="dismissLabel"
          @click="onDismiss"
        >
          <template #icon-left>
            <cancel01 />
          </template>
        </ep-button>
      </header>
      <div
        v-if="$slots.default"
        class="ep-toast__body"
      >
        <!-- @slot Toast content -->
        <slot />
      </div>
      <footer
        v-if="$slots.actions"
        class="ep-toast__actions"
      >
        <!-- @slot Buttons, end-aligned -->
        <slot name="actions" />
      </footer>
    </section>
  </Teleport>
</template>

```

## Styles (SCSS)

```scss
.ep-toast {
  // Box
  --ep-toast-width: min(36rem, calc(100vw - var(--space--5) * 2));
  --ep-toast-max-height: calc(100dvh - var(--space--5) * 2);
  --ep-toast-padding: var(--space--4);
  --ep-toast-gap: var(--space--3);

  // Placement. Modifier classes move the toast between corners by reassigning
  // these; the offset is the gap to the viewport edge.
  --ep-toast-offset: var(--space--5);
  --ep-toast-top: auto;
  --ep-toast-right: var(--ep-toast-offset);
  --ep-toast-bottom: var(--ep-toast-offset);
  --ep-toast-left: auto;
  --ep-toast-z-index: var(--z-index--fixed);

  // Surface
  --ep-toast-bg-color: var(--interface-surface);
  --ep-toast-text-color: var(--text-color);
  --ep-toast-shadow: var(--shadow--dropdown);

  // Border
  --ep-toast-border-width: var(--border-width--hairline);
  --ep-toast-border-style: solid;
  --ep-toast-border-color: var(--border-color);
  --ep-toast-border-radius: var(--border-radius--large);

  // Motion. The toast enters from translate-y toward its edge and fades.
  --ep-toast-translate-x: 0;
  --ep-toast-translate-y: var(--space--3);
  --ep-toast-transition:
    opacity var(--duration--default) var(--ease--out),
    translate var(--duration--default) var(--ease--out),
    display var(--duration--default) allow-discrete,
    overlay var(--duration--default) allow-discrete;

  // Parts
  --ep-toast-header-gap: var(--space--3);
  --ep-toast-header-font-variation-settings: var(--font-weight--semi-bold);
  --ep-toast-body-gap: var(--space--3);
  --ep-toast-actions-gap: var(--space--2);

  position: fixed;
  z-index: var(--ep-toast-z-index);
  top: var(--ep-toast-top);
  right: var(--ep-toast-right);
  bottom: var(--ep-toast-bottom);
  left: var(--ep-toast-left);
  display: none;
  width: var(--ep-toast-width);
  max-height: var(--ep-toast-max-height);
  flex-direction: column;
  padding: var(--ep-toast-padding);
  border-width: var(--ep-toast-border-width);
  border-style: var(--ep-toast-border-style);
  border-color: var(--ep-toast-border-color);
  border-radius: var(--ep-toast-border-radius);
  background: var(--ep-toast-bg-color);
  box-shadow: var(--ep-toast-shadow);
  color: var(--ep-toast-text-color);
  gap: var(--ep-toast-gap);
  opacity: 0;
  transition: var(--ep-toast-transition);
  translate: var(--ep-toast-translate-x) var(--ep-toast-translate-y);

  // The element stays mounted while closed so its live region exists before
  // anything is announced into it; open/closed is display, animated with
  // allow-discrete so the exit runs too.
  &--open {
    display: flex;
    opacity: 1;
    translate: var(--ep-toast-translate-x) 0;

    @starting-style {
      opacity: 0;
      translate: var(--ep-toast-translate-x) var(--ep-toast-translate-y);
    }
  }

  &--top-start,
  &--top-center,
  &--top-end {
    --ep-toast-top: var(--ep-toast-offset);
    --ep-toast-bottom: auto;
    --ep-toast-translate-y: calc(var(--space--3) * -1);
  }

  &--top-start,
  &--bottom-start {
    --ep-toast-right: auto;
    --ep-toast-left: var(--ep-toast-offset);
  }

  &--top-center,
  &--bottom-center {
    --ep-toast-right: auto;
    --ep-toast-left: 50%;
    --ep-toast-translate-x: -50%;
  }

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--ep-toast-header-gap);
  }

  &__title {
    min-width: 0;
    flex: 1;
    font-variation-settings: var(--ep-toast-header-font-variation-settings);
  }

  &__body {
    display: flex;
    overflow: auto;
    min-height: 0;
    flex-direction: column;
    gap: var(--ep-toast-body-gap);
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: var(--ep-toast-actions-gap);
  }
}

```