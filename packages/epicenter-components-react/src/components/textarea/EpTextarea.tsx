import { ChangeEvent, FocusEvent, forwardRef, useId } from 'react';

import { autofillAttrs } from '../../utils/autofill';
import type { LabelPosition } from '../../utils/field-label';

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
  /** Shows the error border and marks the field invalid. Only needed for an error with no message. */
  error?: boolean;
  /** Keeps space below the field for `errorMessage`, so the form doesn’t move when one appears. */
  errorEnabled?: boolean;
  /** Shown below the field. Any text here puts the field in its error state, so leave it empty while the field is valid. */
  errorMessage?: string;
  /** The ID attribute for the textarea element */
  id?: string;
  /** Label text for the textarea */
  label?: string;
  /** `inside` puts the label in the field, where it stands in for the placeholder until there is a value. `outside` puts it above. */
  labelPosition?: LabelPosition;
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
  /** Placeholder text shown when textarea is empty. Not shown while the label is inside the field. */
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
  label = '',
  labelPosition = 'inside',
  name,
  placeholder,
  value,
  disabled = false,
  error = false,
  errorEnabled = false,
  errorMessage = '',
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
  const generatedId = useId();
  // Only a label or an error message refers to the id, so without one none is made up
  const computedId = id || (label || errorEnabled || errorMessage ? generatedId : undefined);
  const labelInside = !!label && labelPosition === 'inside';

  const hasError = error || !!errorMessage;
  const computedClasses = [
    'ep-textarea',
    autosize && 'ep-textarea--autosize',
    hasError && 'ep-textarea--error',
    labelInside && 'ep-textarea--label-inside',
    className,
  ].filter(Boolean).join(' ');

  // Points assistive tech at the message
  const errorAttrs = {
    'aria-invalid': hasError || undefined,
    'aria-describedby': errorMessage ? `${computedId}-error` : undefined,
  };

  return (
    <div className={computedClasses}>
      <div className="ep-textarea__field">
        {label && (
          <label className="ep-textarea__label" htmlFor={computedId}>
            {label}
          </label>
        )}
        {/* The blank placeholder is how the styles tell an empty field */}
        <textarea
          ref={ref}
          id={computedId}
          name={name}
          placeholder={labelInside ? ' ' : placeholder}
          data-focus-ring={labelInside ? 'none' : undefined}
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
          {...errorAttrs}
          spellCheck={spellCheck}
          wrap={wrap}
          onChange={onChange}
          onFocus={onFocus}
          onBlur={onBlur}
        />
      </div>
      {(errorEnabled || errorMessage) && (
        <p id={`${computedId}-error`} className="ep-textarea__error-message">
          {errorMessage || '\u00A0'}
        </p>
      )}
    </div>
  );
});

EpTextarea.displayName = 'EpTextarea';
