<script setup lang="ts">
  import { onBeforeUnmount, onMounted, onUpdated, useTemplateRef } from 'vue'

  import { onReducedMotionChange, syncSvgMotion } from '../../utils/reduced-motion'

  interface LoadingMessage {
    icon: string
    message: string
  }

  type LoadingSurface =
    | 'aurora'
    | 'sheen'
    | 'horizon'
    | 'halo'
    | 'grain'
    | 'dither'
    | 'ripple'
    | 'scan'
    | 'moire'
    | 'mosaic'

  interface Props {
    /** Message object containing icon and message text to display while loading. */
    message?: LoadingMessage
    /** Animated full-bleed background shown instead of the default loader. */
    surface?: LoadingSurface
  }

  const {
    message = {
      icon: '',
      message: '',
    },
    surface,
  } = defineProps<Props>()

  defineOptions({ name: 'EpLoadingState' })

  const iconContainer = useTemplateRef<HTMLDivElement>('iconContainer')
  const syncMotion = () => syncSvgMotion(iconContainer.value)
  let stopListening: (() => void) | undefined

  onMounted(() => {
    syncMotion()
    stopListening = onReducedMotionChange(syncMotion)
  })
  // The slot may now hold a different loader
  onUpdated(syncMotion)
  onBeforeUnmount(() => stopListening?.())
</script>

<template>
  <div class="ep-loading">
    <div
      v-if="surface"
      class="ep-loading-surface"
      :class="`ep-loading-surface--${surface}`"
      aria-hidden="true"
    />
    <div
      v-if="!surface || $slots.loader"
      ref="iconContainer"
      class="ep-loading__icon-container"
    >
      <!-- @slot Loader shown above the message, such as an EpLoaderDots. Defaults to a spinning ring, or to nothing when `surface` is set. -->
      <slot name="loader">
        <svg
          width="38"
          height="38"
          viewBox="0 0 38 38"
          xmlns="http://www.w3.org/2000/svg"
          stroke="currentcolor"
        >
          <g
            fill="none"
            fill-rule="evenodd"
          >
            <g
              transform="translate(1 1)"
              stroke-width="2"
            >
              <circle
                stroke-opacity=".5"
                cx="18"
                cy="18"
                r="18"
              />
              <path d="M36 18c0-9.94-8.06-18-18-18">
                <animateTransform
                  attributeName="transform"
                  type="rotate"
                  from="0 18 18"
                  to="360 18 18"
                  dur="1s"
                  repeatCount="indefinite"
                />
              </path>
            </g>
          </g>
        </svg>
      </slot>
    </div>
    <div class="ep-loading__message-container">
      <p>{{ message.message }}</p>
    </div>
  </div>
</template>
