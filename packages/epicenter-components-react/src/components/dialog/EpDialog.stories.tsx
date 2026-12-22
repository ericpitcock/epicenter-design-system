import { EpButton, EpInput, EpDialog } from '@ericpitcock/epicenter-components-react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { centeredSurface } from '../../../storybook/helpers/decorators'

const meta: Meta<typeof EpDialog> = {
  title: 'Components/Dialog',
  component: EpDialog,
  decorators: [centeredSurface],
  argTypes: {
    type: {
      control: 'radio',
      options: ['modal', 'toast'],
      description: 'The type of dialog to display'
    },
    backdropClose: {
      control: 'boolean',
      description: 'Clicking backdrop closes the dialog'
    }
  }
}

export default meta
type Story = StoryObj<typeof EpDialog>

// `header` and `footer` turn the dialog into a panel with its own surface,
// border, padding and shadow. This is the shape of a typical form dialog.
export const Panel: Story = {
  render: (args) => {
    const [visible, setVisible] = useState(false)
    const [name, setName] = useState('Summer 2026')

    return (
      <>
        <EpButton className="ep-button-var--primary" onClick={() => setVisible(true)}>
          Rename album
        </EpButton>
        <EpDialog
          {...args}
          visible={visible}
          onClose={() => setVisible(false)}
          header={<h2>Rename album</h2>}
          footer={
            <>
              <EpButton className="ep-button-var--secondary" onClick={() => setVisible(false)}>
                Cancel
              </EpButton>
              <EpButton className="ep-button-var--primary" onClick={() => setVisible(false)}>
                Rename
              </EpButton>
            </>
          }
        >
          <EpInput
            value={name}
            onChange={setName}
            label="Name"
            inputId="dialog-story-name"
          />
        </EpDialog>
      </>
    )
  },
  args: {
    type: 'modal',
    backdropClose: true
  }
}

// Open it, press Escape, then open it again. The browser closes a modal on
// Escape by itself; EpDialog forwards the native close event to onClose
// so `visible` follows, and the second open works.
export const EscapeAndReopen: Story = {
  render: () => {
    const [visible, setVisible] = useState(false)
    const [closes, setCloses] = useState(0)

    return (
      <>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.6rem' }}>
          <EpButton className="ep-button-var--primary" onClick={() => setVisible(true)}>
            Open dialog
          </EpButton>
          <span>Closed {closes} time{closes === 1 ? '' : 's'}</span>
        </div>
        <EpDialog
          visible={visible}
          onClose={() => {
            setVisible(false)
            setCloses(c => c + 1)
          }}
          header={<h2>Press Escape</h2>}
        >
          <p>Then open this dialog again from the button behind it.</p>
        </EpDialog>
      </>
    )
  }
}

// A destructive confirmation: Cancel takes initial focus so Enter cannot
// delete anything by accident.
export const Confirm: Story = {
  render: () => {
    const [visible, setVisible] = useState(false)

    return (
      <>
        <EpButton className="ep-button-var--danger" onClick={() => setVisible(true)}>
          Delete album
        </EpButton>
        <EpDialog
          visible={visible}
          onClose={() => setVisible(false)}
          header={<h2>Delete “Summer 2026”?</h2>}
          footer={
            <>
              <EpButton
                className="ep-button-var--secondary"
                autoFocus
                onClick={() => setVisible(false)}
              >
                Cancel
              </EpButton>
              <EpButton className="ep-button-var--danger" onClick={() => setVisible(false)}>
                Delete
              </EpButton>
            </>
          }
        >
          <p>This removes the folder and the 214 files in it.</p>
        </EpDialog>
      </>
    )
  }
}
