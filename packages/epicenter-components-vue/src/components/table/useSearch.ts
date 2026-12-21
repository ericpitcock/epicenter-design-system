import { type ComputedRef, type Ref, computed, ref } from 'vue'

import type { TableColumn, TableRow } from '../../types'
import { matchesSearchTerms, type SearchTerms } from '../../utils/search-terms'

/** Return type of the useSearch composable */
export interface UseSearchReturn {
  /** Update search terms (pass null to clear) */
  onSearchUpdate: (terms: SearchTerms | null) => void
  /** Filtered data matching the current search terms */
  searchedData: ComputedRef<TableRow[]>
  /** Current search terms: AND groups, joined by OR */
  searchTerms: Ref<SearchTerms>
}

/**
 * Composable that filters table data using AND/OR search terms.
 * Searches both raw and formatted cell values.
 *
 * @param data - Reactive array of table row data
 * @param columns - Optional reactive columns (used to apply formatters during search)
 */
export const useSearch = (
  data: Ref<TableRow[]>,
  columns?: Ref<TableColumn[]>
): UseSearchReturn => {
  const searchTerms = ref<SearchTerms>([])

  const searchedData = computed(() => {
    if (!searchTerms.value.length) {
      return data.value
    }

    return data.value.filter(row => {
      const searchableRow: TableRow = { ...row }

      if (columns?.value) {
        for (const column of columns.value) {
          if (column.formatter && row[column.key] !== undefined) {
            const formattedValue = column.formatter(row[column.key], row)
            searchableRow[`${column.key}_formatted`] = formattedValue
          }
        }
      }

      return matchesSearchTerms(JSON.stringify(searchableRow), searchTerms.value)
    })
  })

  const onSearchUpdate = (terms: SearchTerms | null): void => {
    searchTerms.value = terms ?? []
  }

  return { searchedData, searchTerms, onSearchUpdate }
}