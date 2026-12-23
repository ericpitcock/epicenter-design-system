import {
  EpButton,
  EpTable,
  EpTableHead,
  type EpTableProps,
  EpTableSortableHeader,
  type TableColumn,
  useFixedHeader,
} from '@ericpitcock/epicenter-components-react'
import { MoreVertical } from '@ericpitcock/epicenter-icons-react/MoreVertical'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useMemo, useState } from 'react'

import { columns, fakeTableData } from '../../../storybook/data/tableData'
import { surfaceOverflow } from '../../../storybook/helpers/decorators'

interface StoryProps extends Omit<EpTableProps, 'columns' | 'data'> {
  /** Render a plain header that spreads `stickyCell` itself */
  customHeader?: boolean
  /** Keys of the columns to stick to the right */
  end?: string[]
  /** Pin a copy of the header to the page, rather than scrolling in a box */
  pinHeader?: boolean
  /** Keys of the columns to stick to the left */
  start?: string[]
}

type StoryColumn = TableColumn & {
  sorter?: (a: Record<string, unknown>, b: Record<string, unknown>) => number
}

const data = fakeTableData(60)

const pick = (keys: string[], sticky: 'start' | 'end'): StoryColumn[] =>
  keys.flatMap(key => columns
    .filter(column => column.key === key)
    .map(column => ({ ...column, sticky })))

const StickyColumnsTable = ({
  customHeader = false,
  end = [],
  pinHeader = false,
  start = [],
  ...props
}: StoryProps) => {
  const [sort, setSort] = useState<{ key: string; order: 'asc' | 'desc' }>({
    key: 'intensity',
    order: 'desc',
  })

  const { cellWidths, fixedHeader, tableRef } = useFixedHeader()

  // Sticky columns have to sit together at their edge, so they are moved there.
  const tableColumns: StoryColumn[] = [
    ...pick(start, 'start'),
    ...columns.filter(({ key }) => ![...start, ...end].includes(key)),
    ...pick(end, 'end'),
  ]

  const sortedData = useMemo(() => {
    const sorter = (columns as StoryColumn[]).find(({ key }) => key === sort.key)?.sorter
    const compare = sorter ?? ((a: Record<string, unknown>, b: Record<string, unknown>) => {
      const [x, y] = [a[sort.key], b[sort.key]] as [string, string]
      return x < y ? -1 : x > y ? 1 : 0
    })
    return [...data].sort((a, b) => compare(a, b) * (sort.order === 'asc' ? 1 : -1))
  }, [sort])

  const onSort = (key: string) => setSort(current => ({
    key,
    order: current.key === key && current.order === 'asc' ? 'desc' : 'asc',
  }))

  return (
    <div className={`sticky-columns-story${pinHeader ? '' : ' sticky-columns-story--boxed'}`}>
      <style>
        {`
          .sticky-columns-story {
            width: 100%;
            /* A definite width, so the table container scrolls rather than
               growing to fit the table. */
            max-width: 100dvw;
            min-width: 0;
          }

          .sticky-columns-story .ep-table-container {
            --ep-table-width: 100%;
            --ep-table-cell-white-space: nowrap;
          }

          .sticky-columns-story--boxed .ep-table-container {
            --ep-table-container-height: 60rem;
          }
        `}
      </style>
      <EpTable
        {...props}
        ref={tableRef}
        stickyHeader={!pinHeader}
        fixedHeader={pinHeader && fixedHeader}
        columns={tableColumns}
        data={sortedData}
        renderHeader={({ visibleColumns, showActionsMenu, stickyCell }) => customHeader
          ? (
            <thead>
              <tr>
                {visibleColumns.map(column => (
                  <th key={column.key} scope="col" {...stickyCell(column)}>
                    <div>
                      <span className="label">{column.label}</span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
          )
          : (
            <EpTableHead
              columns={visibleColumns}
              showActionsMenu={showActionsMenu}
              renderHeader={({ column }) => (
                <EpTableSortableHeader
                  column={column}
                  sortColumn={sort.key}
                  sortOrder={sort.order}
                  onSort={onSort}
                />
              )}
            />
          )}
        renderFixedHeader={pinHeader
          ? ({ visibleColumns, showActionsMenu }) => (
            <EpTableHead
              columns={visibleColumns}
              cellWidths={cellWidths}
              showActionsMenu={showActionsMenu}
              renderHeader={({ column, cellWidths: widths, columnIndex }) => (
                <EpTableSortableHeader
                  column={column}
                  columnIndex={columnIndex}
                  cellWidths={widths}
                  sortColumn={sort.key}
                  sortOrder={sort.order}
                  onSort={onSort}
                />
              )}
            />
          )
          : undefined}
        renderActionsMenu={() => (
          <EpButton
            size="small"
            aria-label="Actions"
            className="ep-button-var--ghost"
            iconLeft={<MoreVertical />}
          />
        )}
      />
    </div>
  )
}

const meta: Meta<typeof StickyColumnsTable> = {
  title: 'Components/Table/Sticky Columns',
  component: StickyColumnsTable,
  decorators: [surfaceOverflow],
  args: {
    bordered: true,
    compact: false,
    hiddenColumns: ['id'],
    selectable: true,
    showActionsMenu: false,
    stickyActionsMenu: false,
    striped: true,
  },
}

export default meta
type Story = StoryObj<typeof StickyColumnsTable>

export const Start: Story = {
  args: { start: ['start_date', 'location'] },
}

export const End: Story = {
  args: { end: ['distance'], showActionsMenu: true },
}

export const BothEdges: Story = {
  args: {
    start: ['start_date', 'location'],
    end: ['distance'],
    showActionsMenu: true,
  },
}

export const ActionsMenu: Story = {
  args: { showActionsMenu: true, stickyActionsMenu: true },
}

export const CustomHeader: Story = {
  args: { customHeader: true, start: ['start_date', 'location'] },
}

export const WithFixedHeader: Story = {
  args: {
    pinHeader: true,
    start: ['start_date', 'location'],
    end: ['distance'],
    showActionsMenu: true,
  },
}
