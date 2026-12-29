# EpLoadingState



## Props
| Name | Description | Type | Default |
|------|-------------|------|---------|
| `message` | Message object containing icon and message text to display while loading. | `LoadingMessage` | `-` |
| `surface` | Animated full-bleed background shown instead of the default loader. | `LoadingSurface` | `-` |

## Slots
| Name | Description |
|------|-------------|
| `loader` | Loader shown above the message, such as an EpLoaderDots. Defaults to a spinning ring, or to nothing when `surface` is set. |


::: info
This component does not use events.
:::

## Component Code

```vue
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

```

## Styles (SCSS)

```scss
// The component is EpLoadingState but the class it renders is .ep-loading, so
// the block is declared explicitly rather than inferred from the filename.
// @block loading
// @root .ep-loading
.ep-loading {
  --ep-loading-top: 0;
  --ep-loading-right: 0;
  --ep-loading-bottom: 0;
  --ep-loading-left: 0;
  --ep-loading-gap: var(--space--5);
  --ep-loading-z-index: var(--z-index--modal);
  --ep-loading-bg-color: var(--interface-surface);
  --ep-loading-backdrop-filter: blur(0.4rem);
  --ep-loading-border-radius: var(--border-radius--large);
  --ep-loading-icon-height: 4rem;
  --ep-loading-icon-text-color: currentcolor;

  position: absolute;
  z-index: var(--ep-loading-z-index);
  top: var(--ep-loading-top);
  right: var(--ep-loading-right);
  bottom: var(--ep-loading-bottom);
  left: var(--ep-loading-left);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: var(--ep-loading-border-radius);
  backdrop-filter: var(--ep-loading-backdrop-filter);
  background: var(--ep-loading-bg-color);
  gap: var(--ep-loading-gap);

  // The loader in the brand color; the message keeps the text color. A surface
  // follows this modifier too, in _loading-surface.scss.
  &--primary {
    --ep-loading-icon-text-color: var(--primary-color);
  }

  // The background is opaque, so the blur does not show, but under a moving
  // surface it is redrawn every frame and halves the frame rate.
  &:has(> .ep-loading-surface) {
    --ep-loading-backdrop-filter: none;
  }

  &__icon-container {
    display: flex;
    width: 100%;
    height: 100%;
    flex: 1;
    align-items: flex-end;
    justify-content: center;
    color: var(--ep-loading-icon-text-color);

    img {
      width: 100%;
      height: var(--ep-loading-icon-height);
    }

    .ep-loader {
      --ep-loader-size: var(--ep-loading-icon-height);
    }
  }

  &__message-container {
    display: flex;
    width: 100%;
    height: 100%;
    flex: 1;
    align-items: flex-start;
    justify-content: center;
  }
  // A surface takes the loader's place, so the message has the center to itself.
  .ep-loading-surface + &__message-container {
    align-items: center;
  }
}

```