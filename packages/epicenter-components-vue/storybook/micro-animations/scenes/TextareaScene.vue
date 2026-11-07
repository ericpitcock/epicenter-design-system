<script setup>
  import { EpButton, EpTextarea } from '@ericpitcock/epicenter-components-vue'
  import Sent from '@ericpitcock/epicenter-icons-vue/Sent'
  import { ref } from 'vue'

  import { useMicroScript } from '../useMicroScript.js'

  const DRAFT = 'Love the new motion tokens.\nThe toast entrance feels so much calmer —\nshipping it today?'

  const seed = [{ id: 0, who: 'Priya', text: 'Pushed the 2.0 release candidate. Review welcome!' }]
  const comments = ref([...seed])
  const draft = ref('')

  const send = () => {
    if (!draft.value.trim()) return
    comments.value.push({ id: Date.now(), who: 'You', text: draft.value })
    draft.value = ''
  }

  useMicroScript(async ({ click, hideCursor, type, wait }) => {
    comments.value = [...seed]
    draft.value = ''
    await wait(600)
    await click('.micro-textarea-scene textarea', { offset: { x: 0.3, y: 0.5 } })
    await type('.micro-textarea-scene textarea', DRAFT, { perChar: 45 })
    await wait(500)
    await click('.micro-textarea-scene .ep-button-var--primary')
    hideCursor()
    await wait(2200)
  }, { loopDelay: 300 })
</script>

<template>
  <div class="micro-textarea-scene">
    <header class="micro-scene__header">
      <h3>Comments</h3>
    </header>
    <ul class="micro-textarea-scene__thread">
      <li
        v-for="comment in comments"
        :key="comment.id"
      >
        <span class="micro-textarea-scene__avatar">{{ comment.who[0] }}</span>
        <div>
          <div class="micro-scene__strong">
            {{ comment.who }}
          </div>
          <div class="micro-textarea-scene__text">
            {{ comment.text }}
          </div>
        </div>
      </li>
    </ul>
    <div class="micro-textarea-scene__composer">
      <ep-textarea
        v-model="draft"
        autosize
        :rows="1"
        placeholder="Write a comment…"
      />
      <ep-button
        class="ep-button-var--primary"
        :disabled="!draft.trim()"
        @click="send"
      >
        <template #icon-left>
          <sent />
        </template>
        Send
      </ep-button>
    </div>
  </div>
</template>

<style lang="scss">
  .micro-textarea-scene {
    &__thread {
      display: flex;
      flex-direction: column;
      padding: 0;
      margin: 0 0 1.6rem;
      gap: 1.4rem;
      list-style: none;

      li {
        display: flex;
        animation: micro-rise var(--duration--slow) var(--ease--out) both;
        gap: 1.2rem;
      }
    }

    &__avatar {
      display: grid;
      width: 3.2rem;
      height: 3.2rem;
      flex: none;
      border-radius: 50%;
      background: oklch(from var(--primary-color) l c h / 0.2);
      color: var(--primary-color);
      font-variation-settings: var(--font-weight--semi-bold);
      place-items: center;
    }

    &__text {
      white-space: pre-line;
    }

    &__composer {
      display: flex;
      align-items: flex-end;
      gap: 1rem;

      .ep-textarea {
        flex: 1;
      }

      textarea {
        width: 100%;
        transition: height var(--duration--fast) ease;
      }
    }
  }
</style>
