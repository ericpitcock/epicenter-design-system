<script setup>
  import { EpStatusIndicator, EpToggle } from '@ericpitcock/epicenter-components-vue'
  import { reactive } from 'vue'

  import { useMicroScript } from '../useMicroScript.js'

  const settings = reactive([
    { key: 'email', label: 'Email alerts', hint: 'Daily digest at 9am', on: false },
    { key: 'push', label: 'Push notifications', hint: 'Mentions and replies', on: false },
    { key: 'weekly', label: 'Weekly report', hint: 'Every Monday', on: false },
    { key: 'beta', label: 'Beta features', hint: 'Try things early', on: false },
  ])

  const flip = key => {
    const setting = settings.find(s => s.key === key)
    setting.on = !setting.on
  }

  useMicroScript(async ({ click, wait }) => {
    await wait(500)
    for (const key of ['email', 'weekly', 'push']) {
      await click(`[data-key="${key}"] .ep-toggle__track`)
      await wait(450)
    }
    await wait(900)
    await click('[data-key="weekly"] .ep-toggle__track')
    await wait(500)
    await click('[data-key="beta"] .ep-toggle__track')
    await wait(1400)
    // Reset without ceremony so the loop seam is short
    for (const key of ['beta', 'push', 'email']) {
      await click(`[data-key="${key}"] .ep-toggle__track`, { duration: 380 })
    }
  })
</script>

<template>
  <div class="micro-toggle-scene">
    <header class="micro-scene__header">
      <h3>Notifications</h3>
      <ep-status-indicator pulse>
        Live
      </ep-status-indicator>
    </header>
    <ul class="micro-toggle-scene__list">
      <li
        v-for="setting in settings"
        :key="setting.key"
        :data-key="setting.key"
        class="micro-toggle-scene__row"
      >
        <div>
          <div class="micro-scene__strong">
            {{ setting.label }}
          </div>
          <div class="micro-scene__muted">
            {{ setting.hint }}
          </div>
        </div>
        <ep-toggle
          size="large"
          :is-active="setting.on"
          :aria-label="setting.label"
          @toggle="flip(setting.key)"
        />
      </li>
    </ul>
  </div>
</template>

<style lang="scss">
  .micro-toggle-scene {
    .ep-status-indicator {
      --ep-status-indicator-dot-bg-color: hsl(var(--emerald-500));
    }

    &__list {
      display: flex;
      flex-direction: column;
      padding: 0;
      margin: 0;
      list-style: none;
    }

    &__row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1.4rem 0;
      border-top: 1px solid var(--border-color);
      gap: 1.6rem;
    }
  }
</style>
