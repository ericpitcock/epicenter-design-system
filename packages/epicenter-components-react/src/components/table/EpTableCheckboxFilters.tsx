import React, { useId } from 'react'

import { EpCheckbox } from '../checkbox/EpCheckbox'
import { EpFlex } from '../flexbox/EpFlex'

export interface CheckboxFilter {
  checked: boolean
  label: string
  value?: any
}

export interface EpTableCheckboxFiltersProps {
  /** Additional CSS classes */
  className?: string
  /** Object with category keys and arrays of checkbox filter objects */
  filters: Record<string, CheckboxFilter[]>
  /** Callback when checkbox state changes */
  onUpdateFilters: (params: { category: string; label: string; checked: boolean }) => void
  /** Whether to show section labels */
  sectionLabels?: boolean
}

const UNDERSCORES = /_/g
const WHITESPACE = /\s+/g

/**
 * EpTableCheckboxFilters - Checkbox filter groups for tables
 * 
 * Displays categorized checkbox filters with optional section headers.
 */
export const EpTableCheckboxFilters: React.FC<EpTableCheckboxFiltersProps> = ({
  filters,
  sectionLabels = true,
  onUpdateFilters,
  className = ''
}) => {
  // Labels are free text; an id with spaces in it is invalid and broke the
  // label/checkbox association. The useId prefix keeps two instances apart.
  const idPrefix = useId()
  const checkboxId = (category: string, label: string) =>
    `${idPrefix}-${category}-${label}`.replace(WHITESPACE, '-')

  const handleCheckboxChange = (category: string, label: string, checked: boolean) => {
    onUpdateFilters({ category, label, checked })
  }

  return (
    <div className={`ep-table-checkbox-filters${className ? ` ${className}` : ''}`}>
      <EpFlex className="flex-col gap-30">
        {Object.entries(filters).map(([category, filterSet]) => (
          <EpFlex key={category} className="ep-table-checkbox-filters__container flex-col">
            {sectionLabels && (
              <h3 className="text-style--section">
                {category.replace(UNDERSCORES, ' ')}
              </h3>
            )}
            {filterSet.map((checkbox) => (
              <EpCheckbox
                key={checkbox.label}
                id={checkboxId(category, checkbox.label)}
                name={category}
                value={String(checkbox.value ?? checkbox.label)}
                label={checkbox.label}
                checked={checkbox.checked}
                onChange={(event) =>
                  handleCheckboxChange(category, checkbox.label, event.target.checked)
                }
              />
            ))}
          </EpFlex>
        ))}
      </EpFlex>
    </div>
  )
}
