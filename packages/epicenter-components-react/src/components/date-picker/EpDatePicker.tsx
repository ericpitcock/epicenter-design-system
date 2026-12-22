import {
  forwardRef,
  useEffect,
  useRef,
  useImperativeHandle,
  InputHTMLAttributes,
} from 'react';

import { useLatest } from '../../hooks/useLatest';
import { autofillAttrs } from '../../utils/autofill';

type FlatpickrInstance = {
  destroy: () => void;
  setDate: (date: Date | string | Date[] | string[], triggerChange?: boolean) => void;
  clear: () => void;
  open: () => void;
  close: () => void;
};

export interface EpDatePickerProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  className?: string;
  dateFormat?: string;
  enableCloseOnSelect?: boolean;
  inputProps?: InputHTMLAttributes<HTMLInputElement>;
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
            onChange: (selectedDates, dateStr) => {
              onChangeRef.current?.(selectedDates, dateStr);
              if (enableCloseOnSelect && flatpickrRef.current) {
                flatpickrRef.current.close();
              }
            },
            onOpen: () => {
              onOpenRef.current?.();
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

    const mergedInputProps = {
      placeholder: 'Select date...',
      ...inputProps,
      ...props,
    };

    return (
      <div className={`ep-date-picker ${className}`.trim()} style={style}>
        <input
          ref={inputRef}
          type="text"
          className="ep-date-picker__input"
          {...autofillAttrs()}
          {...mergedInputProps}
        />
      </div>
    );
  }
);

EpDatePicker.displayName = 'EpDatePicker';
