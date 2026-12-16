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
