import { Calendar01 } from '@ericpitcock/epicenter-icons-react/Calendar01.jsx';
import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useImperativeHandle,
  InputHTMLAttributes,
} from 'react';

import { useLatest } from '../../hooks/useLatest';
import { autofillAttrs } from '../../utils/autofill';
import { restoreDayFocus } from '../../utils/calendar-focus';
import { type LabelPosition, resolveFieldLabel } from '../../utils/field-label';
import { EpInputStyler } from '../input-styler/EpInputStyler';

type FlatpickrInstance = {
  destroy: () => void;
  setDate: (date: Date | string | Date[] | string[], triggerChange?: boolean) => void;
  clear: () => void;
  open: () => void;
  close: () => void;
};

export interface EpDatePickerInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** Shows the error border and marks the field invalid. Only needed for an error with no message. */
  error?: boolean;
  /** Keeps space below the field for `errorMessage`, so the form doesn’t move when one appears. */
  errorEnabled?: boolean;
  /** Shown below the field. Any text here puts the field in its error state, so leave it empty while the field is valid. */
  errorMessage?: string;
  /** Label text for the input. */
  label?: string;
  /** `inside` puts the label in the field, where it stands in for the placeholder until there is a date. `outside` puts it above. Below `xlarge` the label is always above. */
  labelPosition?: LabelPosition;
  /** Defaults to `xlarge` when the label is inside the field, otherwise `default`. */
  size?: 'default' | 'large' | 'xlarge';
}

export interface EpDatePickerProps
  extends Omit<EpDatePickerInputProps, 'onChange'> {
  className?: string;
  dateFormat?: string;
  enableCloseOnSelect?: boolean;
  inputProps?: EpDatePickerInputProps;
  mode?: 'single' | 'multiple' | 'range';
  onChange?: (dates: Date[], dateStr: string) => void;
  onOpen?: () => void;
  positionX?: 'auto' | 'left' | 'right';
  positionY?: 'auto' | 'above' | 'below';
  value?: string | string[];
}

export interface EpDatePickerRef {
  flatpickr: FlatpickrInstance | null;
}

export const EpDatePicker = forwardRef<EpDatePickerRef, EpDatePickerProps>(
  (
    {
      value,
      onChange,
      onOpen,
      mode = 'single',
      dateFormat = 'Y-m-d',
      positionX = 'auto',
      positionY = 'auto',
      enableCloseOnSelect = true,
      inputProps = {},
      className = '',
      style,
      ...props
    },
    ref
  ) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const flatpickrRef = useRef<FlatpickrInstance | null>(null);

    // Flatpickr's hooks are bound when the instance is built. Reading the
    // callbacks and value through refs means a parent passing inline handlers,
    // or the value it just received from onChange, does not tear down and
    // rebuild the picker (closing an open calendar) on every render.
    const onChangeRef = useLatest(onChange);
    const onOpenRef = useLatest(onOpen);
    const valueRef = useLatest(value);
    const mobileLabelRef = useLatest(
      props.label || inputProps.label || props.placeholder || inputProps.placeholder || 'Select date...'
    );
    const valueKey = Array.isArray(value) ? value.join('|') : value ?? '';

    useImperativeHandle(ref, () => ({
      get flatpickr() {
        return flatpickrRef.current;
      },
    }));

    useEffect(() => {
      let cancelled = false;

      const initFlatpickr = async () => {
        if (!inputRef.current) return;

        try {
          // Dynamic import of Flatpickr
          const module = await import('flatpickr');
          const flatpickr = module.default;
          if (cancelled || !inputRef.current) return;

          // Stylesheet intentionally left to the consumer — a consumer's bundler cannot
          // resolve a *subpath* of an optional peer it has not installed. See the Vue
          // EpMap note for the full reasoning.

          // Determine position
          let position: 'auto' | 'above' | 'below' | 'auto left' | 'auto right' | 'above left' | 'above right' | 'below left' | 'below right' = 'auto';
          
          if (positionY === 'auto' && positionX === 'auto') {
            position = 'auto';
          } else if (positionY === 'auto' && positionX === 'left') {
            position = 'auto left';
          } else if (positionY === 'auto' && positionX === 'right') {
            position = 'auto right';
          } else if (positionY === 'above' && positionX === 'auto') {
            position = 'above';
          } else if (positionY === 'above' && positionX === 'left') {
            position = 'above left';
          } else if (positionY === 'above' && positionX === 'right') {
            position = 'above right';
          } else if (positionY === 'below' && positionX === 'auto') {
            position = 'below';
          } else if (positionY === 'below' && positionX === 'left') {
            position = 'below left';
          } else if (positionY === 'below' && positionX === 'right') {
            position = 'below right';
          }

          flatpickrRef.current = flatpickr(inputRef.current, {
            mode,
            dateFormat,
            position,
            clickOpens: true,
            closeOnSelect: enableCloseOnSelect,
            onChange: (selectedDates, dateStr, instance) => {
              restoreDayFocus(instance);
              onChangeRef.current?.(selectedDates, dateStr);
            },
            onOpen: () => {
              onOpenRef.current?.();
            },
            // On phones flatpickr swaps in a native date input the label isn't tied to
            onReady: (_dates, _dateStr, instance) => {
              instance.mobileInput?.setAttribute('aria-label', mobileLabelRef.current);
            },
            defaultDate: valueRef.current,
          });
        } catch (error) {
          console.error('Failed to load Flatpickr:', error);
        }
      };

      initFlatpickr();

      return () => {
        cancelled = true;
        if (flatpickrRef.current) {
          flatpickrRef.current.destroy();
          flatpickrRef.current = null;
        }
      };
    }, [mode, dateFormat, positionX, positionY, enableCloseOnSelect]);

    // A new value updates the existing instance. Passing false keeps setDate
    // from firing onChange, so echoing a value back does not loop.
    useEffect(() => {
      flatpickrRef.current?.setDate(valueRef.current ?? [], false);
    }, [valueKey]);

    const {
      error = false,
      errorEnabled = false,
      errorMessage = '',
      label = '',
      labelPosition = 'inside',
      size,
      placeholder = 'Select date...',
      className: inputClassName = '',
      ...inputAttrs
    } = { ...inputProps, ...props };

    const generatedId = useId();
    const inputId = inputAttrs.id || generatedId;
    const field = resolveFieldLabel(label, labelPosition, size);
    const hasError = error || !!errorMessage;
    // Points assistive tech at the message
    const errorAttrs = {
      'aria-invalid': hasError || undefined,
      'aria-describedby': errorMessage ? `${inputId}-error` : undefined,
    };
    const inputClasses = [
      'ep-date-picker__input',
      'ep-input',
      field.size !== 'default' && `ep-input--${field.size}`,
      inputAttrs.disabled && 'ep-input--disabled',
      inputClassName,
    ].filter(Boolean).join(' ');

    return (
      <div className={`ep-date-picker ${className}`.trim()} style={style}>
        <EpInputStyler
          id={inputId}
          label={label}
          labelInside={field.labelInside}
          size={field.size}
          disabled={inputAttrs.disabled}
          errorEnabled={errorEnabled}
          error={error}
          errorMessage={errorMessage}
          iconLeft={<Calendar01 />}
        >
          {/* Uncontrolled: flatpickr writes the value */}
          <input
            ref={inputRef}
            type="text"
            {...autofillAttrs()}
            {...errorAttrs}
            {...inputAttrs}
            id={inputId}
            className={inputClasses}
            placeholder={field.labelInside ? ' ' : placeholder}
          />
        </EpInputStyler>
      </div>
    );
  }
);

EpDatePicker.displayName = 'EpDatePicker';
