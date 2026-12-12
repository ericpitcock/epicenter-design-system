import { EpSlider } from '@ericpitcock/epicenter-components-vue'
import { cssPropArgTypes, withCssProps } from '@sb/helpers/cssProperties.js'
import { centeredSurface } from '@sb/helpers/decorators.js'
import { reactive, ref } from 'vue'

export default {
  title: 'Components/Slider',
  component: EpSlider,
  decorators: [withCssProps('slider'), centeredSurface],
  argTypes: {
    label: { name: 'Label', control: 'text' },
    ariaLabel: { name: 'Aria label', control: 'text' },
    min: { name: 'Min', control: 'number' },
    max: { name: 'Max', control: 'number' },
    step: { name: 'Step', control: 'number' },
    showValue: { name: 'Show value', control: 'boolean' },
    disabled: { name: 'Disabled', control: 'boolean' },
    size: {
      name: 'Size',
      options: ['small', 'default', 'large'],
      control: { type: 'radio' },
    },
    formatValue: { table: { disable: true } },
    ...cssPropArgTypes('slider'),
  },
}

// Drag the thumb, or Tab to it and use the arrow keys, Home, and End.
export const Slider = args => ({
  components: { EpSlider },
  setup() {
    const value = ref(40)
    return { args, value }
  },
  template: '<ep-slider v-bind="args" v-model="value" />',
})

Slider.args = {
  label: 'Opacity',
  ariaLabel: undefined,
  min: 0,
  max: 100,
  step: 1,
  showValue: true,
  disabled: false,
  size: 'default',
}

// `formatValue` words the value, on screen and to a screen reader. The track
// holds still as the text gets longer.
export const FormattedValue = () => ({
  components: { EpSlider },
  setup() {
    const count = ref(7)
    const formatValue = value => `${value} colors`
    return { count, formatValue }
  },
  template: `
    <ep-slider
      v-model="count"
      aria-label="Number of colors"
      :min="2"
      :max="14"
      :format-value="formatValue"
      show-value
    />
  `,
})

export const Sizes = () => ({
  components: { EpSlider },
  setup() {
    const state = reactive({ small: 25, default: 50, large: 75 })
    return { state }
  },
  template: `
    <div style="display: flex; flex-direction: column; align-items: flex-start; gap: 1.6rem;">
      <ep-slider
        v-for="size in ['small', 'default', 'large']"
        :key="size"
        v-model="state[size]"
        :size="size"
        :label="size"
        show-value
      />
      <ep-slider
        :model-value="50"
        label="disabled"
        show-value
        disabled
      />
    </div>
  `,
})
