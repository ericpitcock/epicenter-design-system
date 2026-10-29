import { EpZoomControl } from '@ericpitcock/epicenter-components-react'
import type { EpZoomControlProps } from '@ericpitcock/epicenter-components-react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { centeredSurface } from '../../../storybook/helpers/decorators'

const meta: Meta<EpZoomControlProps> = {
  title: 'Components/Zoom Control',
  component: EpZoomControl,
  decorators: [centeredSurface],
  argTypes: {
    zoom: { control: { type: 'number', min: 0.1, max: 4, step: 0.05 } },
    canZoomIn: { control: 'boolean' },
    canZoomOut: { control: 'boolean' },
    shortcuts: { control: 'object' },
  },
}

export default meta
type Story = StoryObj<EpZoomControlProps>

const MIN_ZOOM = 0.1
const MAX_ZOOM = 4
const ZOOM_STEP = 1.25
const FIT_ZOOM = 0.42

const clamp = (zoom: number) => Math.min(Math.max(zoom, MIN_ZOOM), MAX_ZOOM)

// The control only reports what was asked for; this story is the consumer,
// owning the zoom, its limits and what "fit" means. Click the level for the
// menu: Zoom In and Out leave it open for repeated clicks.
export const ZoomControl: Story = {
  render: () => {
    const [zoom, setZoom] = useState(1)
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4rem' }}>
        <div style={{ display: 'grid', placeItems: 'center', width: '40rem', height: '28rem', overflow: 'hidden' }}>
          <div
            style={{
              width: '12rem',
              height: '8rem',
              borderRadius: 'var(--border-radius--large)',
              background: 'var(--primary-color)',
              transform: `scale(${zoom})`,
            }}
          />
        </div>
        <EpZoomControl
          zoom={zoom}
          canZoomIn={zoom < MAX_ZOOM}
          canZoomOut={zoom > MIN_ZOOM}
          onZoomIn={() => setZoom(current => clamp(current * ZOOM_STEP))}
          onZoomOut={() => setZoom(current => clamp(current / ZOOM_STEP))}
          onZoomToActual={() => setZoom(1)}
          onZoomToFit={() => setZoom(FIT_ZOOM)}
        />
      </div>
    )
  },
}

// Every prop as a control. Callbacks go to the Actions panel only, so the
// level stays where the Zoom control puts it.
export const Playground: Story = {
  args: {
    zoom: 1,
    canZoomIn: true,
    canZoomOut: true,
    shortcuts: { in: '⌘ +', out: '⌘ −', actual: '⌘ 0', fit: '⇧ 1' },
  },
}
