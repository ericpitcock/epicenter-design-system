import React from 'react'

import type { Column } from './EpTable'

export interface EpTableCellProps {
  /** Column configuration */
  column: Column
  /** Row data object */
  row: any
  /** Additional styles */
  styles?: React.CSSProperties[]
}

/**
 * EpTableCell - Table cell component with formatter support
 * 
 * Renders table cell content with optional value formatting via column.formatter.
 */
export const EpTableCell: React.FC<EpTableCellProps> = ({ row, column }) => {
  // Not memoized: rows and columns are usually new objects each render, so
  // the memo never hit, and a formatter call is cheap
  const value = row[column.key]
  const cellContent = column.formatter ? column.formatter(value, row) : value

  return <span className={column.class}>{cellContent}</span>
}
