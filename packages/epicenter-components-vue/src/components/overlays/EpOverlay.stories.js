import { EpButton, EpInput, EpOverlay } from '@ericpitcock/epicenter-components-vue'
import { centeredSurface } from '@sb/helpers/decorators.js'
import { ref } from 'vue'

export default {
  title: 'Components/Overlay',
  component: EpOverlay,
  decorators: [centeredSurface],
  argTypes: {
    type: {
      name: 'Type',
      options: ['modal', 'toast'],
      control: { type: 'radio' },
    },
    backdropClose: {
      name: 'Backdrop closes',
      control: { type: 'boolean' },
    },
  },
}

// Header and footer slots turn the dialog into a panel with its own surface,
// border, padding and shadow. This is the shape of a typical form dialog.
export const Panel = args => ({
  components: { EpButton, EpInput, EpOverlay },
  setup() {
    const open = ref(false)
    const name = ref('Summer 2026')
    return { args, open, name }
  },
  template: `
    <ep-button class="ep-button-var--primary" @click="open = true">
      Rename album
    </ep-button>
    <ep-overlay v-bind="args" v-model="open">
      <template #header>
        <h2>Rename album</h2>
      </template>
      <ep-input
        v-model="name"
        label="Name"
        input-id="overlay-story-name"
      />
      <template #footer>
        <ep-button class="ep-button-var--secondary" @click="open = false">
          Cancel
        </ep-button>
        <ep-button class="ep-button-var--primary" @click="open = false">
          Rename
        </ep-button>
      </template>
    </ep-overlay>
  `,
})

Panel.args = {
  type: 'modal',
  backdropClose: true,
}

// Open it, press Escape, then open it again. The browser closes a modal on
// Escape by itself; the overlay listens for the dialog's close event so
// v-model follows, and the second open works. The counter shows each close
// arriving through the model.
export const EscapeAndReopen = () => ({
  components: { EpButton, EpOverlay },
  setup() {
    const open = ref(false)
    const closes = ref(0)
    const onUpdate = value => {
      if (!value) closes.value += 1
    }
    return { open, closes, onUpdate }
  },
  template: `
    <div style="display: flex; align-items: center; gap: 1.6rem;">
      <ep-button class="ep-button-var--primary" @click="open = true">
        Open dialog
      </ep-button>
      <span>Closed {{ closes }} time{{ closes === 1 ? '' : 's' }}</span>
    </div>
    <ep-overlay v-model="open" @update:model-value="onUpdate">
      <template #header>
        <h2>Press Escape</h2>
      </template>
      <p>Then open this dialog again from the button behind it.</p>
    </ep-overlay>
  `,
})

// A destructive confirmation: Cancel takes initial focus so Enter cannot
// delete anything by accident.
export const Confirm = () => ({
  components: { EpButton, EpOverlay },
  setup() {
    const open = ref(false)
    return { open }
  },
  template: `
    <ep-button class="ep-button-var--danger" @click="open = true">
      Delete album
    </ep-button>
    <ep-overlay v-model="open">
      <template #header>
        <h2>Delete “Summer 2026”?</h2>
      </template>
      <p>This removes the folder and the 214 files in it.</p>
      <template #footer>
        <ep-button
          class="ep-button-var--secondary"
          autofocus
          @click="open = false"
        >
          Cancel
        </ep-button>
        <ep-button class="ep-button-var--danger" @click="open = false">
          Delete
        </ep-button>
      </template>
    </ep-overlay>
  `,
})
