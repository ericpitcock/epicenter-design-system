import React, { forwardRef, ChangeEvent, CSSProperties } from 'react';

export interface EpDatePickerFilterProps {
  style?: CSSProperties;
  appliedFilters: Record<string, unknown>;
  className?: string;
  columnKey: string;
  filterKey: string;
  onChange?: (filters: Record<string, string>) => void;
  value?: string;
}

export const EpDatePickerFilter = forwardRef<
  HTMLInputElement,
  EpDatePickerFilterProps
>(
  (
    {
      appliedFilters,
      columnKey,
      value = '',
      onChange,
      className = '',
      style,
    },
    ref
  ) => {
    // filterKey (and appliedFilters, where unused) are for the table that
    // hosts the filter; they used to fall through a rest spread onto <input>
    // as unknown DOM attributes.
    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
      const newValue = e.target.value;
      onChange?.({ [columnKey]: newValue });
    };

    return (
      <div className={`ep-date-picker-filter ${className}`.trim()} style={style as React.CSSProperties}>
        <input
          ref={ref}
          type="date"
          value={value || (appliedFilters[columnKey] as string) || ''}
          onChange={handleChange}
        />
      </div>
    );
  }
);

EpDatePickerFilter.displayName = 'EpDatePickerFilter';
