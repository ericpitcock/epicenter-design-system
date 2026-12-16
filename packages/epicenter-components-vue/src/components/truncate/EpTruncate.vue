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
