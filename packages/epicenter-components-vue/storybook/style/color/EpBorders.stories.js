import { paddedBgOverflow } from '@sb/helpers/decorators.js'

// The two border tokens side by side, one row per interface layer, since how
// strong a border reads depends on what it sits on.
const BORDERS = [
  { token: '--border-color', note: 'Default' },
  { token: '--border-color--lighter', note: 'Brighter' },
]

const LAYERS = [
  '--interface-bg',
  '--interface-surface',
  '--interface-foreground',
  '--interface-overlay',
]

export default {
  title: 'Style/Borders',
  decorators: [paddedBgOverflow],
  parameters: {
    controls: { hideNoControlsWarning: true },
  },
}

export const Borders = () => ({
  setup() {
    const line = (token, width = 'hairline') =>
      `var(--border-width--${width}) solid var(${token})`
    return { BORDERS, LAYERS, line }
  },
  template: `
    <div style="display: grid; gap: var(--space--4); max-width: 96rem;">
      <div
        style="
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: var(--space--4);
        "
      >
        <header
          v-for="border in BORDERS"
          :key="border.token"
        >
          <code style="font-size: var(--font-size--body); color: var(--text-color--loud);">
            {{ border.token }}
          </code>
          <span style="margin-inline-start: var(--space--2); color: var(--text-color--subtle);">
            {{ border.note }}
          </span>
        </header>
      </div>

      <div
        v-for="layer in LAYERS"
        :key="layer"
        :style="{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 'var(--space--4)',
          padding: 'var(--space--4)',
          borderRadius: 'var(--border-radius--large)',
          background: 'var(' + layer + ')',
        }"
      >
        <span
          style="
            grid-column: 1 / -1;
            color: var(--text-color--subtle);
            font-size: var(--font-size--small);
          "
        >on {{ layer }}</span>

        <div
          v-for="border in BORDERS"
          :key="border.token"
          style="display: grid; gap: var(--space--3);"
        >
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space--3);">
            <div
              :style="{
                height: '6rem',
                border: line(border.token),
                borderRadius: 'var(--border-radius--large)',
              }"
            />
            <div
              :style="{
                display: 'flex',
                alignItems: 'center',
                height: 'var(--control-height--default)',
                paddingInline: 'var(--space--3)',
                border: line(border.token),
                borderRadius: 'var(--border-radius--default)',
                color: 'var(--text-color--subtle)',
              }"
            >Field</div>
          </div>
          <div :style="{ borderTop: line(border.token) }" />
          <div
            :style="{
              justifySelf: 'start',
              padding: 'var(--space--1) var(--space--3)',
              border: line(border.token, 'thick'),
              borderRadius: 'var(--border-radius--full)',
              fontSize: 'var(--font-size--small)',
            }"
          >Thick</div>
        </div>
      </div>
    </div>
  `,
})
