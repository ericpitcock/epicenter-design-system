import { EpNotification } from '@ericpitcock/epicenter-components-vue'
import { faker } from '@faker-js/faker'
import { cssPropArgTypes, withCssProps } from '@sb/helpers/cssProperties.js'
import { centeredSurface } from '@sb/helpers/decorators.js'
import { tintArgs, tintArgTypes, withTint } from '@sb/helpers/tint.js'
import { computed } from 'vue'

export default {
  title: 'Components/Notifications/Notification',
  component: EpNotification,
  args: { ...tintArgs },
  decorators: [withTint('notification'), withCssProps('notification'), centeredSurface],
  argTypes: {
    ...tintArgTypes,
    id: { table: { disable: true } },
    message: {
      name: 'Message',
      control: {
        type: 'text'
      }
    },
    timestamp: {
      name: 'Timestamp',
      control: {
        type: 'number'
      }
    },
    stripColor: {
      name: 'Strip Color',
      control: {
        type: 'color'
      }
    },
    styles: { table: { disable: true } },
  
    ...cssPropArgTypes('notification'),
  }
}

export const Notification = args => ({
  components: {
    EpNotification
  },
  setup() {
    const styles = computed(() => {
      return {
        // Inline, so it would outrank the strip color a tint picks.
        '--ep-notification-strip-bg-color': args.tintStyle === 'None' ? args.stripColor : null
      }
    })
    return { args, styles }
  },
  template: '<ep-notification v-bind="args" :style="styles" />'
})

Notification.args = {
  id: '1',
  message: 'The future is bright!',
  timestamp: faker.date.future({ days: 100 }).toISOString(),
  stripColor: '#FFD700'
}
