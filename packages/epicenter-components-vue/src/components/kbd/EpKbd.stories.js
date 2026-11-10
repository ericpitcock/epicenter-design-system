import { EpKbd } from '@ericpitcock/epicenter-components-vue'
import { cssPropArgTypes, withCssProps } from '@sb/helpers/cssProperties.js'
import { centeredBg } from '@sb/helpers/decorators.js'

export default {
  title: 'Components/Kbd',
  component: EpKbd,
  decorators: [withCssProps('kbd'), centeredBg],
  argTypes: {
    keys: { control: 'object' },
    ...cssPropArgTypes('kbd'),
  },
  args: {
    keys: ['mod', 'shift', 'p'],
  },
}

export const Kbd = args => ({
  components: { EpKbd },
  setup() {
    return { args }
  },
  template: `
    <div style="display: grid; gap: var(--space--4); justify-items: start;">
      <ep-kbd v-bind="args" />
      <ep-kbd :keys="['mod', 'k']" />
      <ep-kbd :keys="['enter']" />
      <ep-kbd :keys="['esc']" />
      <ep-kbd>Tab</ep-kbd>
    </div>
  `,
})
