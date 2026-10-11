import { EpButton, EpProgressBar } from '@ericpitcock/epicenter-components-react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useCallback, useEffect, useRef, useState } from 'react'

import { centeredSurface } from '../../../storybook/helpers/decorators'

const meta: Meta<typeof EpProgressBar> = {
  title: 'Components/Progress Bar',
  component: EpProgressBar,
  decorators: [centeredSurface],
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 100, step: 1 } },
    max: { control: 'number' },
    indeterminate: { control: 'boolean' },
    size: { control: 'radio', options: ['small', 'default', 'large'] },
    status: { control: 'radio', options: ['primary', 'success', 'warning', 'danger'] },
    label: { control: 'text' },
  },
}

export default meta
type Story = StoryObj<typeof EpProgressBar>

export const ProgressBar: Story = {
  render: (args) => (
    <div style={{ width: '32rem' }}>
      <EpProgressBar {...args} />
    </div>
  ),
  args: {
    value: 42,
    max: 100,
    indeterminate: false,
    size: 'default',
    status: 'primary',
    label: 'Upload progress',
  },
}

// Every size against every status color, at a fixed value.
export const SizesAndStatuses: Story = {
  render: () => {
    const sizes = ['small', 'default', 'large'] as const
    const statuses = ['primary', 'success', 'warning', 'danger'] as const

    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'auto 32rem', gap: '1.6rem 2.4rem', alignItems: 'center' }}>
        {sizes.flatMap(size => statuses.map(status => [
          <span key={`${size}-${status}-label`}>{size} / {status}</span>,
          <EpProgressBar
            key={`${size}-${status}`}
            size={size}
            status={status}
            value={65}
            label={`${size} ${status}`}
          />,
        ]))}
      </div>
    )
  },
}

// Work of unknown length. With reduced motion on, the sweep is replaced by a
// still, half-opacity bar.
export const Indeterminate: Story = {
  render: () => (
    <div style={{ width: '32rem' }}>
      <EpProgressBar indeterminate label="Scanning library" />
    </div>
  ),
}

// The slideshow's sync panel: a phase that starts indeterminate (scanning,
// count unknown), then fills as files are processed.
export const SyncPanel: Story = {
  render: () => {
    const [phase, setPhase] = useState('Scanning')
    const [done, setDone] = useState(0)
    const [total, setTotal] = useState(0)
    const timer = useRef<ReturnType<typeof setInterval>>(undefined)

    const start = useCallback(() => {
      clearInterval(timer.current)
      setPhase('Scanning')
      setDone(0)
      setTotal(0)
      let tick = 0
      let count = 0
      timer.current = setInterval(() => {
        tick += 1
        if (tick < 8) return
        if (tick === 8) {
          setPhase('Thumbnails')
          setTotal(1240)
        }
        count = Math.min(count + 97, 1240)
        setDone(count)
        if (count === 1240) {
          setPhase('Done')
          clearInterval(timer.current)
        }
      }, 250)
    }, [])

    useEffect(() => {
      start()
      return () => clearInterval(timer.current)
    }, [start])

    return (
      <div style={{ display: 'flex', width: '32rem', flexDirection: 'column', gap: '1.2rem', padding: '1.6rem', border: '1px solid var(--border-color)', borderRadius: 'var(--border-radius--large)', background: 'var(--interface-surface)' }}>
        <strong>{phase}</strong>
        <EpProgressBar
          indeterminate={total === 0}
          value={done}
          max={total || 100}
          status={phase === 'Done' ? 'success' : 'primary'}
          label="Sync progress"
        />
        <span style={{ color: 'var(--text-color--subtle)', fontSize: 'var(--font-size--small)' }}>
          {total === 0 ? 'Walking directories…' : `${done} of ${total} files`}
        </span>
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <EpButton size="small" onClick={start}>Sync again</EpButton>
        </div>
      </div>
    )
  },
}
