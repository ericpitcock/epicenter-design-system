import { ArrowDown01 } from '@ericpitcock/epicenter-icons-react/ArrowDown01.jsx'
import React, { forwardRef, ReactNode, useId, ChangeEvent } from 'react'

import { type LabelPosition, resolveFieldLabel } from '../../utils/field-label'
import { EpInputStyler } from '../input-styler/EpInputStyler'

export interface EpSelectOption {
  disabled?: boolean
  label: string
  value: string | number
}

export interface EpSelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'size' | 'onChange'> {
  /**
   * If true, automatically focuses the select on mount.
   * @default false
   */
  autofocus?: boolean
  /**
   * If true, disables the select element.
   * @default false
   */
  disabled?: boolean
  /** Shows the error border and marks the field invalid. Only needed for an error with no message. */
  error?: boolean
  /** Keeps space below the field for `errorMessage`, so the form doesn’t move when one appears. */
  errorEnabled?: boolean
  /** Shown below the field. Any text here puts the field in its error state, so leave it empty while the field is valid. */
  errorMessage?: string
  /**
   * Icon content for left side
   */
  iconLeft?: ReactNode
  /**
   * Label text for the select.
   */
  label?: string
  /**
   * `inside` puts the label in the field, where it stands in for the placeholder until there is a value. `outside` puts it above. Below `xlarge` the label is always above.
   * @default 'inside'
   */
  labelPosition?: LabelPosition
  /**
   * Handler called when select loses focus
   */
  onBlur?: () => void
  /**
   * Change handler for controlled select
   */
  onChange?: (value: string | number) => void
  /**
   * Handler called when select is focused
   */
  onFocus?: () => void
  /**
   * Array of option objects with 'label', 'value', and optional 'disabled' properties.
   */
  options: EpSelectOption[]
  /**
   * Placeholder text shown when no option is selected. Not shown while the label is inside the field.
   * @default 'Select an option'
   */
  placeholder?: string
  /**
   * If true, makes the select read-only.
   * @default false
   */
  readonly?: boolean
  /**
   * If true, marks the select as a required field.
   * @default false
   */
  required?: boolean
  /**
   * The ID attribute for the select element.
   */
  selectId?: string
  /**
   * The size variant of the select. Defaults to `xlarge` when the label is inside the field, otherwise `default`.
   */
  size?: 'small' | 'default' | 'large' | 'xlarge'
  /**
   * Current value of the select
   */
  value?: string | number
}

export const EpSelect = forwardRef<HTMLSelectElement, EpSelectProps>(({ 
  label = '',
  labelPosition = 'inside',
  disabled = false,
  autofocus = false,
  required = false,
  selectId,
  size,
  options,
  placeholder = 'Select an option',
  value = '',
  onChange,
  errorEnabled = false,
  error = false,
  errorMessage = '',
  iconLeft,
  onBlur,
  onFocus,
  ...rest
}, ref) => {
  const generatedId = useId()
  const computedId = selectId || rest.id || generatedId
  const field = resolveFieldLabel(label, labelPosition, size)
  // With the label inside, an empty select shows a blank option for the label to
  // sit over, unless the options bring their own for the empty value.
  const hasBlankOption = field.labelInside && !options.some(option => option.value === '')

  const hasError = error || !!errorMessage
  const selectClasses = [
    'ep-select',
    field.size !== 'default' && `ep-select--${field.size}`,
    disabled && 'ep-select--disabled',
    hasError && 'ep-select--error'
  ].filter(Boolean).join(' ')

  // Points assistive tech at the message
  const errorAttrs = {
    'aria-invalid': hasError || undefined,
    'aria-describedby': errorMessage ? `${computedId}-error` : undefined,
  }

  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    onChange?.(event.target.value)
  }

  const handleBlur = () => {
    onBlur?.()
  }

  const handleFocus = () => {
    onFocus?.()
  }

  return (
    <EpInputStyler
      id={computedId}
      label={label}
      labelInside={field.labelInside}
      disabled={disabled}
      size={field.size}
      errorEnabled={errorEnabled}
      error={error}
      errorMessage={errorMessage}
      iconLeft={iconLeft}
      iconRight={<ArrowDown01 />}
      iconRightVisible={true}
      iconRightClickable={false}
    >
      <select
        id={computedId}
        ref={ref}
        className={selectClasses}
        value={value}
        onChange={handleChange}
        onBlur={handleBlur}
        onFocus={handleFocus}
        disabled={disabled}
        autoFocus={autofocus}
        required={required}
        {...errorAttrs}
        {...rest}
      >
        {hasBlankOption && (
          <option className="ep-select__placeholder" disabled hidden value="" />
        )}
        {placeholder && !field.labelInside && (
          <option disabled value="">
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
            disabled={option.disabled}
          >
            {option.label}
          </option>
        ))}
      </select>
    </EpInputStyler>
  )
})

EpSelect.displayName = 'EpSelect'
