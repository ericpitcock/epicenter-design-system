import { EpButton, EpProgressBar, EpToast } from '@ericpitcock/epicenter-components-react'
import type { EpToastPlacement } from '@ericpitcock/epicenter-components-react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useEffect, useState } from 'react'

import { centeredSurface } from '../../../storybook/helpers/decorators'
import { tintArgs, tintArgTypes, withTint } from '../../../storybook/helpers/tint'

const placements: EpToastPlacement[] = ['top-start', 'top-center', 'top-end', 'bottom-start', 'bottom-center', 'bottom-end']

const meta: Meta<typeof EpToast> = {
  title: 'Components/Toast',
  component: EpToast,
  args: { ...tintArgs },
  decorators: [withTint('toast'), centeredSurface],
  argTypes: {
    ...tintArgTypes,
    placement: { control: 'select', options: placements },
    dismissible: { control: 'boolean' },
    duration: { control: { type: 'number', step: 500 }, description: 'ms, 0 = stays' },
  },
}

export default meta
type Story = StoryObj<typeof EpToast>

export const Toast: Story = {
  render: (args) => {
    const [visible, setVisible] = useState(true)
    return (
      <>
        <EpButton className="ep-button-var--primary" onClick={() => setVisible(true)}>
          Show toast
        </EpButton>
        <EpToast
          {...args}
          visible={visible}
          onClose={() => setVisible(false)}
          header="Album created"
          actions={<EpButton size="small" onClick={() => setVisible(false)}>Open album</EpButton>}
        >
          “Summer 2026” is ready for uploads.
        </EpToast>
      </>
    )
  },
  args: {
    placement: 'bottom-end',
    dismissible: true,
    duration: 0,
  },
}

// One button per placement. Each opens its own toast, so several can be
// compared on screen at once.
export const Placements: Story = {
  render: () => {
    const [open, setOpen] = useState<Record<string, boolean>>({})
    const toggle = (placement: string) => setOpen(o => ({ ...o, [placement]: !o[placement] }))
    return (
      <>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, auto)', gap: '0.8rem' }}>
          {placements.map(placement => (
            <EpButton key={placement} onClick={() => toggle(placement)}>{placement}</EpButton>
          ))}
        </div>
        {placements.map(placement => (
          <EpToast
            key={placement}
            placement={placement}
            visible={!!open[placement]}
            onClose={() => setOpen(o => ({ ...o, [placement]: false }))}
            header={placement}
          >
            Toggle me from the same button.
          </EpToast>
        ))}
      </>
    )
  },
}

// Closes itself after four seconds. Hover it, or Tab to its dismiss button,
// and the clock stops; leave and it resumes with the time that was left.
export const AutoDismiss: Story = {
  render: () => {
    const [visible, setVisible] = useState(false)
    return (
      <>
        <EpButton className="ep-button-var--primary" onClick={() => setVisible(true)}>
          Show for 4 seconds
        </EpButton>
        <EpToast visible={visible} onClose={() => setVisible(false)} duration={4000} header="Link copied">
          Hover to keep this open.
        </EpToast>
      </>
    )
  },
}

type UploadFile = { name: string; progress: number; error: string | null }

// The slideshow's upload panel: one row per file, each with its own bar.
// Not auto-dismissed, because it is reporting work in progress.
export const UploadProgress: Story = {
  render: () => {
    const [visible, setVisible] = useState(true)
    const [files, setFiles] = useState<UploadFile[]>([
      { name: 'IMG_2041.HEIC', progress: 100, error: null },
      { name: 'IMG_2042.HEIC', progress: 64, error: null },
      { name: 'Beach day.mov', progress: 12, error: null },
      { name: 'notes.txt', progress: 0, error: 'Not a photo or video' },
      { name: 'IMG_2043.jpg', progress: 0, error: null },
    ])

    useEffect(() => {
      const timer = setInterval(() => {
        setFiles(current => current.map(file =>
          file.error || file.progress >= 100 ? file : { ...file, progress: Math.min(file.progress + 7, 100) }
        ))
      }, 300)
      return () => clearInterval(timer)
    }, [])

    const active = files.filter(f => !f.error && f.progress < 100).length

    return (
      <>
        <EpButton onClick={() => setVisible(true)}>Show uploads</EpButton>
        <EpToast
          visible={visible}
          onClose={() => setVisible(false)}
          ariaLabel="Uploads"
          header={`Uploading ${active} of ${files.length}`}
        >
          {files.map(file => (
            <div
              key={file.name}
              style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '0.4rem 1.2rem', alignItems: 'center' }}
            >
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</span>
              <span style={{ color: 'var(--text-color--subtle)', fontSize: 'var(--font-size--small)' }}>
                {file.error ?? (file.progress === 100 ? 'Done' : `${file.progress}%`)}
              </span>
              <div style={{ gridColumn: '1 / -1' }}>
                <EpProgressBar
                  size="small"
                  value={file.error ? 100 : file.progress}
                  status={file.error ? 'danger' : file.progress === 100 ? 'success' : 'primary'}
                  label={file.name}
                />
              </div>
            </div>
          ))}
        </EpToast>
      </>
    )
  },
}
