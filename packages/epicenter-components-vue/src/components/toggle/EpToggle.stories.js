import { EpToggle } from '@ericpitcock/epicenter-components-vue'
import { cssPropArgTypes, withCssProps } from '@sb/helpers/cssProperties.js'
import { centeredSurface } from '@sb/helpers/decorators.js'
import { reactive } from 'vue'

export default {
  title: 'Components/Toggle',
  component: EpToggle,
  decorators: [withCssProps('toggle'), centeredSurface],
  argTypes: {
    isActive: { control: 'boolean' },
    disabled: { control: 'boolean' },
    label: {
      name: 'Label',
      control: 'text'
    },
    size: {
      name: 'Size',
      options: ['small', 'default', 'large'],
      control: {
        type: 'select',
      }
    },
  
    ...cssPropArgTypes('toggle'),
  }
}

export const Toggle = args => ({
  components: { EpToggle },
  setup() {
    const toggle = () => {
      args.isActive = !args.isActive
    }
    return { args, toggle }
  },
  template: '<ep-toggle v-bind="args" @toggle="toggle" />'
})

Toggle.args = {
  isActive: false,
  disabled: false,
  label: 'Toggle',
  size: 'default'
}
// Each size, wired to its own state. Tab to a switch and press Space or
// Enter: it is a native button with role="switch", so the keyboard and
// aria-checked come for free.
export const Sizes = () => ({
  components: { EpToggle },
  setup() {
    const state = reactive({ small: true, default: false, large: true })
    return { state }
  },
  template: `
    <div style="display: flex; flex-direction: column; gap: 1.6rem;">
      <ep-toggle
        v-for="size in ['small', 'default', 'large']"
        :key="size"
        :size="size"
        :label="size"
        :is-active="state[size]"
        @toggle="state[size] = !state[size]"
      />
      <ep-toggle
        label="disabled"
        is-active
        disabled
      />
    </div>
  `
})
