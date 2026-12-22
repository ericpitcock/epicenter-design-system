import { Cancel01 } from '@ericpitcock/epicenter-icons-react/Cancel01.jsx'
import { Search01 } from '@ericpitcock/epicenter-icons-react/Search01.jsx'
import {
  type ChangeEvent,
  forwardRef,
  Fragment,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  useRef,
  useState,
} from 'react'

import { autofillAttrs } from '../../utils/autofill'
import {
  parseSearchInput,
  type SearchQuery,
  type SearchTerms,
  toSearchTerms,
} from '../../utils/search-terms'

export interface EpMultiSearchProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'children' | 'defaultValue' | 'onBlur' | 'onChange' | 'onFocus'
> {
  /**
   * Placeholder shown once there is at least one term.
   * @default 'Add to your search'
   */
  addPlaceholder?: string
  /**
   * Focuses the input on mount.
   * @default false
   */
  autofocus?: boolean
  /**
   * Disables the input, the pills, and the clear button.
   * @default false
   */
  disabled?: boolean
  /**
   * Hides the leading search icon.
   * @default false
   */
  hideIcon?: boolean
  /** Replaces the leading search icon. */
  iconLeft?: ReactNode
  /**
   * Accessible name of the input.
   * @default 'Search'
   */
  label?: string
  /** Called when the input loses focus. */
  onBlur?: () => void
  /** Called with the text being typed. */
  onChange?: (value: string) => void
  /** Called when Escape is pressed in the input. */
  onEsc?: () => void
  /** Called when the input gains focus. */
  onFocus?: () => void
  /** Called with the new ordered terms, for controlling `queries`. */
  onQueriesChange?: (queries: SearchQuery[]) => void
  /** Called when the terms or an operator change, with AND groups joined by OR. */
  onSearch?: (terms: SearchTerms) => void
  /** Placeholder shown while there are no terms. */
  placeholder?: string
  /** The committed terms, in order. Omit to let the component keep them. */
  queries?: SearchQuery[]
  /**
   * The size variant, matching EpInput.
   * @default 'default'
   */
  size?: 'default' | 'large' | 'xlarge'
  /** The text being typed. Omit to let the component keep it. */
  value?: string
}

export const EpMultiSearch = forwardRef<HTMLDivElement, EpMultiSearchProps>(({
  addPlaceholder = 'Add to your search',
  autofocus = false,
  className = '',
  disabled = false,
  hideIcon = false,
  iconLeft,
  label = 'Search',
  onBlur,
  onChange,
  onEsc,
  onFocus,
  onQueriesChange,
  onSearch,
  placeholder = '',
  queries: queriesProp,
  size = 'default',
  value: valueProp,
  ...rest
}, ref) => {
  const [internalValue, setInternalValue] = useState('')
  const [internalQueries, setInternalQueries] = useState<SearchQuery[]>([])
  const inputRef = useRef<HTMLInputElement>(null)

  const value = valueProp ?? internalValue
  const queries = queriesProp ?? internalQueries

  const classes = [
    'ep-multi-search',
    size !== 'default' && `ep-multi-search--${size}`,
    disabled && 'ep-multi-search--disabled',
    className,
  ].filter(Boolean).join(' ')

  const clearable = !disabled && (queries.length > 0 || value.length > 0)

  const updateValue = (next: string) => {
    setInternalValue(next)
    onChange?.(next)
  }

  const commit = (next: SearchQuery[]) => {
    setInternalQueries(next)
    onQueriesChange?.(next)
    onSearch?.(toSearchTerms(next))
  }

  const focusInput = () => {
    inputRef.current?.focus()
  }

  const handleEnter = (event: KeyboardEvent<HTMLInputElement>) => {
    // Enter that confirms an IME composition is not a submit.
    if (event.nativeEvent.isComposing) return

    const { operator, text, typedOperator } = parseSearchInput(value, queries.length > 0)

    if (text) {
      event.preventDefault()
      updateValue('')
      commit([...queries, { operator, text }])
    } else if (typedOperator) {
      // An operator alone waits in the input for its term.
      event.preventDefault()
      updateValue(`${operator} `)
    }
  }

  const handleBackspace = (event: KeyboardEvent<HTMLInputElement>) => {
    // Holding the key to erase text must not run on into the pills.
    if (event.repeat || value !== '' || !queries.length) return
    commit(queries.slice(0, -1))
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      handleEnter(event)
    } else if (event.key === 'Backspace') {
      handleBackspace(event)
    } else if (event.key === 'Escape') {
      event.currentTarget.blur()
      onEsc?.()
    }
  }

  const handleRemove = (index: number) => {
    commit(queries.filter((_, i) => i !== index))
    // The button that had focus is about to go.
    focusInput()
  }

  const handleToggleOperator = (index: number) => {
    commit(queries.map((query, i) => {
      return i === index
        ? { ...query, operator: query.operator === 'AND' ? 'OR' : 'AND' }
        : query
    }))
  }

  const handleClear = () => {
    updateValue('')
    if (queries.length) commit([])
    focusInput()
  }

  const handleFieldClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) focusInput()
  }

  return (
    <div ref={ref} className={classes} {...rest}>
      {!hideIcon && (
        <div className="ep-multi-search__icon" onClick={focusInput}>
          {iconLeft ?? <Search01 />}
        </div>
      )}
      <div className="ep-multi-search__field" onClick={handleFieldClick}>
        {queries.map((query, index) => (
          <Fragment key={index}>
            {index > 0 && (
              <button
                type="button"
                className="ep-multi-search__operator"
                aria-label={`${query.operator}, switch to ${query.operator === 'AND' ? 'OR' : 'AND'}`}
                disabled={disabled}
                onClick={() => handleToggleOperator(index)}
              >
                {query.operator}
              </button>
            )}
            <button
              type="button"
              className="ep-multi-search__query"
              aria-label={`${query.text}, remove`}
              disabled={disabled}
              onClick={() => handleRemove(index)}
            >
              <span className="ep-multi-search__query-text">{query.text}</span>
              <Cancel01 aria-hidden="true" />
            </button>
          </Fragment>
        ))}
        <input
          ref={inputRef}
          className="ep-multi-search__input"
          type="text"
          data-focus-ring="none"
          {...autofillAttrs()}
          aria-label={label}
          autoFocus={autofocus}
          disabled={disabled}
          placeholder={queries.length ? addPlaceholder : placeholder}
          value={value}
          onBlur={() => onBlur?.()}
          onChange={(event: ChangeEvent<HTMLInputElement>) => updateValue(event.target.value)}
          onFocus={() => onFocus?.()}
          onKeyDown={handleKeyDown}
        />
      </div>
      {clearable && (
        <button
          type="button"
          className="ep-multi-search__clear"
          aria-label="Clear search"
          onClick={handleClear}
        >
          <Cancel01 aria-hidden="true" />
        </button>
      )}
    </div>
  )
})

EpMultiSearch.displayName = 'EpMultiSearch'
