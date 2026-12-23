import { EpBadge, EpBanner, EpButton } from '@ericpitcock/epicenter-components-vue'
import InformationCircle from '@ericpitcock/epicenter-icons-vue/InformationCircle'
import { paddedSurface } from '@sb/helpers/decorators.js'

import { DEFAULT_TINT_COLOR, TINT_STYLES, TINT_TONES } from '../../../../storybook-shared/tint-presets.js'

export default {
  title: 'Style/Tint',
  decorators: [paddedSurface],
  argTypes: {
    customColor: {
      name: 'Custom color',
      control: { type: 'color' },
    },
  },
}

// Every tint style in every tone. The last column is any color you like.
export const Tint = args => ({
  components: { EpBadge, EpBanner, EpButton, InformationCircle },
  setup() {
    const styles = Object.entries(TINT_STYLES).filter(([, style]) => style)
    const tones = Object.entries(TINT_TONES)
    const toneClass = tone => tone && `ep-tone--${tone}`
    const toneStyle = label =>
      label === 'Custom' ? { '--ep-tone-color': args.customColor } : null
    return { args, styles, tones, toneClass, toneStyle }
  },
  template: `
    <div style="display: grid; gap: 4rem; width: 100%;">
      <section v-for="[styleLabel, style] in styles" :key="style">
        <h3 style="margin-bottom: 1.2rem;">{{ styleLabel }}</h3>
        <div style="display: flex; flex-wrap: wrap; gap: 1.2rem; margin-bottom: 1.2rem;">
          <ep-button
            v-for="[label, tone] in tones"
            :key="label"
            :class="['ep-tint--' + style, toneClass(tone)]"
            :style="toneStyle(label)"
          >
            {{ label }}
          </ep-button>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 1.2rem; margin-bottom: 1.2rem;">
          <ep-badge
            v-for="[label, tone] in tones"
            :key="label"
            :class="['ep-tint--' + style, toneClass(tone)]"
            :style="toneStyle(label)"
            :label="label"
          />
        </div>
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(30rem, 1fr)); gap: 1.2rem;">
          <ep-banner
            v-for="[label, tone] in tones"
            :key="label"
            :class="['ep-tint--' + style, toneClass(tone)]"
            :style="toneStyle(label)"
          >
            <template #icon><information-circle /></template>
            <template #message>{{ label }}</template>
            <template #subtext>Every color here comes from one</template>
          </ep-banner>
        </div>
      </section>
    </div>
  `,
})

Tint.args = {
  customColor: DEFAULT_TINT_COLOR,
}
