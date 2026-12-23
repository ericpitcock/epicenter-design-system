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
