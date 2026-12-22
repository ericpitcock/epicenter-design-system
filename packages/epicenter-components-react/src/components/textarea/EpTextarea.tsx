import { ChangeEvent, FocusEvent, forwardRef } from 'react';

import { autofillAttrs } from '../../utils/autofill';

export interface EpTextareaProps {
  /** Autofill is off unless this is set, e.g. `street-address`. */
  autoComplete?: string;
  /** If true, automatically focuses on mount */
  autoFocus?: boolean;
  /** Grows with its content. `rows` and `cols` are ignored; bound it with `--ep-textarea-min-height` and `--ep-textarea-max-height`. Falls back to the `rows` height in browsers without `field-sizing`. */
  autosize?: boolean;
  /** Additional CSS classes */
  className?: string;
  /** Number of visible text columns (width) */
  cols?: number;
  /** If true, disables the textarea */
  disabled?: boolean;
  /** The ID attribute for the textarea element */
  id?: string;
  /** Maximum character length allowed */
  maxLength?: number;
  /** Minimum character length required */
  minLength?: number;
  /** The name attribute for the textarea */
  name?: string;
  /** Callback when textarea loses focus */
  onBlur?: (event: FocusEvent<HTMLTextAreaElement>) => void;
  /** Callback when value changes */
  onChange?: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  /** Callback when textarea receives focus */
  onFocus?: (event: FocusEvent<HTMLTextAreaElement>) => void;
  /** Placeholder text shown when textarea is empty */
  placeholder?: string;
  /** If true, makes the textarea read-only */
  readOnly?: boolean;
  /** If true, marks the textarea as required */
  required?: boolean;
  /** Number of visible text rows */
  rows?: number;
  /** If true, enables spellcheck */
  spellCheck?: boolean;
  /** The value of the textarea */
  value?: string;
  /** Controls how text wraps */
  wrap?: 'soft' | 'hard';
}

/**
 * EpTextarea - A textarea input component with comprehensive configuration options
 */
export const EpTextarea = forwardRef<HTMLTextAreaElement, EpTextareaProps>(({
  id,
  name,
  placeholder,
  value,
  disabled = false,
  required = false,
  rows = 2,
  cols = 20,
  maxLength,
  minLength,
  readOnly = false,
  autoFocus = false,
  autosize = false,
  autoComplete,
  spellCheck = false,
  wrap = 'soft',
  onChange,
  onFocus,
  onBlur,
  className = '',
}, ref) => {
  const computedClasses = [
    'ep-textarea',
    autosize && 'ep-textarea--autosize',
    className,
  ].filter(Boolean).join(' ');

  return (
    <div className={computedClasses}>
      <textarea
        ref={ref}
        id={id}
        name={name}
        placeholder={placeholder}
        value={value}
        disabled={disabled}
        required={required}
        rows={rows}
        cols={cols}
        maxLength={maxLength}
        minLength={minLength}
        readOnly={readOnly}
        autoFocus={autoFocus}
        {...autofillAttrs(autoComplete)}
        spellCheck={spellCheck}
        wrap={wrap}
        onChange={onChange}
        onFocus={onFocus}
        onBlur={onBlur}
      />
    </div>
  );
});

EpTextarea.displayName = 'EpTextarea';
