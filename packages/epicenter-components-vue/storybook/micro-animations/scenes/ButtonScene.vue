<script setup>
  import { EpButton, EpLoaderDots } from '@ericpitcock/epicenter-components-vue'
  import Rocket01 from '@ericpitcock/epicenter-icons-vue/Rocket01'
  import Tick02 from '@ericpitcock/epicenter-icons-vue/Tick02'
  import { computed, ref } from 'vue'

  import { useMicroScript } from '../useMicroScript.js'

  // idle → loading → done, the async-button pattern from EpButton's As Loading
  // story: the content fades in place so the button keeps its width while the
  // loader sits centered over it.
  const state = ref('idle')

  const variant = computed(() => (
    state.value === 'done' ? 'ep-button-var--success' : 'ep-button-var--primary'
  ))

  const onClick = () => {
    if (state.value === 'idle') state.value = 'loading'
  }

  useMicroScript(async ({ click, hideCursor, moveTo, wait }) => {
    state.value = 'idle'
    await wait(500)
    await click('.micro-button-scene .ep-button')
    await moveTo('.micro-button-scene', { offset: { x: 0.8, y: 1.1 }, duration: 700 })
    await wait(1300)
    state.value = 'done'
    hideCursor()
    await wait(2000)
  }, { loopDelay: 300 })
</script>

<template>
  <div class="micro-button-scene">
    <div class="micro-scene__muted">
      api-gateway · main · 4f2c9e1
    </div>
    <h3 class="micro-button-scene__title">
      Ready to ship
    </h3>
    <ep-button
      size="xlarge"
      :class="variant"
      :aria-disabled="state === 'loading' ? 'true' : null"
      style="position: relative;"
      @click="onClick"
    >
      <template #icon-left>
        <!--
          The wrapper persists across the swap and fades like
          ep-button__async-text, so the icon goes out and comes back in step
          with the label instead of running a transition of its own.
        -->
        <span :class="['micro-button-scene__icon', { 'micro-button-scene__icon--loading': state === 'loading' }]">
          <tick02 v-if="state === 'done'" />
          <rocket01 v-else />
        </span>
      </template>
      <span :class="['ep-button__async-label', { 'ep-button__async-label--loading': state === 'loading' }]">
        <span class="ep-button__async-text">
          {{ state === 'done' ? 'Deployed' : 'Deploy to production' }}
        </span>
      </span>
      <span
        v-if="state === 'loading'"
        class="ep-button__async-loader"
      >
        <ep-loader-dots />
      </span>
    </ep-button>
  </div>
</template>

<style lang="scss">
  .micro-button-scene {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 1.6rem 0;
    gap: 0.8rem;
    text-align: center;

    &__title {
      margin: 0 0 1.6rem;
      font-size: 2.4rem;
      font-variation-settings: var(--font-weight--semi-bold);
    }

    &__icon {
      display: inline-flex;
      transition: opacity var(--duration--slow) ease;

      &--loading {
        opacity: 0;
      }
    }
  }

  .micro-swap-enter-active,
  .micro-swap-leave-active {
    transition: opacity var(--duration--fast) ease, scale var(--duration--default) var(--ease--out);
  }

  .micro-swap-enter-from,
  .micro-swap-leave-to {
    opacity: 0;
    scale: 0.4;
  }
</style>
