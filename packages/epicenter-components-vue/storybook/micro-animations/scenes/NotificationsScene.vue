<script setup>
  import { EpNotifications, useNotifications } from '@ericpitcock/epicenter-components-vue'

  import { useMicroScript } from '../useMicroScript.js'

  const messages = [
    'Priya approved your pull request',
    'Build #482 passed on main',
    'New comment on “Q4 roadmap”',
    'Marco invited you to Design Ops',
  ]

  const { notifications, addNotification, removeNotification, clearNotifications } = useNotifications()

  useMicroScript(async ({ click, hideCursor, wait }) => {
    notifications.value = []
    hideCursor()
    await wait(700)
    for (const [i, message] of messages.entries()) {
      addNotification({
        id: `micro-${Date.now()}-${i}`,
        message,
        timestamp: new Date(Date.now() - (messages.length - i) * 60000).toISOString(),
      })
      await wait(650)
    }
    await wait(900)
    await click('.micro-notifications-scene .ep-header .ep-button')
    await wait(400 + messages.length * 100)
    hideCursor()
    await wait(1600)
  }, { loopDelay: 200 })
</script>

<template>
  <div class="micro-notifications-scene">
    <ep-notifications
      :notifications="notifications"
      @remove-notification="removeNotification"
      @clear-notifications="clearNotifications"
    />
  </div>
</template>

<style lang="scss">
  // The panel is already the frame, so the container gives up its own border
  // and padding and runs edge to edge inside it.
  .micro-notifications-scene {
    height: 44rem;
    margin: -1.2rem;

    > .ep-container {
      --ep-container-border-width: 0;
      --ep-container-padding: 0;
      --ep-container-bg-color: transparent;
      --ep-container-header-bg-color: var(--interface-surface);

      height: 100%;
    }

    .ep-notification {
      width: 100%;
    }
  }
</style>
