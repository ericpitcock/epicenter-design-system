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

  defineOptions({ name: 'EpToast' })

  let timer: ReturnType<typeof setTimeout> | undefined
  let remaining = 0
  let startedAt = 0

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

  onBeforeUnmount(clearTimer)
</script>

<template>
  <Teleport to="body">
    <section
      :class="[
        'ep-toast',
        `ep-toast--${placement}`,
        { 'ep-toast--open': model },
      ]"
      role="status"
      aria-live="polite"
      :aria-label="ariaLabel"
      @pointerenter="onPause"
      @pointerleave="onResume"
      @focusin="onPause"
      @focusout="onResume"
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
