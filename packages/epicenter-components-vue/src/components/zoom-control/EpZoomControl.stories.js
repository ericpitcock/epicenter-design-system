import { EpZoomControl } from '@ericpitcock/epicenter-components-vue'
import { centeredSurface } from '@sb/helpers/decorators.js'
import { computed, ref } from 'vue'

export default {
  title: 'Components/Zoom Control',
  component: EpZoomControl,
  decorators: [centeredSurface],
  argTypes: {
    zoom: {
      name: 'Zoom',
      control: { type: 'number', min: 0.1, max: 4, step: 0.05 },
    },
    canZoomIn: {
      name: 'Can zoom in',
      control: { type: 'boolean' },
    },
    canZoomOut: {
      name: 'Can zoom out',
      control: { type: 'boolean' },
    },
    shortcuts: {
      name: 'Shortcut hints',
      control: { type: 'object' },
    },
  },
}

const MIN_ZOOM = 0.1
const MAX_ZOOM = 4
const ZOOM_STEP = 1.25

const clamp = zoom => Math.min(Math.max(zoom, MIN_ZOOM), MAX_ZOOM)

// The control only reports what was asked for; this story is the consumer,
// owning the zoom, its limits and what "fit" means. Click the level for the
// menu: Zoom In and Out leave it open for repeated clicks.
export const ZoomControl = () => ({
  components: { EpZoomControl },
  setup() {
    const zoom = ref(1)
    const fit = 0.42
    const boxStyle = computed(() => ({
      width: '12rem',
      height: '8rem',
      borderRadius: 'var(--border-radius--large)',
      background: 'var(--primary-color)',
      transform: `scale(${zoom.value})`,
    }))
    const onZoomIn = () => (zoom.value = clamp(zoom.value * ZOOM_STEP))
    const onZoomOut = () => (zoom.value = clamp(zoom.value / ZOOM_STEP))
    return { zoom, fit, boxStyle, onZoomIn, onZoomOut, MIN_ZOOM, MAX_ZOOM }
  },
  template: `
    <div style="display: flex; flex-direction: column; align-items: center; gap: 4rem;">
      <div style="display: grid; place-items: center; width: 40rem; height: 28rem; overflow: hidden;">
        <div :style="boxStyle" />
      </div>
      <ep-zoom-control
        :zoom="zoom"
        :can-zoom-in="zoom < MAX_ZOOM"
        :can-zoom-out="zoom > MIN_ZOOM"
        @zoom-in="onZoomIn"
        @zoom-out="onZoomOut"
        @zoom-to-actual="zoom = 1"
        @zoom-to-fit="zoom = fit"
      />
    </div>
  `,
})

// Every prop as a control. Events go to the Actions panel only, so the level
// stays where the Zoom control puts it.
export const Playground = args => ({
  components: { EpZoomControl },
  setup() {
    return { args }
  },
  template: '<ep-zoom-control v-bind="args" />',
})

Playground.args = {
  zoom: 1,
  canZoomIn: true,
  canZoomOut: true,
  shortcuts: { in: '⌘ +', out: '⌘ −', actual: '⌘ 0', fit: '⇧ 1' },
}
