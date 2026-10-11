<script setup lang="ts">
  import Cancel01 from '@ericpitcock/epicenter-icons-vue/Cancel01'
  import { useTimeAgo } from '@vueuse/core'

  import EpButton from '../button/EpButton.vue'

  interface Props {
    /** Unique identifier for the notification. */
    id: string
    /** The notification message text to display. */
    message: string
    /** ISO 8601 timestamp string for when the notification was created. */
    timestamp?: string
  }

  const { timestamp = new Date().toISOString() } = defineProps<Props>()

  const emit = defineEmits<{ dismiss: [] }>()

  defineOptions({ name: 'EpNotification' })

  const dismissNotification = (): void => { emit('dismiss') }
</script>

<template>
  <div class="ep-notification">
    <div class="ep-notification__color-strip" />
    <div class="ep-notification__body">
      <div class="ep-notification__message">
        <p class="ep-notification__message__text font-size--small">
          {{ message }}
        </p>
        <p class="ep-notification__message__timestamp">
          {{ useTimeAgo(timestamp) }}
        </p>
      </div>
      <ep-button
        class="ep-button-var--ghost"
        aria-label="Dismiss notification"
        @click.stop="dismissNotification"
      >
        <template #icon-right>
          <cancel01 />
        </template>
      </ep-button>
    </div>
  </div>
</template>
