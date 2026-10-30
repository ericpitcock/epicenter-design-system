import { ChangeEvent, ReactNode, forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

export interface EpCheckboxProps {
  /** Whether the checkbox is checked */
  checked?: boolean;
  /** Optional children to override label */
  children?: ReactNode;
  /** Additional CSS classes */
  className?: string;
  /** Whether the checkbox is disabled */
  disabled?: boolean;
  /** The ID of the checkbox */
  id: string;
  /** Whether the checkbox is indeterminate */
  indeterminate?: boolean;
  /** The label for the checkbox */
  label: string;
  /** The name of the checkbox */
  name: string;
  /** Callback when checkbox state changes */
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  /** Whether the checkbox is required */
  required?: boolean;
  /** The value of the checkbox */
  value: string;
}

/**
 * EpCheckbox - A checkbox input component with label and various states
 */
export const EpCheckbox = forwardRef<HTMLInputElement, EpCheckboxProps>(({
  id,
  label,
  name,
  value,
  checked = false,
  disabled = false,
  indeterminate = false,
  required = false,
  onChange,
  className = '',
  children,
}, ref) => {
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current as HTMLInputElement);

  // `indeterminate` is a DOM property with no HTML attribute, so it can't be
  // rendered; set it on the element.
  useEffect(() => {
    if (input.current) input.current.indeterminate = indeterminate;
  }, [indeterminate]);

  const classes = ['ep-checkbox'];
  
  if (checked) classes.push('ep-checkbox--checked');
  if (disabled) classes.push('ep-checkbox--disabled');
  if (indeterminate) classes.push('ep-checkbox--indeterminate');
  if (className) classes.push(className);

  return (
    <label htmlFor={id} className={classes.join(' ')}>
      <input
        ref={input}
        id={id}
        type="checkbox"
        name={name}
        value={value}
        checked={checked}
        disabled={disabled}
        required={required}
        onChange={onChange}
      />
      {children != null && children !== false && children !== '' ? children : label}
    </label>
  );
});

EpCheckbox.displayName = 'EpCheckbox';
