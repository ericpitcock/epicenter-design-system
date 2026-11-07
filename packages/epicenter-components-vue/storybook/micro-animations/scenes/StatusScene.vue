<script setup>
  import { EpBadge, EpStatusIndicator } from '@ericpitcock/epicenter-components-vue'
  import { computed, reactive } from 'vue'

  import { useMicroScript } from '../useMicroScript.js'

  const STATES = {
    ok: { label: 'Operational', color: 'hsl(var(--emerald-500))' },
    degraded: { label: 'Degraded', color: 'hsl(var(--amber-500))' },
    down: { label: 'Outage', color: 'hsl(var(--red-500))' },
  }

  const services = reactive([
    { key: 'api', name: 'API', state: 'ok' },
    { key: 'web', name: 'Web app', state: 'ok' },
    { key: 'cdn', name: 'CDN', state: 'ok' },
    { key: 'jobs', name: 'Background jobs', state: 'ok' },
  ])

  const set = (key, state) => (services.find(s => s.key === key).state = state)

  const overall = computed(() => {
    if (services.some(s => s.state === 'down')) return 'down'
    if (services.some(s => s.state === 'degraded')) return 'degraded'
    return 'ok'
  })

  // An incident, start to finish: things go wrong, get worse, recover.
  useMicroScript(async ({ hideCursor, wait }) => {
    hideCursor()
    services.forEach(s => (s.state = 'ok'))
    await wait(1600)
    set('cdn', 'degraded')
    await wait(1100)
    set('jobs', 'down')
    await wait(1600)
    set('jobs', 'degraded')
    await wait(1000)
    set('cdn', 'ok')
    await wait(900)
    set('jobs', 'ok')
    await wait(1800)
  }, { loopDelay: 0 })
</script>

<template>
  <div class="micro-status-scene">
    <header class="micro-scene__header">
      <h3>System status</h3>
      <ep-badge
        class="micro-status-scene__overall"
        :style="{ '--micro-status': STATES[overall].color }"
      >
        {{ overall === 'ok' ? 'All systems go' : STATES[overall].label }}
      </ep-badge>
    </header>
    <ul class="micro-status-scene__list">
      <li
        v-for="service in services"
        :key="service.key"
      >
        <span class="micro-scene__strong">{{ service.name }}</span>
        <ep-status-indicator
          :pulse="service.state !== 'ok'"
          :style="{ '--micro-status': STATES[service.state].color }"
        >
          <transition
            name="micro-tick"
            mode="out-in"
          >
            <span
              :key="service.state"
              class="micro-scene__muted"
            >{{ STATES[service.state].label }}</span>
          </transition>
        </ep-status-indicator>
      </li>
    </ul>
  </div>
</template>

<style lang="scss">
  .micro-status-scene {
    .ep-status-indicator {
      --ep-status-indicator-dot-bg-color: var(--micro-status);
    }

    .ep-status-indicator__dot {
      transition: background-color var(--duration--default) ease;
    }

    &__overall {
      --ep-badge-bg-color: var(--micro-status);
      --ep-badge-text-color: hsl(var(--gray-0));

      transition: background-color var(--duration--default) ease;
    }

    &__list {
      display: flex;
      flex-direction: column;
      padding: 0;
      margin: 0;
      list-style: none;

      li {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 1.4rem 0;
        border-top: 1px solid var(--border-color);
      }
    }
  }
</style>
