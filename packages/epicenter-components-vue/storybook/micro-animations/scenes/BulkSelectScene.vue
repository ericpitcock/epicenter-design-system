<script setup>
  import { EpButton, EpCheckbox, EpItemCount } from '@ericpitcock/epicenter-components-vue'
  import Delete02 from '@ericpitcock/epicenter-icons-vue/Delete02'
  import Download04 from '@ericpitcock/epicenter-icons-vue/Download04'
  import { computed, reactive } from 'vue'

  import { useMicroScript } from '../useMicroScript.js'

  const files = reactive([
    { id: 'logo', name: 'logo-mark.svg', meta: '12 kB', checked: false },
    { id: 'hero', name: 'hero-dark@2x.png', meta: '1.8 MB', checked: false },
    { id: 'deck', name: 'launch-deck.key', meta: '12.6 MB', checked: false },
    { id: 'tokens', name: 'tokens.json', meta: '48 kB', checked: false },
  ])

  const selected = computed(() => files.filter(file => file.checked).length)

  useMicroScript(async ({ click, hideCursor, moveTo, wait }) => {
    files.forEach(file => (file.checked = false))
    await wait(600)
    for (const id of ['logo', 'deck', 'tokens']) {
      await click(`label[for="micro-file-${id}"]`, { offset: { x: 0.05, y: 0.5 }, duration: 520 })
      await wait(450)
    }
    await moveTo('.micro-bulk-scene__bar .ep-button-var--primary', { duration: 650 })
    await wait(900)
    hideCursor()
    files.forEach(file => (file.checked = false))
    await wait(900)
  }, { loopDelay: 300 })
</script>

<template>
  <div class="micro-bulk-scene">
    <header class="micro-scene__header">
      <h3>Assets</h3>
      <span class="micro-scene__muted">
        <ep-item-count
          :count="files.length"
          singular="file"
          plural="files"
        />
      </span>
    </header>
    <div class="micro-bulk-scene__list">
      <div
        v-for="file in files"
        :key="file.id"
        :class="['micro-bulk-scene__row', { 'micro-bulk-scene__row--checked': file.checked }]"
      >
        <ep-checkbox
          :id="`micro-file-${file.id}`"
          v-model="file.checked"
          :label="file.name"
          :name="file.id"
          :value="file.id"
        />
        <span class="micro-scene__muted">{{ file.meta }}</span>
      </div>
    </div>
    <div :class="['micro-bulk-scene__bar', { 'micro-bulk-scene__bar--open': selected > 0 }]">
      <span class="micro-scene__strong">
        <transition
          name="micro-tick"
          mode="out-in"
        >
          <ep-item-count
            :key="selected"
            :count="selected"
            singular="item selected"
            plural="items selected"
          />
        </transition>
      </span>
      <div class="micro-bulk-scene__actions">
        <ep-button
          size="small"
          class="ep-button-var--ghost"
          aria-label="Delete"
        >
          <template #icon-left>
            <delete02 />
          </template>
        </ep-button>
        <ep-button
          size="small"
          class="ep-button-var--primary"
        >
          <template #icon-left>
            <download04 />
          </template>
          Download
        </ep-button>
      </div>
    </div>
  </div>
</template>

<style lang="scss">
  .micro-bulk-scene {
    position: relative;
    overflow: hidden;
    padding-bottom: 6.4rem;
    margin: -1rem;

    &__list {
      display: flex;
      flex-direction: column;
    }

    &__row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1.2rem 1rem;
      border-radius: var(--border-radius--default);
      transition: background-color var(--duration--default) ease;

      &--checked {
        background: oklch(from var(--primary-color) l c h / 0.1);
      }
    }

    &__bar {
      position: absolute;
      right: 0;
      bottom: 0;
      left: 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1rem 1.2rem;
      border-radius: var(--border-radius--large);
      background: var(--interface-bg);
      opacity: 0;
      transition:
        translate var(--duration--slow) var(--ease--out),
        opacity var(--duration--default) ease;
      translate: 0 120%;

      &--open {
        opacity: 1;
        translate: 0 0;
      }
    }

    &__actions {
      display: flex;
      gap: 0.6rem;
    }
  }

  .micro-tick-enter-active,
  .micro-tick-leave-active {
    display: inline-block;
    transition: opacity var(--duration--fast) ease, translate var(--duration--fast) ease;
  }

  .micro-tick-enter-from {
    opacity: 0;
    translate: 0 0.6rem;
  }

  .micro-tick-leave-to {
    opacity: 0;
    translate: 0 -0.6rem;
  }
</style>
