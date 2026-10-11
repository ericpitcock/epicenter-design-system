import { EpButton, EpProgressBar } from '@ericpitcock/epicenter-components-vue'
import { cssPropArgTypes, withCssProps } from '@sb/helpers/cssProperties.js'
import { centeredSurface } from '@sb/helpers/decorators.js'
import { onBeforeUnmount, ref } from 'vue'

export default {
  title: 'Components/Progress Bar',
  component: EpProgressBar,
  decorators: [withCssProps('progress-bar'), centeredSurface],
  argTypes: {
    value: {
      name: 'Value',
      control: { type: 'range', min: 0, max: 100, step: 1 },
    },
    max: {
      name: 'Max',
      control: { type: 'number' },
    },
    indeterminate: {
      name: 'Indeterminate',
      control: { type: 'boolean' },
    },
    size: {
      name: 'Size',
      options: ['small', 'default', 'large'],
      control: { type: 'radio' },
    },
    status: {
      name: 'Status',
      options: ['primary', 'success', 'warning', 'danger'],
      control: { type: 'radio' },
    },
    label: {
      name: 'Label',
      control: { type: 'text' },
    },
    ...cssPropArgTypes('progress-bar'),
  },
}

export const ProgressBar = args => ({
  components: { EpProgressBar },
  setup() {
    return { args }
  },
  template: `
    <div style="width: 32rem;">
      <ep-progress-bar v-bind="args" />
    </div>
  `,
})

ProgressBar.args = {
  value: 42,
  max: 100,
  indeterminate: false,
  size: 'default',
  status: 'primary',
  label: 'Upload progress',
}

// Every size against every status color, at a fixed value.
export const SizesAndStatuses = () => ({
  components: { EpProgressBar },
  setup() {
    const sizes = ['small', 'default', 'large']
    const statuses = ['primary', 'success', 'warning', 'danger']
    return { sizes, statuses }
  },
  template: `
    <div style="display: grid; grid-template-columns: auto 32rem; gap: 1.6rem 2.4rem; align-items: center;">
      <template v-for="size in sizes" :key="size">
        <template v-for="status in statuses" :key="size + status">
          <span>{{ size }} / {{ status }}</span>
          <ep-progress-bar
            :size="size"
            :status="status"
            :value="65"
            :label="size + ' ' + status"
          />
        </template>
      </template>
    </div>
  `,
})

// Work of unknown length. With reduced motion on, the sweep is replaced by a
// still, half-opacity bar.
export const Indeterminate = () => ({
  components: { EpProgressBar },
  template: `
    <div style="width: 32rem;">
      <ep-progress-bar indeterminate label="Scanning library" />
    </div>
  `,
})

// The slideshow's sync panel: a phase that starts indeterminate (scanning,
// count unknown), then fills as files are processed.
export const SyncPanel = () => ({
  components: { EpButton, EpProgressBar },
  setup() {
    const phase = ref('Scanning')
    const done = ref(0)
    const total = ref(0)
    let timer

    const start = () => {
      clearInterval(timer)
      phase.value = 'Scanning'
      done.value = 0
      total.value = 0
      let tick = 0
      timer = setInterval(() => {
        tick += 1
        if (tick === 8) {
          phase.value = 'Thumbnails'
          total.value = 1240
        }
        if (total.value > 0) done.value = Math.min(done.value + 97, total.value)
        if (total.value > 0 && done.value === total.value) {
          phase.value = 'Done'
          clearInterval(timer)
        }
      }, 250)
    }

    start()
    onBeforeUnmount(() => clearInterval(timer))

    return { phase, done, total, start }
  },
  template: `
    <div style="display: flex; width: 32rem; flex-direction: column; gap: 1.2rem; padding: 1.6rem; border: 1px solid var(--border-color); border-radius: var(--border-radius--large); background: var(--interface-surface);">
      <strong>{{ phase }}</strong>
      <ep-progress-bar
        :indeterminate="total === 0"
        :value="done"
        :max="total || 100"
        :status="phase === 'Done' ? 'success' : 'primary'"
        label="Sync progress"
      />
      <span style="color: var(--text-color--subtle); font-size: var(--font-size--small);">
        {{ total === 0 ? 'Walking directories…' : done + ' of ' + total + ' files' }}
      </span>
      <div style="display: flex; justify-content: flex-end;">
        <ep-button size="small" @click="start">Sync again</ep-button>
      </div>
    </div>
  `,
})
