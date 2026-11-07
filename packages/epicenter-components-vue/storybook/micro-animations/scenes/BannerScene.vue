<script setup>
  import { EpBanner, EpButton } from '@ericpitcock/epicenter-components-vue'
  import Cancel01 from '@ericpitcock/epicenter-icons-vue/Cancel01'
  import Moon02 from '@ericpitcock/epicenter-icons-vue/Moon02'
  import { ref } from 'vue'

  import { useMicroScript } from '../useMicroScript.js'

  const shown = ref(false)

  useMicroScript(async ({ click, hideCursor, wait }) => {
    shown.value = false
    hideCursor()
    await wait(900)
    shown.value = true
    await wait(2200)
    await click('.micro-banner-scene .ep-banner .ep-button')
    await wait(1400)
  }, { loopDelay: 0 })
</script>

<template>
  <div class="micro-banner-scene">
    <transition name="micro-banner">
      <div
        v-if="shown"
        class="micro-banner-scene__slot"
      >
        <div>
          <ep-banner @dismissed="shown = false">
            <template #icon>
              <moon02 />
            </template>
            <template #message>
              Dark mode is here
            </template>
            <template #subtext>
              Every theme now derives from a single seed.
            </template>
            <template #dismiss="{ dismissBanner }">
              <ep-button
                class="ep-button-var--ghost"
                size="small"
                aria-label="Dismiss"
                @click="dismissBanner"
              >
                <template #icon-left>
                  <cancel01 />
                </template>
              </ep-button>
            </template>
          </ep-banner>
        </div>
      </div>
    </transition>
    <header class="micro-scene__header">
      <h3>Dashboard</h3>
    </header>
    <div class="micro-banner-scene__grid">
      <span
        v-for="n in 4"
        :key="n"
      />
    </div>
  </div>
</template>

<style lang="scss">
  .micro-banner-scene {
    .ep-banner {
      --ep-banner-min-width: 0;
      --ep-banner-max-width: none;
    }

    // The slot collapses its height with grid rows, so the dashboard below
    // slides down to make room instead of jumping.
    &__slot {
      display: grid;
      grid-template-rows: 1fr;
      transition:
        grid-template-rows var(--duration--slow) var(--ease--out),
        opacity var(--duration--default) ease,
        translate var(--duration--slow) var(--ease--out);

      > * {
        overflow: hidden;
        min-height: 0;
        // Padding, not margin: a margin would sit outside the collapsing row
        padding-bottom: 2rem;
      }
    }

    &__grid {
      display: grid;
      gap: 1.2rem;
      grid-template-columns: 1fr 1fr;

      span {
        height: 9rem;
        border-radius: var(--border-radius--large);
        background: var(--interface-bg);
      }
    }
  }

  .micro-banner-enter-from,
  .micro-banner-leave-to {
    grid-template-rows: 0fr !important;
    opacity: 0;
    translate: 0 -1rem;
  }

  .micro-banner-enter-active,
  .micro-banner-leave-active {
    transition:
      grid-template-rows var(--duration--slow) var(--ease--out),
      opacity var(--duration--default) ease,
      translate var(--duration--slow) var(--ease--out);
  }
</style>
