<script setup>
  import {
    EpLoaderBars,
    EpLoaderBounce,
    EpLoaderDots,
    EpLoaderDualRing,
    EpLoaderFade,
    EpLoaderOrbit,
    EpLoaderPulse,
    EpLoaderScale,
    EpLoaderSpin,
    EpLoaderSquares,
  } from '@ericpitcock/epicenter-components-vue'

  import { useMicroScript } from '../useMicroScript.js'

  const loaders = [
    { name: 'Spin', component: EpLoaderSpin },
    { name: 'Dots', component: EpLoaderDots },
    { name: 'Bars', component: EpLoaderBars },
    { name: 'Pulse', component: EpLoaderPulse },
    { name: 'Orbit', component: EpLoaderOrbit },
    { name: 'Dual Ring', component: EpLoaderDualRing },
    { name: 'Bounce', component: EpLoaderBounce },
    { name: 'Squares', component: EpLoaderSquares },
    { name: 'Scale', component: EpLoaderScale },
    { name: 'Fade', component: EpLoaderFade },
  ]

  // The loaders animate on their own; the script only keeps the cursor out
  // of the shot.
  useMicroScript(async ({ hideCursor, wait }) => {
    hideCursor()
    await wait(5000)
  })
</script>

<template>
  <div class="micro-loaders-scene">
    <div
      v-for="(loader, i) in loaders"
      :key="loader.name"
      class="micro-loaders-scene__cell"
      :style="{ animationDelay: `${i * 50}ms` }"
    >
      <div class="micro-loaders-scene__well">
        <component :is="loader.component" />
      </div>
      <span class="micro-scene__muted">{{ loader.name }}</span>
    </div>
  </div>
</template>

<style lang="scss">
  .micro-loaders-scene {
    display: grid;
    gap: 1.2rem;
    grid-template-columns: repeat(5, 1fr);

    &__cell {
      display: flex;
      flex-direction: column;
      align-items: center;
      animation: micro-pop var(--duration--slow) var(--ease--out) both;
      gap: 0.8rem;
      text-align: center;
    }

    &__well {
      --ep-loader-size: 3.2rem;

      display: grid;
      width: 100%;
      border-radius: var(--border-radius--large);
      aspect-ratio: 1;
      background: var(--interface-bg);
      color: var(--primary-color);
      font-size: 3.2rem;
      place-items: center;
    }
  }
</style>
