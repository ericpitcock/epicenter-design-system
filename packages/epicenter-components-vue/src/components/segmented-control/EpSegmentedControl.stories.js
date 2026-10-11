import { EpButton, EpSegmentedControl } from '@ericpitcock/epicenter-components-vue'
import Image01 from '@ericpitcock/epicenter-icons-vue/Image01'
import LayoutGrid from '@ericpitcock/epicenter-icons-vue/LayoutGrid'
import LayoutList from '@ericpitcock/epicenter-icons-vue/LayoutList'
import Video01 from '@ericpitcock/epicenter-icons-vue/Video01'
import { centeredSurface } from '@sb/helpers/decorators.js'
import { markRaw, ref } from 'vue'

export default {
  title: 'Components/Segmented Control',
  component: EpSegmentedControl,
  decorators: [centeredSurface],
  argTypes: {
    size: {
      name: 'Size',
      options: ['small', 'default', 'large', 'xlarge'],
      control: { type: 'radio' },
    },
    variant: {
      name: 'Selected variant',
      options: ['primary', 'secondary', 'success', 'warning', 'danger'],
      control: { type: 'radio' },
    },
    disabled: {
      name: 'Disabled',
      control: { type: 'boolean' },
    },
    ariaLabel: {
      name: 'Aria label',
      control: { type: 'text' },
    },
  },
}

const textOptions = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'year', label: 'Year' },
]

// Click an option, or Tab to the group and use the arrow keys: the group is a
// single Tab stop and arrows move and select together, wrapping at the ends.
export const SegmentedControl = args => ({
  components: { EpSegmentedControl },
  setup() {
    const value = ref('week')
    return { args, value, textOptions }
  },
  template: `
    <div style="display: flex; flex-direction: column; align-items: center; gap: 1.6rem;">
      <ep-segmented-control v-bind="args" v-model="value" :options="textOptions" />
      <span>Selected: {{ value }}</span>
    </div>
  `,
})

SegmentedControl.args = {
  size: 'default',
  variant: 'primary',
  disabled: false,
  ariaLabel: 'Range',
}

// Icons ride alongside the labels; an icon-only option is not offered, since
// the label is the option's accessible name.
export const WithIcons = () => ({
  components: { EpSegmentedControl },
  setup() {
    const value = ref('grid')
    const options = [
      { value: 'grid', label: 'Grid', icon: markRaw(LayoutGrid) },
      { value: 'list', label: 'List', icon: markRaw(LayoutList) },
    ]
    return { value, options }
  },
  template: `
    <ep-segmented-control v-model="value" :options="options" aria-label="View" />
  `,
})

// Every size, each beside a plain EpButton of the same size: the options are
// EpButtons, so heights, padding and type match by construction.
export const Sizes = () => ({
  components: { EpButton, EpSegmentedControl },
  setup() {
    const values = ref({ small: 'day', default: 'week', large: 'month', xlarge: 'year' })
    return { values, textOptions }
  },
  template: `
    <div style="display: flex; flex-direction: column; align-items: flex-start; gap: 1.6rem;">
      <div
        v-for="size in ['small', 'default', 'large', 'xlarge']"
        :key="size"
        style="display: flex; align-items: center; gap: 0.8rem;"
      >
        <ep-segmented-control
          v-model="values[size]"
          :size="size"
          :options="textOptions"
          :aria-label="size + ' range'"
        />
        <ep-button :size="size">Export</ep-button>
      </div>
    </div>
  `,
})

// The selected option takes any EpButton variant.
export const Variants = () => ({
  components: { EpSegmentedControl },
  setup() {
    const variants = ['primary', 'secondary', 'success', 'warning', 'danger']
    const values = ref(Object.fromEntries(variants.map(v => [v, 'week'])))
    return { variants, values, textOptions }
  },
  template: `
    <div style="display: grid; grid-template-columns: auto auto; gap: 1.6rem 2.4rem; align-items: center;">
      <template v-for="variant in variants" :key="variant">
        <span>{{ variant }}</span>
        <ep-segmented-control
          v-model="values[variant]"
          :variant="variant"
          :options="textOptions"
          :aria-label="variant + ' range'"
        />
      </template>
    </div>
  `,
})

// One disabled option (skipped by the arrow keys), and a fully disabled group.
export const Disabled = () => ({
  components: { EpSegmentedControl },
  setup() {
    const one = ref('day')
    const all = ref('week')
    const partial = textOptions.map(option => ({ ...option, disabled: option.value === 'month' }))
    return { one, all, partial, textOptions }
  },
  template: `
    <div style="display: flex; flex-direction: column; align-items: flex-start; gap: 1.6rem;">
      <ep-segmented-control v-model="one" :options="partial" aria-label="Range, month unavailable" />
      <ep-segmented-control v-model="all" :options="textOptions" disabled aria-label="Range, disabled" />
    </div>
  `,
})

// The slideshow album filter: what the grid shows. Counts live in the labels
// so the choice says what it will produce.
export const MediaFilter = () => ({
  components: { EpSegmentedControl },
  setup() {
    const value = ref('all')
    const options = [
      { value: 'all', label: 'All 214' },
      { value: 'image', label: 'Images 198', icon: markRaw(Image01) },
      { value: 'video', label: 'Videos 16', icon: markRaw(Video01) },
    ]
    return { value, options }
  },
  template: `
    <ep-segmented-control v-model="value" :options="options" size="small" aria-label="Show" />
  `,
})
