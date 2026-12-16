import { EpCard, EpTable, EpTableHead, EpTruncate } from '@ericpitcock/epicenter-components-react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { type CSSProperties, useState } from 'react'

import { paddedBg } from '../../../storybook/helpers/decorators'

const files = [
  'quarterly-business-review-2026-draft.pdf',
  'quarterly-business-review-2026-final.pdf',
  'quarterly-business-review-2026-notes.docx',
  'budget.xlsx',
]

const meta: Meta<typeof EpTruncate> = {
  title: 'Components/Truncate',
  component: EpTruncate,
  decorators: [paddedBg],
  argTypes: {
    text: { control: 'text' },
    position: { control: 'radio', options: ['end', 'middle'] },
    tailLength: { control: 'number', if: { arg: 'position', eq: 'middle' } },
    fade: { control: 'boolean' },
    focusable: { control: 'boolean' },
    tooltipDelay: { control: 'number' },
    tooltipPosition: {
      control: 'select',
      options: [
        'top left',
        'top center',
        'top right',
        'right top',
        'right center',
        'right bottom',
        'bottom left',
        'bottom center',
        'bottom right',
        'left top',
        'left center',
        'left bottom',
      ],
    },
  },
}

export default meta
type Story = StoryObj<typeof EpTruncate>

const boxStyle: CSSProperties = {
  overflow: 'hidden',
  width: '30rem',
  minWidth: '6rem',
  maxWidth: '100%',
  padding: 'var(--space--3)',
  border: 'var(--border-width--hairline) solid var(--border-color)',
  borderRadius: 'var(--border-radius--default)',
  resize: 'horizontal',
}

// Drag the box's corner: the tooltip and the tab stop come and go with the cut.
export const Truncate: Story = {
  args: {
    text: 'The quarterly business review covers revenue, hiring, and the roadmap for next year',
    position: 'end',
    tailLength: 8,
    fade: false,
    focusable: true,
    tooltipDelay: 150,
    tooltipPosition: 'top left',
  },
  render: args => {
    const [truncated, setTruncated] = useState(false)
    return (
      <div style={{ display: 'grid', gap: 'var(--space--3)', marginTop: '6rem' }}>
        <div style={boxStyle}>
          <EpTruncate {...args} onOverflowChange={setTruncated} />
        </div>
        <p style={{ color: 'var(--text-color--subtle)' }}>
          {truncated
            ? 'Truncated. Hover or focus the text.'
            : 'The text fits, so there is no tooltip.'}
        </p>
      </div>
    )
  },
}

// Names that differ only at the end stay tellable apart.
export const Middle: Story = {
  args: {
    position: 'middle',
    tailLength: 10,
  },
  render: args => (
    <div style={{ marginTop: '6rem' }}>
      <div style={{ ...boxStyle, width: '24rem' }}>
        {files.map(file => <EpTruncate key={file} {...args} text={file} />)}
      </div>
    </div>
  ),
}

const columns = [
  { key: 'name', label: 'Name' },
  { key: 'owner', label: 'Owner' },
]

const owners = ['Ana Ruiz', 'Ben Cole', 'Ana Ruiz', 'Dee Park']
const rows = files.map((name, id) => ({ id, name, owner: owners[id] }))

// A cell grows to fit its text, so the component needs a width of its own. The
// tab stop is off: one per row would make the table slow to move through.
export const InATable: Story = {
  render: () => (
    <EpTable
      bordered
      columns={columns}
      data={rows}
      renderHeader={({ visibleColumns }) => (
        <EpTableHead columns={visibleColumns} />
      )}
      renderCell={(column, row) => column.key === 'name'
        ? (
          <EpTruncate
            text={row.name}
            position="middle"
            tailLength={10}
            focusable={false}
            style={{ width: '24rem' }}
          />
        )
        : row[column.key]}
    />
  ),
}

// The title sits inside the card's own button, which is already a tab stop. That
// button also stretches over the whole card, so the text has to be raised above
// it to notice the pointer. Clicking the text still activates the card.
export const InACard: Story = {
  render: () => (
    <div style={{ width: '24rem', marginTop: '4rem' }}>
      <EpCard
        title={(
          <EpTruncate
            text="Downtown Seattle from the water at sunset, looking east"
            focusable={false}
            style={{ position: 'relative', zIndex: 'calc(var(--z-index--overlap) + 1)' }}
          />
        )}
        meta="214 items"
        media={<img src="/sea-downtown-landscape.png" alt="" />}
      />
    </div>
  ),
}

export const RightToLeft: Story = {
  args: {
    text: 'تغطي المراجعة الفصلية للأعمال الإيرادات والتوظيف وخارطة الطريق للعام المقبل',
    fade: true,
    tooltipPosition: 'top right',
  },
  render: args => (
    <div dir="rtl" style={{ marginTop: '6rem' }}>
      <div style={boxStyle}>
        <EpTruncate {...args} />
      </div>
    </div>
  ),
}
