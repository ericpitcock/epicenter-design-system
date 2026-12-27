<script setup lang="ts">
  import { onMounted, onUpdated, ref, useId, useTemplateRef } from 'vue'

  type DialogType = 'modal' | 'toast'

  interface Props {
    backdropClose?: boolean
    type?: DialogType
  }

  const {
    backdropClose = true,
    type = 'modal',
  } = defineProps<Props>()

  const modelValue = defineModel<boolean>({ default: false })

  // The root is a Teleport, which cannot take attributes, so they are passed
  // to the <dialog> by hand — that is where aria-label and friends belong.
  defineOptions({ name: 'EpDialog', inheritAttrs: false })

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

  // The backdrop and the dialog's own box (its padding, border and gaps) are the
  // same event target, so only the pointer's position tells them apart.
  const isOnBackdrop = (event: MouseEvent): boolean => {
    const el = dialog.value
    if (!el || event.target !== el) return false

    const { top, right, bottom, left } = el.getBoundingClientRect()

    return event.clientX < left || event.clientX > right
      || event.clientY < top || event.clientY > bottom
  }

  // A drag from inside the dialog to the backdrop, e.g. selecting text, also
  // ends in a click on the dialog. The press has to start on the backdrop too.
  let pressedOnBackdrop = false

  const onPointerDown = (event: PointerEvent): void => {
    pressedOnBackdrop = isOnBackdrop(event)
  }

  const onClick = (event: MouseEvent): void => {
    if (!backdropClose || !pressedOnBackdrop || !isOnBackdrop(event)) return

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
      @pointerdown="onPointerDown"
      @click="onClick"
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
      <!-- @slot Content to display inside the dialog -->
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

