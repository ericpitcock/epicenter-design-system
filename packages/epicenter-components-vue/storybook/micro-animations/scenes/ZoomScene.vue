<script setup>
  import { EpZoomControl } from '@ericpitcock/epicenter-components-vue'
  import { computed, ref } from 'vue'

  import { useMicroScript } from '../useMicroScript.js'

  const STEPS = [0.5, 0.75, 1, 1.5, 2]
  const step = ref(2)

  const zoom = computed(() => STEPS[step.value])

  const zoomIn = () => (step.value = Math.min(step.value + 1, STEPS.length - 1))
  const zoomOut = () => (step.value = Math.max(step.value - 1, 0))
  const actual = () => (step.value = 2)

  useMicroScript(async ({ click, wait }) => {
    await wait(600)
    for (let i = 0; i < 2; i++) {
      await click('.micro-zoom-scene [aria-label="Zoom in"]', { duration: i ? 250 : 650 })
      await wait(700)
    }
    await wait(500)
    for (let i = 0; i < 4; i++) {
      await click('.micro-zoom-scene [aria-label="Zoom out"]', { duration: i ? 250 : 500 })
      await wait(650)
    }
    await wait(500)
    await click('.micro-zoom-scene [aria-label="Zoom in"]', { duration: 500 })
    await wait(300)
    await click('.micro-zoom-scene [aria-label="Zoom in"]', { duration: 200 })
    await wait(900)
  })
</script>

<template>
  <div class="micro-zoom-scene">
    <div class="micro-zoom-scene__canvas">
      <div
        class="micro-zoom-scene__artboard"
        :style="{ scale: zoom }"
      >
        <div class="micro-zoom-scene__hero" />
        <div class="micro-zoom-scene__line" />
        <div class="micro-zoom-scene__line micro-zoom-scene__line--short" />
        <div class="micro-zoom-scene__row">
          <span />
          <span />
          <span />
        </div>
      </div>
    </div>
    <div class="micro-zoom-scene__toolbar">
      <ep-zoom-control
        :zoom="zoom"
        :can-zoom-in="step < STEPS.length - 1"
        :can-zoom-out="step > 0"
        @zoom-in="zoomIn"
        @zoom-out="zoomOut"
        @zoom-to-actual="actual"
        @zoom-to-fit="actual"
      />
    </div>
  </div>
</template>

<style lang="scss">
  .micro-zoom-scene {
    position: relative;
    margin: -1rem;

    &__canvas {
      display: grid;
      overflow: hidden;
      height: 32rem;
      border-radius: var(--border-radius--large);
      // Dot grid, the universal "this is a canvas" texture
      background:
        radial-gradient(circle, rgb(127 127 127 / 0.35) 1px, transparent 1.5px) 0 0 / 1.6rem 1.6rem,
        var(--interface-bg);
      place-items: center;
    }

    &__artboard {
      display: flex;
      width: 18rem;
      flex-direction: column;
      padding: 1.4rem;
      border-radius: var(--border-radius--default);
      background: var(--interface-surface);
      box-shadow: 0 0.8rem 2.4rem rgb(0 0 0 / 0.2);
      gap: 0.8rem;
      transition: scale var(--duration--slow) var(--ease--out);
    }

    &__hero {
      height: 7rem;
      border-radius: var(--border-radius--small);
      background: linear-gradient(
        135deg,
        var(--primary-color),
        oklch(from var(--primary-color) calc(l - 0.1) c calc(h + 50))
      );
    }

    &__line {
      height: 0.8rem;
      border-radius: var(--border-radius--small);
      background: rgb(127 127 127 / 0.35);

      &--short {
        width: 60%;
      }
    }

    &__row {
      display: grid;
      gap: 0.6rem;
      grid-template-columns: repeat(3, 1fr);

      span {
        height: 3.2rem;
        border-radius: var(--border-radius--small);
        background: oklch(from var(--primary-color) l c h / 0.2);
      }
    }

    &__toolbar {
      position: absolute;
      right: 1.2rem;
      bottom: 1.2rem;
      padding: 0.4rem;
      border: 1px solid var(--border-color);
      border-radius: var(--border-radius--large);
      background: var(--interface-surface);
      box-shadow: 0 0.4rem 1.2rem rgb(0 0 0 / 0.2);
    }
  }
</style>
