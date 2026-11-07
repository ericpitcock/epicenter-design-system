<script setup>
  import { computed, provide, watchEffect } from 'vue'

  import { createStageContext, STAGE_KEY } from './useMicroScript.js'

  const props = defineProps({
    /** brand | gradient | neutral */
    background: { type: String, default: 'gradient' },
    /** fill | square (1:1) | portrait (4:5) | classic (4:3) | wide (16:9) */
    aspect: { type: String, default: 'fill' },
    /** panel | phone | none */
    device: { type: String, default: 'panel' },
    /** Width of the panel device in px; the phone has a fixed width. */
    deviceWidth: { type: Number, default: 420 },
    scale: { type: Number, default: 1 },
    longShadow: { type: Boolean, default: true },
    showCursor: { type: Boolean, default: true },
    playing: { type: Boolean, default: true },
    speed: { type: Number, default: 1 },
  })

  const stage = createStageContext()
  provide(STAGE_KEY, stage)

  watchEffect(() => {
    stage.playing.value = props.playing
    stage.speed.value = props.speed
  })

  // Named rather than written as 4:5 so the values survive Storybook's URL
  // args, which drop anything with a colon.
  const RATIOS = { square: 1, portrait: 4 / 5, classic: 4 / 3, wide: 16 / 9 }

  const ratio = computed(() => RATIOS[props.aspect] ?? null)

  // A fixed ratio is the largest box of that shape that fits the canvas, so
  // a screen recording of the canvas crops cleanly.
  const stageStyle = computed(() => {
    const base = {
      '--micro-scale': props.scale,
      '--micro-device-width': `${props.deviceWidth}px`,
    }
    if (!ratio.value) return { ...base, width: '100%', height: '100%' }
    return {
      ...base,
      width: `min(100vw, 100vh * ${ratio.value})`,
      aspectRatio: String(ratio.value),
    }
  })

  const cursorStyle = computed(() => ({
    transform: `translate(${stage.cursor.x}px, ${stage.cursor.y}px)`,
    transitionDuration: `${stage.cursor.moveMs}ms, 200ms`,
    opacity: props.showCursor && stage.cursor.visible ? 1 : 0,
  }))
</script>

<template>
  <div class="micro-canvas">
    <div
      :ref="el => (stage.root.value = el)"
      :class="[
        'micro-stage',
        `micro-stage--${background}`,
        { 'micro-stage--long-shadow': longShadow && background !== 'neutral' },
      ]"
      :style="stageStyle"
    >
      <div class="micro-stage__center">
        <div :class="['micro-stage__device', `micro-stage__device--${device}`]">
          <div
            v-if="device === 'phone'"
            class="micro-stage__notch"
          />
          <div class="micro-stage__screen">
            <slot />
          </div>
        </div>
      </div>

      <div
        class="micro-stage__cursor"
        :class="{ 'micro-stage__cursor--pressed': stage.cursor.pressed }"
        :style="cursorStyle"
        aria-hidden="true"
      >
        <span
          v-if="stage.cursor.presses"
          :key="stage.cursor.presses"
          class="micro-stage__ripple"
        />
        <svg
          viewBox="0 0 24 24"
          width="26"
          height="26"
        >
          <path
            d="M4.5 2.8 19.6 13.4a.6.6 0 0 1-.27 1.08l-6.17.72a.6.6 0 0 0-.45.3l-3.04 5.43a.6.6 0 0 1-1.11-.16L4.1 3.4a.6.6 0 0 1 .4-.6Z"
            fill="#fff"
            stroke="#111"
            stroke-width="1.4"
            stroke-linejoin="round"
          />
        </svg>
      </div>
    </div>
  </div>
</template>

<style lang="scss">
  .micro-canvas {
    display: grid;
    overflow: hidden;
    width: 100vw;
    height: 100vh;
    background: #0b0b0f;
    place-items: center;
  }

  .micro-stage {
    --micro-shadow: rgb(0 0 0 / 0.14);

    position: relative;
    overflow: hidden;
    max-height: 100vh;
    container-type: size;

    &--brand {
      background: var(--primary-color);
    }

    &--gradient {
      background:
        radial-gradient(
          circle at 20% 15%,
          oklch(from var(--primary-color) calc(l + 0.12) c calc(h - 25)) 0%,
          transparent 55%
        ),
        linear-gradient(
          135deg,
          var(--primary-color) 0%,
          oklch(from var(--primary-color) calc(l - 0.14) c calc(h + 35)) 100%
        );
    }

    &--neutral {
      background: var(--interface-bg);
    }

    &__center {
      position: absolute;
      display: grid;
      inset: 0;
      place-items: center;
    }

    &__device {
      position: relative;
      color: var(--text-color);
      scale: var(--micro-scale);

      &--panel {
        // The extra width pays for the padding, so content keeps the width
        // each story's deviceWidth gives it
        width: calc(var(--micro-device-width) + 3.2rem);
        max-width: calc(100cqw / var(--micro-scale) - 4rem);
        padding: 4rem;
        border-radius: var(--border-radius--large);
        background: var(--interface-surface);
        box-shadow: 0 2rem 6rem rgb(0 0 0 / 0.18);
      }

      &--phone {
        width: 340px;
        height: min(680px, calc(100cqh / var(--micro-scale) - 14rem));
        padding: 1.2rem;
        border-radius: 4.6rem;
        background: #2b2b30;
        box-shadow: 0 2rem 6rem rgb(0 0 0 / 0.25);
      }
    }

    &__device--phone &__screen {
      overflow: hidden;
      height: 100%;
      padding: 5.6rem 2.6rem 2.6rem;
      border-radius: 3.6rem;
      background: var(--interface-surface);
    }

    &__notch {
      position: absolute;
      z-index: 1;
      top: 1.2rem;
      left: 50%;
      width: 11rem;
      height: 2.6rem;
      border-radius: 0 0 1.6rem 1.6rem;
      background: #2b2b30;
      translate: -50% 0;

      &::after {
        position: absolute;
        top: 0.9rem;
        left: 50%;
        width: 0.8rem;
        height: 0.8rem;
        border-radius: 50%;
        background: #0d0d10;
        content: '';
        translate: -50% 0;
      }
    }

    // The long shadow is the device box swept toward the bottom right: a
    // hexagon from the top-right corner, out past the stage edge, back to the
    // bottom-left corner. Sizing the pseudo-element L past the device on the
    // right and bottom lets the polygon use 100% minus L.
    &--long-shadow &__device::before {
      --l: 3000px;

      position: absolute;
      z-index: -1;
      top: 0;
      right: calc(var(--l) * -1);
      bottom: calc(var(--l) * -1);
      left: 0;
      background: var(--micro-shadow);
      clip-path: polygon(
        calc(100% - var(--l)) 0,
        100% var(--l),
        100% 100%,
        var(--l) 100%,
        0 calc(100% - var(--l)),
        0 0
      );
      content: '';
      pointer-events: none;
    }

    &__cursor {
      position: absolute;
      z-index: 10;
      top: 0;
      left: 0;
      margin: -3px 0 0 -5px;
      filter: drop-shadow(0 2px 4px rgb(0 0 0 / 0.25));
      pointer-events: none;
      transition-property: transform, opacity;
      transition-timing-function: cubic-bezier(0.65, 0, 0.35, 1), ease;

      svg {
        display: block;
        transition: scale 120ms ease;
        transform-origin: 5px 3px;
      }

      &--pressed svg {
        scale: 0.86;
      }
    }

    &__ripple {
      position: absolute;
      top: 3px;
      left: 5px;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      margin: -18px 0 0 -18px;
      background: rgb(255 255 255 / 0.55);
      animation: micro-ripple 500ms ease-out forwards;
      opacity: 0;
    }
  }

  @keyframes micro-ripple {
    0% {
      opacity: 0.9;
      scale: 0.2;
    }

    100% {
      opacity: 0;
      scale: 1.4;
    }
  }
</style>
