import { EpBadge, EpBanner, EpButton } from '@ericpitcock/epicenter-components-react'
import { InformationCircle } from '@ericpitcock/epicenter-icons-react/InformationCircle.jsx'
import type { Meta, StoryObj } from '@storybook/react-vite'
import type { CSSProperties } from 'react'

import {
  DEFAULT_TINT_COLOR,
  TINT_STYLES,
  TINT_TONES,
} from '../../../storybook-shared/tint-presets.js'
import { paddedSurface } from '../helpers/decorators'

interface TintStoryProps {
  customColor: string
}

const meta: Meta<TintStoryProps> = {
  title: 'Style/Tint',
  decorators: [paddedSurface],
  argTypes: {
    customColor: {
      name: 'Custom color',
      control: { type: 'color' },
    },
  },
}

export default meta

const rowStyle: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '1.2rem',
  marginBottom: '1.2rem',
}

const gridStyle: CSSProperties = {
  display: 'grid',
  gap: '1.2rem',
  gridTemplateColumns: 'repeat(auto-fill, minmax(30rem, 1fr))',
}

// Every tint style in every tone. The last column is any color you like.
export const Tint: StoryObj<TintStoryProps> = {
  render: ({ customColor }) => (
    <div style={{ display: 'grid', gap: '4rem', width: '100%' }}>
      {Object.entries(TINT_STYLES).filter(([, style]) => style).map(([styleLabel, style]) => {
        const tones = Object.entries(TINT_TONES).map(([label, tone]) => ({
          label,
          props: {
            className: [`ep-tint--${style}`, tone && `ep-tone--${tone}`].filter(Boolean).join(' '),
            style: (label === 'Custom' ? { '--ep-tone-color': customColor } : {}) as CSSProperties,
          },
        }))

        return (
          <section key={style}>
            <h3 style={{ marginBottom: '1.2rem' }}>{styleLabel}</h3>
            <div style={rowStyle}>
              {tones.map(({ label, props }) => <EpButton key={label} {...props}>{label}</EpButton>)}
            </div>
            <div style={rowStyle}>
              {tones.map(({ label, props }) => <EpBadge key={label} {...props} label={label} />)}
            </div>
            <div style={gridStyle}>
              {tones.map(({ label, props }) => (
                <EpBanner
                  key={label}
                  {...props}
                  icon={<InformationCircle />}
                  message={label}
                  subtext="Every color here comes from one"
                />
              ))}
            </div>
          </section>
        )
      })}
    </div>
  ),
  args: {
    customColor: DEFAULT_TINT_COLOR,
  },
}
