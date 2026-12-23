import { EpButton, EpContainer, EpNotification, EpNotifications, useNotifications, EpDialog } from '@ericpitcock/epicenter-components-vue'
import { faker } from '@faker-js/faker'
import { tintArgs, tintArgTypes, withTint } from '@sb/helpers/tint.js'
import { computed, ref } from 'vue'

export default {
  title: 'Components/Notifications/Notification Center',
  component: EpNotifications,
  args: { ...tintArgs },
  decorators: [withTint('notification')],
  argTypes: {
    ...tintArgTypes,
    emptyStateMessage: {
      name: 'Empty State Message',
      control: {
        type: 'text'
      }
    },
    notificationsTitle: {
      name: 'Notifications Title',
      control: {
        type: 'text'
      }
    },
  },
  parameters: {
    controls: { hideNoControlsWarning: true }
  }
}

export const NotificationCenter = args => ({
  components: {
    EpButton,
    EpContainer,
    EpNotification,
    EpNotifications,
    EpDialog,
  },
  setup() {
    const initNotifications = [
      {
        id: faker.string.uuid(),
        active: false,
        message: 'Welcome to Acme Asset Explorer! You just unlocked new levels of visibility into your assets and vulnerabilities.',
        timestamp: faker.date.past({ years: 2 }).toISOString(),
        style: {
          '--ep-notification-strip-bg-color': '#FFD700'
        },
      },
      {
        id: faker.string.uuid(),
        active: false,
        message: 'App version 1.0.3 is now available',
        timestamp: faker.date.past({ years: 1 }).toISOString(),
        style: {
          '--ep-notification-strip-bg-color': '#FFD700'
        },
      },
      {
        id: faker.string.uuid(),
        active: false,
        message: 'Your support request was sent successfully',
        timestamp: faker.date.recent({ days: 25 }).toISOString(),
        style: {
          '--ep-notification-strip-bg-color': '#FFD700'
        },
      },
      {
        id: faker.string.uuid(),
        active: false,
        message: 'You’re running low on endpoint licenses',
        timestamp: faker.date.recent({ days: 15 }).toISOString(),
        style: {
          '--ep-notification-strip-bg-color': '#FFD700'
        },
      },
      {
        id: faker.string.uuid(),
        active: false,
        message: 'Your organization has 34 assets with new critical vulnerabilities',
        timestamp: faker.date.recent({ days: 5 }).toISOString(),
        style: {
          '--ep-notification-strip-bg-color': '#FFD700'
        },
      }
    ]

    const {
      notifications,
      removeNotification,
      clearNotifications
    } = useNotifications(initNotifications)

    // The strip colors are inline, so they would outrank the one a tint picks.
    const items = computed(() => notifications.value.map(item =>
      args.tintStyle === 'None' ? item : { ...item, style: null }
    ))

    const showDialog = ref(false)
    const dialogType = ref('toast')

    function showToast() {
      dialogType.value = 'toast'
      showDialog.value = true
    }

    const showModal = () => {
      dialogType.value = 'modal'
      showDialog.value = true
    }

    return {
      args,
      items,
      removeNotification,
      clearNotifications,
      showDialog,
      showModal,
      showToast,
      dialogType,
    }
  },
  template: `
    <div style="width: 362px; height: 100%;">
      <ep-notifications
        v-bind="args"
        :notifications="items"
        @remove-notification="removeNotification"
        @clear-notifications="clearNotifications"
      />
      <ep-button style="margin-top: 2rem;" @click="showToast">
        Show Toast
      </ep-button>
      <ep-button style="margin-top: 2rem;" @click="showModal">
        Show Modal
      </ep-button>
      <ep-dialog
        :type="dialogType"
        backdrop-close
        v-model:modelValue="showDialog"
      >
        <ep-notification
          id="toast"
          message="This is a toast notification!"
          :timestamp="new Date().toISOString()"
          @dismiss="showDialog = false"
        />
      </ep-dialog>
    </div>
  `
})

NotificationCenter.args = {
  emptyStateMessage: 'No notifications to display',
  notificationsTitle: 'Notifications',
}

