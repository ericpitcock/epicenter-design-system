import './scenes/scenes.scss'
import MicroStage from './MicroStage.vue'
import BannerScene from './scenes/BannerScene.vue'
import BulkSelectScene from './scenes/BulkSelectScene.vue'
import ButtonScene from './scenes/ButtonScene.vue'
import ChecklistScene from './scenes/ChecklistScene.vue'
import DonutScene from './scenes/DonutScene.vue'
import InlineEditScene from './scenes/InlineEditScene.vue'
import LoadersScene from './scenes/LoadersScene.vue'
import NotificationsScene from './scenes/NotificationsScene.vue'
import ProgressScene from './scenes/ProgressScene.vue'
import RadioScene from './scenes/RadioScene.vue'
import SearchScene from './scenes/SearchScene.vue'
import SegmentedScene from './scenes/SegmentedScene.vue'
import StatusScene from './scenes/StatusScene.vue'
import TableScene from './scenes/TableScene.vue'
import TabsScene from './scenes/TabsScene.vue'
import TextareaScene from './scenes/TextareaScene.vue'
import ThemeToggleScene from './scenes/ThemeToggleScene.vue'
import TimelineScene from './scenes/TimelineScene.vue'
import ToastScene from './scenes/ToastScene.vue'
import ToggleScene from './scenes/ToggleScene.vue'
import TooltipScene from './scenes/TooltipScene.vue'
import ZoomScene from './scenes/ZoomScene.vue'

/**
 * Looping micro-animations of real Epicenter components, staged for marketing:
 * a brand-colored canvas, a device frame and a scripted cursor
 * that drives the live component. Pick an aspect, record the canvas, and the
 * clip loops seamlessly.
 *
 * The cursor, pace and play/pause only steer the script. What moves on screen
 * is the components' own transitions, so a change to their motion tokens shows
 * up here too.
 */
export default {
  title: 'Marketing/Micro Animations',
  parameters: {
    layout: 'fullscreen',
    controls: { sort: 'none' },
    a11y: { disable: true },
  },
  argTypes: {
    playing: {
      name: 'Playing',
      control: 'boolean',
      table: { category: 'Playback' },
    },
    speed: {
      name: 'Pace',
      control: { type: 'range', min: 0.25, max: 2, step: 0.25 },
      table: { category: 'Playback' },
    },
    showCursor: {
      name: 'Cursor',
      control: 'boolean',
      table: { category: 'Playback' },
    },
    aspect: {
      name: 'Aspect',
      options: ['fill', 'square', 'portrait', 'classic', 'wide'],
      control: {
        type: 'inline-radio',
        labels: {
          fill: 'Fill',
          square: '1:1',
          portrait: '4:5',
          classic: '4:3',
          wide: '16:9',
        },
      },
      table: { category: 'Stage' },
    },
    background: {
      name: 'Background',
      options: ['brand', 'gradient', 'neutral'],
      control: { type: 'inline-radio' },
      table: { category: 'Stage' },
    },
    device: {
      name: 'Device',
      options: ['panel', 'phone'],
      control: { type: 'inline-radio' },
      table: { category: 'Stage' },
    },
    scale: {
      name: 'Scale',
      control: { type: 'range', min: 0.75, max: 2, step: 0.05 },
      table: { category: 'Stage' },
    },
    longShadow: {
      name: 'Long shadow',
      control: 'boolean',
      table: { category: 'Stage' },
    },
  },
  args: {
    playing: true,
    speed: 1,
    showCursor: true,
    aspect: 'fill',
    background: 'gradient',
    device: 'panel',
    scale: 1.25,
    longShadow: true,
  },
}

// Each story is the same stage around a different scene. Re-keying the scene
// on device change restarts its script against the new layout.
const scene = (component, defaults) => {
  const story = args => ({
    components: { MicroStage, Scene: component },
    setup: () => ({ args }),
    template: `
      <micro-stage v-bind="args">
        <scene :key="args.device" />
      </micro-stage>
    `,
  })
  story.args = defaults
  return story
}

export const Toggle = scene(ToggleScene, {
  deviceWidth: 400,
})

export const SegmentedControl = scene(SegmentedScene, {
  deviceWidth: 440,
})

export const Button = scene(ButtonScene, {
  deviceWidth: 420,
})

export const ProgressBar = scene(ProgressScene, {
  deviceWidth: 440,
})

export const Checkbox = scene(ChecklistScene, {
  deviceWidth: 420,
})

export const SearchTypeahead = scene(SearchScene, {
  deviceWidth: 440,
})

export const Toast = scene(ToastScene, {
  deviceWidth: 420,
})

export const Notifications = scene(NotificationsScene, {
  deviceWidth: 440,
})

export const Tabs = scene(TabsScene, {
  deviceWidth: 440,
})

export const InlineEdit = scene(InlineEditScene, {
  deviceWidth: 440,
})

export const Tooltip = scene(TooltipScene, {
  deviceWidth: 380,
})

export const Radio = scene(RadioScene, {
  deviceWidth: 420,
})

export const DonutChart = scene(DonutScene, {
  deviceWidth: 460,
})

export const Timeline = scene(TimelineScene, {
  deviceWidth: 420,
})

export const ThemeToggle = scene(ThemeToggleScene, {
  deviceWidth: 420,
})

export const Loaders = scene(LoadersScene, {
  deviceWidth: 480,
})

export const Banner = scene(BannerScene, {
  deviceWidth: 460,
})

export const Table = scene(TableScene, {
  deviceWidth: 480,
})

export const ZoomControl = scene(ZoomScene, {
  deviceWidth: 460,
})

export const Textarea = scene(TextareaScene, {
  deviceWidth: 440,
})

export const ItemCount = scene(BulkSelectScene, {
  deviceWidth: 420,
})

export const StatusIndicator = scene(StatusScene, {
  deviceWidth: 420,
})
