import { EpButton, EpProgressBar, EpToast } from '@ericpitcock/epicenter-components-vue'
import { cssPropArgTypes, withCssProps } from '@sb/helpers/cssProperties.js'
import { centeredSurface } from '@sb/helpers/decorators.js'
import { tintArgs, tintArgTypes, withTint } from '@sb/helpers/tint.js'
import { onBeforeUnmount, ref } from 'vue'

const placements = ['top-start', 'top-center', 'top-end', 'bottom-start', 'bottom-center', 'bottom-end']

export default {
  title: 'Components/Toast',
  component: EpToast,
  args: { ...tintArgs },
  decorators: [withTint('toast'), withCssProps('toast'), centeredSurface],
  argTypes: {
    ...tintArgTypes,
    placement: {
      name: 'Placement',
      options: placements,
      control: { type: 'select' },
    },
    dismissible: {
      name: 'Dismissible',
      control: { type: 'boolean' },
    },
    duration: {
      name: 'Duration (ms, 0 = stays)',
      control: { type: 'number', step: 500 },
    },
    ...cssPropArgTypes('toast'),
  },
}

export const Toast = args => ({
  components: { EpButton, EpToast },
  setup() {
    const open = ref(true)
    return { args, open }
  },
  template: `
    <ep-button class="ep-button-var--primary" @click="open = true">
      Show toast
    </ep-button>
    <ep-toast v-bind="args" v-model="open">
      <template #header>Album created</template>
      “Summer 2026” is ready for uploads.
      <template #actions>
        <ep-button size="small" @click="open = false">Open album</ep-button>
      </template>
    </ep-toast>
  `,
})

Toast.args = {
  placement: 'bottom-end',
  dismissible: true,
  duration: 0,
}

// One button per placement. Each opens its own toast, so several can be
// compared on screen at once.
export const Placements = () => ({
  components: { EpButton, EpToast },
  setup() {
    const open = ref(Object.fromEntries(placements.map(p => [p, false])))
    return { open, placements }
  },
  template: `
    <div style="display: grid; grid-template-columns: repeat(3, auto); gap: 0.8rem;">
      <ep-button
        v-for="placement in placements"
        :key="placement"
        @click="open[placement] = !open[placement]"
      >
        {{ placement }}
      </ep-button>
    </div>
    <ep-toast
      v-for="placement in placements"
      :key="placement"
      v-model="open[placement]"
      :placement="placement"
    >
      <template #header>{{ placement }}</template>
      Toggle me from the same button.
    </ep-toast>
  `,
})

// Closes itself after four seconds. Hover it, or Tab to its dismiss button,
// and the clock stops; leave and it resumes with the time that was left.
export const AutoDismiss = () => ({
  components: { EpButton, EpToast },
  setup() {
    const open = ref(false)
    return { open }
  },
  template: `
    <ep-button class="ep-button-var--primary" @click="open = true">
      Show for 4 seconds
    </ep-button>
    <ep-toast v-model="open" :duration="4000">
      <template #header>Link copied</template>
      Hover to keep this open.
    </ep-toast>
  `,
})

// The slideshow's upload panel: one row per file, each with its own bar.
// Not auto-dismissed, because it is reporting work in progress.
export const UploadProgress = () => ({
  components: { EpButton, EpProgressBar, EpToast },
  setup() {
    const open = ref(true)
    const files = ref([
      { name: 'IMG_2041.HEIC', progress: 100, error: null },
      { name: 'IMG_2042.HEIC', progress: 64, error: null },
      { name: 'Beach day.mov', progress: 12, error: null },
      { name: 'notes.txt', progress: 0, error: 'Not a photo or video' },
      { name: 'IMG_2043.jpg', progress: 0, error: null },
    ])
    const timer = setInterval(() => {
      for (const file of files.value) {
        if (!file.error && file.progress < 100) file.progress = Math.min(file.progress + 7, 100)
      }
    }, 300)
    onBeforeUnmount(() => clearInterval(timer))
    return { open, files }
  },
  template: `
    <ep-button @click="open = true">Show uploads</ep-button>
    <ep-toast v-model="open" aria-label="Uploads">
      <template #header>
        Uploading {{ files.filter(f => !f.error && f.progress < 100).length }} of {{ files.length }}
      </template>
      <div
        v-for="file in files"
        :key="file.name"
        style="display: grid; grid-template-columns: 1fr auto; gap: 0.4rem 1.2rem; align-items: center;"
      >
        <span style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">{{ file.name }}</span>
        <span style="color: var(--text-color--subtle); font-size: var(--font-size--small);">
          {{ file.error ?? (file.progress === 100 ? 'Done' : file.progress + '%') }}
        </span>
        <ep-progress-bar
          style="grid-column: 1 / -1;"
          size="small"
          :value="file.error ? 100 : file.progress"
          :status="file.error ? 'danger' : file.progress === 100 ? 'success' : 'primary'"
          :label="file.name"
        />
      </div>
    </ep-toast>
  `,
})
