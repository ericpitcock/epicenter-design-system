import React, { useCallback, useRef } from 'react'

import { type StickyColumns, StickyColumnsContext, useStickyColumns } from './useStickyColumns'

export interface Column {
  class?: string
  formatter?: (value: any, row: any) => any
  key: string
  label: string
  sortable?: boolean
  /**
   * Keeps the column in view at one edge while the table scrolls sideways.
   * Sticky columns must sit together at their edge.
   */
  sticky?: 'start' | 'end'
}

/** What `renderHeader` and `renderFixedHeader` receive */
export interface TableHeaderRenderProps extends StickyColumns {
  showActionsMenu: boolean
  visibleColumns: Column[]
}

export interface EpTableProps {
  /** Gives borders to your table rows */
  bordered?: boolean
  /** Additional CSS classes */
  className?: string
  /** The columns of the table */
  columns: Column[]
  /** Compact rows in a single line table scenario */
  compact?: boolean
  /** The data of the table */
  data: any[]
  /** Shows the pinned copy of the header. Drive it with `useFixedHeader` */
  fixedHeader?: boolean
  /** Columns to hide, but not filter from the data */
  hiddenColumns?: string[]
  /** Callback when container scrolls */
  onContainerScroll?: (scrollLeft: number) => void
  /** Callback when row is clicked */
  onRowClick?: (row: any) => void
  /** Actions menu renderer for each row */
  renderActionsMenu?: (row: any) => React.ReactNode
  /** Custom cell renderer for specific column */
  renderCell?: (column: Column, row: any) => React.ReactNode
  /** Custom fixed header renderer */
  renderFixedHeader?: (props: TableHeaderRenderProps) => React.ReactNode
  /** Custom header renderer */
  renderHeader?: (props: TableHeaderRenderProps) => React.ReactNode
  /** Selectable rows */
  selectable?: boolean
  /** Enable actions menu */
  showActionsMenu?: boolean
  /** Keeps the actions menu in view. Implied by any `sticky: 'end'` column */
  stickyActionsMenu?: boolean
  /** Sticky header or nah */
  stickyHeader?: boolean
  /** Background colors for every other row */
  striped?: boolean
}

/**
 * EpTable - Advanced table component with customizable columns, sorting, and actions
 * 
 * Supports hidden columns, selectable rows, striped/bordered styling, sticky headers,
 * and custom cell rendering with slot-like props.
 */
export const EpTable = React.forwardRef<HTMLDivElement, EpTableProps>(
  (
    {
      columns,
      data,
      hiddenColumns = [],
      compact = false,
      bordered = false,
      selectable = false,
      striped = false,
      stickyActionsMenu = false,
      stickyHeader = false,
      fixedHeader = false,
      showActionsMenu = false,
      renderHeader,
      renderFixedHeader,
      renderCell,
      renderActionsMenu,
      onRowClick,
      onContainerScroll,
      className = ''
    },
    ref
  ) => {
    const tableContainerRef = useRef<HTMLDivElement | null>(null)
    const tableElementRef = useRef<HTMLTableElement | null>(null)

    const visibleColumns = columns.filter(
      (column) => !hiddenColumns.includes(column.key)
    )

    const sticky = useStickyColumns({
      columns: visibleColumns,
      containerRef: tableContainerRef,
      showActionsMenu,
      stickyActionsMenu,
      tableRef: tableElementRef
    })
    const { stickyCell, stickyActionsCell } = sticky
    const actionsCell = stickyActionsCell()
    const actionsCellProps = {
      className: ['ep-table__actions-menu', actionsCell.className].filter(Boolean).join(' '),
      style: actionsCell.style
    }

    const tableClasses = [
      'ep-table',
      bordered && 'ep-table--bordered',
      compact && 'ep-table--compact',
      selectable && 'ep-table--selectable',
      stickyHeader && 'ep-table--sticky',
      striped && 'ep-table--striped',
      className
    ]
      .filter(Boolean)
      .join(' ')

    const handleRowClick = (row: any) => {
      if (!selectable) return
      onRowClick?.(row)
    }

    // Stable, so React does not detach and reattach the ref on every render
    const setContainerRef = useCallback((node: HTMLDivElement | null) => {
      tableContainerRef.current = node
      if (typeof ref === 'function') {
        ref(node)
      } else if (ref) {
        ref.current = node
      }
    }, [ref])

    const handleScroll = () => {
      if (!fixedHeader || !tableContainerRef.current) return
      onContainerScroll?.(tableContainerRef.current.scrollLeft)
    }

    const defaultCellRenderer = (column: Column, row: any) => {
      const value = row[column.key]
      const formatter = column.formatter

      if (formatter) {
        return formatter(value, row)
      }
      return value
    }

    // EpTableHead and EpTableSortableHeader are rendered by the consumer, from
    // the header render props, so they pick the bindings up from context. A
    // custom header spreads the same helper from the render props.
    return (
      <StickyColumnsContext.Provider value={sticky}>
        <div
          ref={setContainerRef}
          className="ep-table-container"
          onScroll={handleScroll}
        >
          {/*
            Marks the top edge of the header for useFixedHeader's pin detection. A
            zero-height marker rather than the header itself: an observer can only
            report the header leaving the viewport, which happens a full
            header-height after its top reaches the line.
          */}
          <div
            className="ep-table__pin-sentinel"
            aria-hidden="true"
          />
          <table
            ref={tableElementRef}
            className={tableClasses}
          >
            {renderHeader ? (
              renderHeader({ visibleColumns, showActionsMenu, stickyCell, stickyActionsCell })
            ) : (
              <thead>
                <tr>
                  {visibleColumns.map((column) => (
                    <th key={column.key} {...stickyCell(column)}>
                      <div>
                        <span className="label">{column.label}</span>
                      </div>
                    </th>
                  ))}
                  {showActionsMenu && (
                    <th {...actionsCellProps}>
                      <div>
                        <span className="label">&nbsp;</span>
                      </div>
                    </th>
                  )}
                </tr>
              </thead>
            )}
            <tbody>
              {data.map((row, rowIndex) => (
                <tr key={row.id != null ? `id:${row.id}` : `row:${rowIndex}`} onClick={() => handleRowClick(row)}>
                  {visibleColumns.map((column) => (
                    <td key={`body-${column.key}`} {...stickyCell(column)}>
                      {renderCell ? (
                        renderCell(column, row)
                      ) : (
                        <span className={column.class}>
                          {defaultCellRenderer(column, row)}
                        </span>
                      )}
                    </td>
                  ))}
                  {showActionsMenu && (
                    <td {...actionsCellProps}>
                      {renderActionsMenu?.(row)}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {(fixedHeader || renderFixedHeader) && (
            /*
             * The pinned header is `position: fixed`, so the container's
             * `overflow` does not clip it — scrolled right it would hang off the
             * container's leading edge. This wrapper is the fixed, clipping box,
             * sized over the container by useFixedHeader; the table inside is
             * what translates, driven by the container's scroll timeline in CSS.
             *
             * Mounted while hidden, so it is measured and in place before it
             * first shows.
             *
             * `aria-hidden` but NOT `inert`: while pinned this is the only
             * header on screen, so it has to stay clickable. That is safe as
             * long as it holds no focusable elements. The real header never
             * leaves the DOM, so screen readers still announce headers from it.
             */
            <div
              className="ep-table-fixed-viewport"
              style={{ display: fixedHeader ? undefined : 'none' }}
              aria-hidden="true"
            >
              <table
                className="ep-table ep-table--fixed-header"
              >
                {renderFixedHeader?.({ visibleColumns, showActionsMenu, stickyCell, stickyActionsCell })}
              </table>
            </div>
          )}
        </div>
      </StickyColumnsContext.Provider>
    )
  }
)

EpTable.displayName = 'EpTable'
