# EpOverlay



## Props
| Name | Description | Type | Default |
|------|-------------|------|---------|
| `backdropClose` | - | `boolean` | `-` |
| `type` | - | `OverlayType` | `-` |

## Slots
| Name | Description |
|------|-------------|
| `header` | Title row, e.g. an &lt;h2&gt; |
| `default` | Content to display inside the overlay dialog |
| `footer` | Action row, end-aligned |


::: info
This component does not use events.
:::

## CSS Custom Properties

Set any of these with a selector that matches `.ep-dialog` itself. The published
stylesheet is wrapped in a cascade layer, so a plain selector in your own CSS wins —
no `!important`, no `:deep()`, no need to out-specify.

Target the component's own element, not an ancestor: the component declares these
defaults on its root class, and a declaration on the element beats an inherited one.

```css
.my-app .ep-dialog {
  --ep-overlay-backdrop-bg-color: /* … */;
}
```

### Surface

| Property | Default | State |
|---|---|---|
| `--ep-overlay-backdrop-bg-color` | `var(--overlay-color)` | — |
| `--ep-overlay-bg-color` | `var(--interface-surface)` | — |

### Border

| Property | Default | State |
|---|---|---|
| `--ep-overlay-border-color` | `var(--border-color)` | — |
| `--ep-overlay-border-radius` | `var(--border-radius--large)` | — |
| `--ep-overlay-border-style` | `solid` | — |
| `--ep-overlay-border-width` | `var(--border-width--hairline)` | — |

### Layout

| Property | Default | State |
|---|---|---|
| `--ep-overlay-bottom` | `auto` | — |
| `--ep-overlay-left` | `50%` | — |
| `--ep-overlay-right` | `auto` | — |
| `--ep-overlay-top` | `50%` | — |

### Spacing

| Property | Default | State |
|---|---|---|
| `--ep-overlay-footer-gap` | `var(--space--3)` | — |
| `--ep-overlay-gap` | `var(--space--5)` | — |
| `--ep-overlay-padding` | `var(--space--6)` | — |

### Text

| Property | Default | State |
|---|---|---|
| `--ep-overlay-header-font-size` | `var(--font-size--large)` | — |
| `--ep-overlay-header-font-variation-settings` | `var(--font-weight--semi-bold)` | — |
| `--ep-overlay-text-color` | `var(--text-color)` | — |

### Box

| Property | Default | State |
|---|---|---|
| `--ep-overlay-max-height` | `calc(100dvh - var(--space--8))` | — |
| `--ep-overlay-width` | `min(48rem, calc(100vw - var(--space--8)))` | — |

### Effect

| Property | Default | State |
|---|---|---|
| `--ep-overlay-shadow` | `var(--shadow--modal)` | — |
| `--ep-overlay-translate-x` | `-50%` | — |
| `--ep-overlay-translate-y` | `-50%` | — |

## Component Code

```vue
<script setup lang="ts">
  import { onMounted, onUpdated, ref, useId, useTemplateRef } from 'vue'

  type OverlayType = 'modal' | 'toast'

  interface Props {
    backdropClose?: boolean
    type?: OverlayType
  }

  const {
    backdropClose = true,
    type = 'modal',
  } = defineProps<Props>()

  const modelValue = defineModel<boolean>({ default: false })

  // The root is a Teleport, which cannot take attributes, so they are passed
  // to the <dialog> by hand — that is where aria-label and friends belong.
  defineOptions({ name: 'EpOverlay', inheritAttrs: false })

  // A header names the dialog for assistive tech, so a titled dialog is
  // announced by its title without the consumer wiring aria-labelledby.
  const headerId = `ep-dialog-header-${useId()}`

  const dialog = useTemplateRef<HTMLDialogElement>('dialog')
  const lastOpenState = ref<boolean | null>(null)

  const syncDialogState = (): void => {
    if (!dialog.value) return

    if (lastOpenState.value === modelValue.value) return

    lastOpenState.value = modelValue.value

    if (modelValue.value) {
      if (type === 'modal') {
        dialog.value.showModal()
      } else {
        dialog.value.show()
      }
    } else {
      dialog.value.close()
    }
  }

  onMounted(syncDialogState)
  onUpdated(syncDialogState)

  const onBackdropClick = (): void => {
    if (!backdropClose) return

    dialog.value?.close()
  }

  // Every way a dialog can close funnels through here: Escape (the browser
  // closes a modal natively), a backdrop click, or a `method="dialog"` form.
  // Without it the model stayed `true` after Escape, so setting it `true`
  // again changed nothing and the dialog could never be reopened.
  const onClose = (): void => {
    lastOpenState.value = false
    modelValue.value = false
  }

  /*
   * The dialog is teleported to the body, as the React component's portal does
   * — not to `#app`.
   *
   * `#app` was an assumption about the consumer: that their mount element has
   * that id. It is also usually the element the app itself renders into, which
   * made every dialog a sibling of the consumer's own root. In an app whose root
   * is a bare <router-view>, that put a dialog next to the routed page; on a
   * route change Vue took it as the place to insert the next page, it left with
   * the old page, and `insertBefore` threw — a blank page, in production builds
   * only. Nothing an app renders is a direct child of <body>, so there the
   * dialog can never be anyone's insertion anchor.
   *
   * No `defer` on the Teleport: that was there to wait for `#app` to exist. The
   * body always does.
   *
   * This note is in the script rather than the template on purpose. A comment at
   * the template root survives in dev builds and is stripped in production, so
   * it changes the rendered tree between the two — which is how the bug above
   * stayed hidden in the app that found it.
   */
</script>

<template>
  <Teleport to="body">
    <dialog
      ref="dialog"
      :class="['ep-dialog', { 'ep-dialog--panel': $slots.header || $slots.footer }]"
      role="dialog"
      :aria-modal="type === 'modal' ? 'true' : undefined"
      :aria-labelledby="$slots.header ? headerId : undefined"
      v-bind="$attrs"
      @click.self="onBackdropClick"
      @close="onClose"
    >
      <header
        v-if="$slots.header"
        :id="headerId"
        class="ep-dialog__header"
      >
        <!-- @slot Title row, e.g. an <h2> -->
        <slot name="header" />
      </header>
      <!-- @slot Content to display inside the overlay dialog -->
      <slot />
      <footer
        v-if="$slots.footer"
        class="ep-dialog__footer"
      >
        <!-- @slot Action row, end-aligned -->
        <slot name="footer" />
      </footer>
    </dialog>
  </Teleport>
</template>


```

## Styles (SCSS)

```scss
// @block overlay
// @root .ep-dialog
// Moved out of EpOverlay.vue's scoped block, where `top: 3rem; right: 3rem` was
// baked in — every modal in every consuming app was pinned to the top right with
// no way out short of :deep(). The default is now centred, which is what a
// dialog without explicit positioning should be.
.ep-dialog {
  --ep-overlay-top: 50%;
  --ep-overlay-right: auto;
  --ep-overlay-bottom: auto;
  --ep-overlay-left: 50%;
  --ep-overlay-translate-x: -50%;
  --ep-overlay-translate-y: -50%;
  --ep-overlay-backdrop-bg-color: var(--overlay-color);

  // Panel: applied only when a header or footer slot is used, so dialogs that
  // bring their own content box keep rendering exactly as before.
  --ep-overlay-width: min(48rem, calc(100vw - var(--space--8)));
  --ep-overlay-max-height: calc(100dvh - var(--space--8));
  --ep-overlay-padding: var(--space--6);
  --ep-overlay-gap: var(--space--5);
  --ep-overlay-bg-color: var(--interface-surface);
  --ep-overlay-text-color: var(--text-color);
  --ep-overlay-border-width: var(--border-width--hairline);
  --ep-overlay-border-style: solid;
  --ep-overlay-border-color: var(--border-color);
  --ep-overlay-border-radius: var(--border-radius--large);
  --ep-overlay-shadow: var(--shadow--modal);
  --ep-overlay-header-font-size: var(--font-size--large);
  --ep-overlay-header-font-variation-settings: var(--font-weight--semi-bold);
  --ep-overlay-footer-gap: var(--space--3);

  // fixed, not absolute: the dialog is teleported to <body>, so absolute
  // resolved against the initial containing block and a dialog opened on a
  // scrolled page landed off screen, up where the page started.
  position: fixed;
  top: var(--ep-overlay-top);
  right: var(--ep-overlay-right);
  bottom: var(--ep-overlay-bottom);
  left: var(--ep-overlay-left);
  // The reset reverts `dialog:modal` to the browser's modal styles (border,
  // 1em padding, Canvas colors, margin: auto, max sizes). Undo them here so a
  // dialog without the panel stays an unstyled box; --panel restyles below.
  overflow: visible;
  max-width: none;
  max-height: none;
  padding: 0;
  border: 0;
  margin: 0;
  background: transparent;
  color: inherit;
  transform: translate(var(--ep-overlay-translate-x), var(--ep-overlay-translate-y));

  &--panel {
    display: none;
    overflow: auto;
    width: var(--ep-overlay-width);
    max-height: var(--ep-overlay-max-height);
    flex-direction: column;
    padding: var(--ep-overlay-padding);
    border-width: var(--ep-overlay-border-width);
    border-style: var(--ep-overlay-border-style);
    border-color: var(--ep-overlay-border-color);
    border-radius: var(--ep-overlay-border-radius);
    background: var(--ep-overlay-bg-color);
    box-shadow: var(--ep-overlay-shadow);
    color: var(--ep-overlay-text-color);
    gap: var(--ep-overlay-gap);

    &[open] {
      display: flex;
    }
  }

  &__header {
    font-size: var(--ep-overlay-header-font-size);
    font-variation-settings: var(--ep-overlay-header-font-variation-settings);
  }

  &__footer {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: var(--ep-overlay-footer-gap);
  }

  &::backdrop {
    background: var(--ep-overlay-backdrop-bg-color);
    cursor: pointer;
  }
}

```