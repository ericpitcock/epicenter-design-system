import {
  EpTable,
  EpTableHead,
  useFixedHeader,
} from '@ericpitcock/epicenter-components-react'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { columns, fakeTableData } from '../../../storybook/data/tableData'
import { surfaceOverflow } from '../../../storybook/helpers/decorators'

const data = fakeTableData(60)

const FixedHeaderTable = () => {
  // No arguments: the hook watches the real header to decide when to pin, and
  // binds the pinned copy to the table container's own scroll.
  const { cellWidths, fixedHeader, tableRef } = useFixedHeader()

  return (
    // The clamp is load-bearing: without a definite width the container grows to
    // fit the table instead of scrolling, and the pinned header has no scroll to
    // follow.
    <div style={{ width: '100%', minWidth: 0, maxWidth: '100dvw' }}>
      <style>
        {`
          .fixed-header-story-banner {
            display: grid;
            height: 100px;
            border-bottom: 1px solid var(--border-color);
            place-items: center;
          }

          .fixed-header-story-banner + .ep-table-container {
            --ep-table-width: 100%;
            --ep-table-header-bg-color: var(--interface-bg);
            --ep-table-cell-white-space: nowrap;
          }
        `}
      </style>
      <div className="fixed-header-story-banner">Header</div>
      <EpTable
        ref={tableRef}
        bordered
        striped
        columns={columns}
        data={data}
        fixedHeader={fixedHeader}
        hiddenColumns={['id']}
        renderHeader={({ visibleColumns }) => (
          <EpTableHead columns={visibleColumns} />
        )}
        renderFixedHeader={({ visibleColumns }) => (
          <EpTableHead columns={visibleColumns} cellWidths={cellWidths} />
        )}
      />
    </div>
  )
}

const meta: Meta<typeof FixedHeaderTable> = {
  title: 'Components/Table/Fixed Header',
  component: FixedHeaderTable,
  decorators: [surfaceOverflow],
}

export default meta
type Story = StoryObj<typeof FixedHeaderTable>

export const FixedHeader: Story = {}
