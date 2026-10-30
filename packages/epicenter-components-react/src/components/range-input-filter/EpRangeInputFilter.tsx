import React, { forwardRef, useState, ChangeEvent, CSSProperties } from 'react';

export interface EpRangeInputFilterProps {
  style?: CSSProperties;
  appliedFilters: Record<string, unknown>;
  className?: string;
  columnKey: string;
  filterKey: string;
  max: number;
  min: number;
  onChange?: (filters: Record<string, number>) => void;
  value?: number;
}

export const EpRangeInputFilter = forwardRef<
  HTMLInputElement,
  EpRangeInputFilterProps
>(
  (
    {
      columnKey,
      min,
      max,
      value,
      onChange,
      className = '',
      style,
    },
    ref
  ) => {
    // filterKey (and appliedFilters, where unused) are for the table that
    // hosts the filter; they used to fall through a rest spread onto <input>
    // as unknown DOM attributes.
    const [selectedRange, setSelectedRange] = useState(value ?? 0);

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
      const newValue = Number(e.target.value);
      setSelectedRange(newValue);
      onChange?.({ [columnKey]: newValue });
    };

    return (
      <div className={`ep-range-input-filter ${className}`.trim()} style={style as React.CSSProperties}>
        <input
          ref={ref}
          type="range"
          min={min}
          max={max}
          value={selectedRange}
          onChange={handleChange}
        />
        <span>{selectedRange}</span>
      </div>
    );
  }
);

EpRangeInputFilter.displayName = 'EpRangeInputFilter';
