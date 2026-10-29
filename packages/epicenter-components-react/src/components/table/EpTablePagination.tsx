import React, { useId, useMemo } from 'react'

import { EpButton } from '../button/EpButton'
import { EpFlex } from '../flexbox/EpFlex'
import { EpFooter } from '../footer/EpFooter'
import { EpSelect } from '../select/EpSelect'

export interface EpTablePaginationProps {
  /** Additional CSS classes */
  className?: string
  /** Current page number */
  currentPage: number
  /** Callback when page changes */
  onPageChange: (page: number) => void
  /** Callback when results per page changes */
  onResultsPerPageChange: (value: number) => void
  /** Results per page */
  resultsPerPage: number
  /** Show individual page buttons */
  showPages?: boolean
  /** Total number of pages */
  totalPages: number
}

const resultsPerPageOptions = [
  { label: '10', value: 10 },
  { label: '20', value: 20 },
  { label: '50', value: 50 },
  { label: '100', value: 100 }
]

// Static markup, built once at module load rather than on every render
const previousIcon = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
    <path d="M10 12l-4-4 4-4" stroke="currentColor" strokeWidth="2" fill="none" />
  </svg>
)

const nextIcon = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
    <path d="M6 12l4-4-4-4" stroke="currentColor" strokeWidth="2" fill="none" />
  </svg>
)

/**
 * EpTablePagination - Pagination controls for tables
 * 
 * Provides page navigation with optional page numbers, ellipsis truncation,
 * and results-per-page selector.
 */
export const EpTablePagination: React.FC<EpTablePaginationProps> = ({
  currentPage,
  showPages = false,
  resultsPerPage,
  totalPages,
  onPageChange,
  onResultsPerPageChange,
  className = ''
}) => {
  const truncationThreshold = 9
  // Unique per instance: a fixed id collided when a page had two paginations
  const resultsPerPageId = `${useId()}-results-per-page`

  const shouldShowStartEllipsis = totalPages > truncationThreshold && currentPage > 3
  const shouldShowEndEllipsis = totalPages > truncationThreshold && currentPage < totalPages - 2

  const pageRange = useMemo(() => {
    const range: number[] = []
    if (totalPages <= truncationThreshold) {
      for (let i = 2; i < totalPages; i++) {
        range.push(i)
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 2; i <= 4; i++) {
          range.push(i)
        }
      } else if (currentPage >= totalPages - 2) {
        for (let i = totalPages - 3; i < totalPages; i++) {
          range.push(i)
        }
      } else {
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          range.push(i)
        }
      }
    }
    return range
  }, [totalPages, currentPage])

  const prevPage = () => {
    if (currentPage > 1) {
      onPageChange(currentPage - 1)
    }
  }

  const nextPage = () => {
    if (currentPage < totalPages) {
      onPageChange(currentPage + 1)
    }
  }

  const resultsPerPageControl = (
    <EpFlex className="justify-end align-center gap-10 text--overflow-hidden">
      Results per page
      <div style={{ '--ep-input-styler-width': '7.5rem' } as React.CSSProperties}>
        <EpSelect
          value={resultsPerPage}
          selectId={resultsPerPageId}
          options={resultsPerPageOptions}
          onChange={(value) => onResultsPerPageChange(Number(value))}
        />
      </div>
    </EpFlex>
  )

  const pageControls = (
    <EpFlex>
      <EpButton
        disabled={currentPage === 1}
        aria-label="Previous page"
        onClick={prevPage}
        iconLeft={previousIcon}
      />
      {showPages && (
        <>
          <EpButton
            aria-label="First page"
            className={currentPage === 1 ? 'ep-button--selected' : ''}
            onClick={() => onPageChange(1)}
          >
            1
          </EpButton>
          {shouldShowStartEllipsis && <span>...</span>}
          {pageRange.map((page) => (
            <EpButton
              key={page}
              aria-label={`Page ${page}`}
              className={currentPage === page ? 'ep-button--selected' : ''}
              onClick={() => onPageChange(page)}
            >
              {page.toString()}
            </EpButton>
          ))}
          {shouldShowEndEllipsis && <span>...</span>}
          {totalPages > 1 && (
            <EpButton
              aria-label="Last page"
              className={currentPage === totalPages ? 'ep-button--selected' : ''}
              onClick={() => onPageChange(totalPages)}
            >
              {totalPages.toString()}
            </EpButton>
          )}
        </>
      )}
      <EpButton
        aria-label="Next page"
        disabled={currentPage === totalPages}
        onClick={nextPage}
        iconRight={nextIcon}
      />
    </EpFlex>
  )

  return (
    <div className={`ep-table-pagination${className ? ` ${className}` : ''}`}>
      <EpFooter
        rightGap="1rem"
        leftFlex="0 1 40rem"
        left={resultsPerPageControl}
        right={pageControls}
      />
    </div>
  )
}
