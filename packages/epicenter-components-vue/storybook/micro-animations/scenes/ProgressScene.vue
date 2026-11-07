<script setup>
  import { EpButton, EpProgressBar } from '@ericpitcock/epicenter-components-vue'
  import CheckmarkCircle02 from '@ericpitcock/epicenter-icons-vue/CheckmarkCircle02'
  import CloudUpload from '@ericpitcock/epicenter-icons-vue/CloudUpload'
  import File02 from '@ericpitcock/epicenter-icons-vue/File02'
  import Image02 from '@ericpitcock/epicenter-icons-vue/Image02'
  import { computed, reactive } from 'vue'

  import { useMicroScript } from '../useMicroScript.js'

  const files = reactive([
    { name: 'brand-guidelines.pdf', size: '4.2 MB', icon: File02, rate: 5, value: 0 },
    { name: 'hero-dark@2x.png', size: '1.8 MB', icon: Image02, rate: 9, value: 0 },
    { name: 'launch-deck.key', size: '12.6 MB', icon: File02, rate: 3.5, value: 0 },
  ])

  const done = computed(() => files.filter(file => file.value >= 100).length)

  useMicroScript(async ({ click, hideCursor, wait }) => {
    files.forEach(file => (file.value = 0))
    await wait(500)
    await click('.micro-progress-scene .ep-button')
    hideCursor()

    // Each file climbs at its own rate with a little noise, so the bars race
    // rather than march in step.
    while (done.value < files.length) {
      for (const file of files) {
        if (file.value >= 100) continue
        file.value = Math.min(100, file.value + file.rate * (0.4 + Math.random()))
      }
      await wait(200)
    }
    await wait(2200)
  }, { loopDelay: 200 })
</script>

<template>
  <div class="micro-progress-scene">
    <header class="micro-scene__header">
      <div>
        <h3>Uploads</h3>
        <div class="micro-scene__muted">
          {{ done }} of {{ files.length }} complete
        </div>
      </div>
      <ep-button class="ep-button-var--primary">
        <template #icon-left>
          <cloud-upload />
        </template>
        Upload
      </ep-button>
    </header>
    <ul class="micro-progress-scene__list">
      <li
        v-for="file in files"
        :key="file.name"
        class="micro-progress-scene__row"
      >
        <component
          :is="file.icon"
          class="micro-progress-scene__icon"
        />
        <div class="micro-progress-scene__body">
          <div class="micro-progress-scene__meta">
            <span class="micro-scene__strong">{{ file.name }}</span>
            <transition name="micro-swap">
              <checkmark-circle02
                v-if="file.value >= 100"
                class="micro-progress-scene__done"
              />
              <span
                v-else
                class="micro-scene__muted"
              >{{ file.size }}</span>
            </transition>
          </div>
          <ep-progress-bar
            :value="file.value"
            :status="file.value >= 100 ? 'success' : 'primary'"
            :label="`Uploading ${file.name}`"
            size="small"
          />
        </div>
      </li>
    </ul>
  </div>
</template>

<style lang="scss">
  .micro-progress-scene {
    &__list {
      display: flex;
      flex-direction: column;
      padding: 0;
      margin: 0;
      gap: 1.8rem;
      list-style: none;
    }

    &__row {
      display: flex;
      align-items: center;
      gap: 1.4rem;
    }

    &__icon {
      flex: none;
      color: var(--text-color--subtle);
      font-size: 2.4rem;
    }

    &__body {
      display: flex;
      min-width: 0;
      flex: 1;
      flex-direction: column;
      gap: 0.8rem;
    }

    &__meta {
      display: grid;
      align-items: center;
      grid-template-columns: 1fr auto;

      > * {
        grid-area: 1 / 2;
      }

      > :first-child {
        overflow: hidden;
        grid-area: 1 / 1;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }

    &__done {
      justify-self: end;
      color: hsl(var(--emerald-600));
      font-size: 1.8rem;
    }
  }
</style>
