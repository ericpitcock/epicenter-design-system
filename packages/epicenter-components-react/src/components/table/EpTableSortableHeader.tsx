import React, { useContext } from 'react'

import type { Column } from './EpTable'
import { StickyColumnsContext } from './useStickyColumns'

export type SortOrder = 'asc' | 'desc'

export interface EpTableSortableHeaderProps {
  /** Array of width values for each column cell */
  cellWidths?: React.CSSProperties[]
  /** Column configuration */
  column: Column
  /** Column index */
  columnIndex?: number
  /** Callback when header is clicked for sorting */
  onSort: (columnKey: string) => void
  /** Currently sorted column key */
  sortColumn: string
  /** Current sort order */
  sortOrder: SortOrder
}

/**
 * EpTableSortableHeader - Sortable table header cell
 * 
 * Displays column header with sort indicators and handles sort toggle.
 */
export const EpTableSortableHeader: React.FC<EpTableSortableHeaderProps> = ({
  column,
  cellWidths = [],
  columnIndex = 0,
  sortColumn,
  sortOrder,
  onSort
}) => {
  const { className, style } = useContext(StickyColumnsContext).stickyCell(column)

  const headerClass = sortColumn === column.key
    ? 'ep-table-sortable-header ep-table-sortable-header--active'
    : 'ep-table-sortable-header'

  const isSorted = column.sortable && sortColumn === column.key

  return (
    <th
      className={className}
      style={{ ...cellWidths[columnIndex], ...style }}
      onClick={() => onSort(column.key)}
    >
      <div className={headerClass}>
        {column.label}
        {isSorted && sortOrder === 'asc' && (
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M8 4l4 6H4z" />
          </svg>
        )}
        {isSorted && sortOrder === 'desc' && (
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M8 12l-4-6h8z" />
          </svg>
        )}
      </div>
    </th>
  )
}
