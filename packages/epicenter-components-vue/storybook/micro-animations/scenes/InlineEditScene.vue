<script setup>
  import { EpBadge, EpInlineEdit } from '@ericpitcock/epicenter-components-vue'
  import { ref } from 'vue'

  import { useMicroScript } from '../useMicroScript.js'

  const ORIGINAL = 'Untitled project'
  const title = ref(ORIGINAL)
  const saved = ref(false)

  useMicroScript(async ({ click, hideCursor, moveTo, query, wait }) => {
    const content = () => query('.micro-inline-scene .ep-inline-edit__content')
    title.value = ORIGINAL
    saved.value = false
    await wait(600)

    await click('.micro-inline-scene .ep-inline-edit__content', { offset: { x: 0.9, y: 0.5 } })
    content().focus()
    await wait(300)

    // contenteditable has no value: the component reads textContent on input
    const el = content()
    while (el.textContent.length) {
      el.textContent = el.textContent.slice(0, -1)
      el.dispatchEvent(new Event('input', { bubbles: true }))
      await wait(28)
    }
    await wait(250)
    for (const char of 'Aurora launch site') {
      el.textContent += char
      el.dispatchEvent(new Event('input', { bubbles: true }))
      await wait(70 + Math.random() * 80)
    }
    await wait(500)

    await click('.micro-inline-scene .ep-inline-edit__actions .ep-button:first-child')
    saved.value = true
    await moveTo('.micro-inline-scene', { offset: { x: 0.85, y: 1.2 }, duration: 600 })
    hideCursor()
    await wait(2000)
  }, { loopDelay: 300 })
</script>

<template>
  <div class="micro-inline-scene">
    <div class="micro-inline-scene__meta">
      <span class="micro-scene__muted">Project</span>
      <transition name="micro-swap">
        <ep-badge
          v-if="saved"
          class="micro-inline-scene__badge"
        >
          Saved
        </ep-badge>
      </transition>
    </div>
    <ep-inline-edit
      v-model="title"
      class="micro-inline-scene__edit"
    />
    <p class="micro-scene__muted micro-inline-scene__hint">
      Click the name to rename it. Enter saves, Escape cancels.
    </p>
  </div>
</template>

<style lang="scss">
  .micro-inline-scene {
    &__meta {
      display: flex;
      height: 2.4rem;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 0.8rem;
    }

    &__edit {
      font-size: 2.6rem;
      font-variation-settings: var(--font-weight--semi-bold);
    }

    // Leaves room for the Save / Cancel bar, which hangs below the text
    &__hint {
      margin: 5.2rem 0 0;
    }

    &__badge {
      --ep-badge-bg-color: hsl(var(--emerald-600));
      --ep-badge-text-color: hsl(var(--gray-0));
    }
  }
</style>
