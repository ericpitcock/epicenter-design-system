import React, { forwardRef, ReactNode, useId, KeyboardEvent, FocusEvent, ChangeEvent } from 'react'

import { autofillAttrs } from '../../utils/autofill'
import { type LabelPosition, resolveFieldLabel } from '../../utils/field-label'
import { EpInputStyler } from '../input-styler/EpInputStyler'

export interface EpInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'onChange' | 'onFocus' | 'onBlur'> {
  /**
   * Autofill is off unless this is set, e.g. `name` or `street-address`. Email, password, and tel inputs allow it by default; pass `off` to block it there too.
   */
  autoComplete?: string
  /**
   * If true, automatically focuses the input on mount.
   * @default false
   */
  autofocus?: boolean
  /**
   * If true, displays a clear button when input has a value.
   * @default false
   */
  clearable?: boolean
  /**
   * If true, disables the input element.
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
   * Icon content for right side (overridden by clearable button if active)
   */
  iconRight?: ReactNode
  /**
   * The ID attribute for the input element. Auto-generated if not provided.
   */
  inputId?: string
  /**
   * Label text for the input.
   */
  label?: string
  /**
   * `inside` puts the label in the field, where it stands in for the placeholder until there is a value. `outside` puts it above. Below `xlarge` the label is always above.
   * @default 'inside'
   */
  labelPosition?: LabelPosition
  /**
   * Handler called when input loses focus
   */
  onBlur?: (value: string) => void
  /**
   * Change handler for controlled input
   */
  onChange?: (value: string) => void
  /**
   * Handler called when clear button is clicked
   */
  onClear?: () => void
  /**
   * Handler called when Enter key is pressed
   */
  onEnter?: (value: string) => void
  /**
   * Handler called when Escape key is pressed
   */
  onEsc?: (value: string) => void
  /**
   * Handler called when input is focused
   */
  onFocus?: (value: string) => void
  /**
   * Placeholder text shown when the input is empty. Not shown while the label is inside the field.
   */
  placeholder?: string
  /**
   * If true, makes the input read-only.
   * @default false
   */
  readonly?: boolean
  /**
   * If true, marks the input as required.
   * @default false
   */
  required?: boolean
  /**
   * The size variant of the input. Defaults to `xlarge` when the label is inside the field, otherwise `default`.
   */
  size?: 'default' | 'large' | 'xlarge'
  /**
   * The input type attribute.
   * @default 'text'
   */
  type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'search'
  /**
   * Current value of the input
   */
  value?: string
}

export const EpInput = forwardRef<HTMLInputElement, EpInputProps>(({
  inputId,
  label = '',
  labelPosition = 'inside',
  type = 'text',
  autoComplete,
  placeholder,
  value = '',
  onChange,
  clearable = false,
  disabled = false,
  autofocus = false,
  required = false,
  readonly = false,
  size,
  errorEnabled = false,
  error = false,
  errorMessage = '',
  iconLeft,
  iconRight,
  onFocus,
  onBlur,
  onEsc,
  onEnter,
  onClear,
  ...rest
}, ref) => {
  const generatedId = useId()
  // An id passed as a plain attribute lands on the input, so the label follows it
  const computedId = inputId || rest.id || generatedId
  const field = resolveFieldLabel(label, labelPosition, size)
  // The label takes the placeholder's place when it is inside. The placeholder
  // stays, blank, because the styles tell an empty field by it.
  const computedPlaceholder = field.labelInside ? ' ' : placeholder || label
  const hasInput = !!value

  const inputClasses = [
    'ep-input',
    field.size !== 'default' && `ep-input--${field.size}`,
    disabled && 'ep-input--disabled'
  ].filter(Boolean).join(' ')

  const hasError = error || !!errorMessage
  // Points assistive tech at the message
  const errorAttrs = {
    'aria-invalid': hasError || undefined,
    'aria-describedby': errorMessage ? `${computedId}-error` : undefined,
  }

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange?.(event.target.value)
  }

  const handleFocus = (event: FocusEvent<HTMLInputElement>) => {
    onFocus?.(event.target.value)
  }

  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    onBlur?.(event.target.value)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      event.currentTarget.blur()
      onEsc?.(value)
    } else if (event.key === 'Enter') {
      onEnter?.(value)
    }
  }

  const handleClear = () => {
    onChange?.('')
    onClear?.()
    // Focus the input after clearing
    if (ref && 'current' in ref && ref.current) {
      ref.current.focus()
    }
  }

  return (
    <EpInputStyler
      id={computedId}
      hasInput={hasInput}
      label={label}
      labelInside={field.labelInside}
      clearable={clearable}
      disabled={disabled}
      errorEnabled={errorEnabled}
      error={error}
      errorMessage={errorMessage}
      size={field.size}
      iconLeft={iconLeft}
      iconRight={iconRight}
      onClear={handleClear}
    >
      <input
        id={computedId}
        ref={ref}
        className={inputClasses}
        type={type}
        placeholder={computedPlaceholder}
        value={value}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        autoFocus={autofocus}
        readOnly={readonly}
        required={required}
        {...autofillAttrs(autoComplete, type)}
        {...errorAttrs}
        {...rest}
      />
    </EpInputStyler>
  )
})

EpInput.displayName = 'EpInput'
