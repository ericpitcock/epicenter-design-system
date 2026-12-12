import type { ChangeEvent, CSSProperties } from 'react';

export interface EpSliderProps {
  /** Accessible name, for a slider with no visible label */
  ariaLabel?: string;
  /** Additional CSS classes */
  className?: string;
  /** If true, disables the slider */
  disabled?: boolean;
  /** Words the value, e.g. "7 colors" for 7. It is shown, and read out in place of the number */
  formatValue?: (value: number) => string;
  /** Label text displayed before the track. It is also the slider's accessible name */
  label?: string;
  /** The highest value */
  max?: number;
  /** The lowest value */
  min?: number;
  /** Called with the new value as the thumb moves */
  onChange?: (value: number) => void;
  /** If true, shows the current value after the track */
  showValue?: boolean;
  /** The size variant of the slider */
  size?: 'small' | 'default' | 'large';
  /** The distance between values */
  step?: number;
  /** The current value */
  value: number;
}

/**
 * EpSlider - Picks a number from a range
 *
 * A native range input brings dragging, arrow keys, Home, End and the slider
 * role with it. The label wraps it, so clicking the text focuses the thumb.
 */
export const EpSlider = ({
  ariaLabel,
  className = '',
  disabled = false,
  formatValue,
  label = '',
  max = 100,
  min = 0,
  onChange,
  showValue = false,
  size = 'default',
  step = 1,
  value,
}: EpSliderProps) => {
  const classes = ['ep-slider'];

  if (size !== 'default') classes.push(`ep-slider--${size}`);
  if (disabled) classes.push('ep-slider--disabled');
  if (className) classes.push(className);

  const toText = (number: number) => (formatValue ? formatValue(number) : String(number));

  // Where the value sits between min and max, 0 to 1, and room for the longer
  // of the two ends' text. Both are continuous, so they bind as properties.
  const scale = max > min ? (value - min) / (max - min) : 0;
  const longest = Math.max(toText(min).length, toText(max).length);
  const style = {
    '--ep-slider-fill-scale': String(Math.min(1, Math.max(0, scale))),
    ...(showValue && { '--ep-slider-value-min-width': `${longest}ch` }),
  } as CSSProperties;

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange?.(event.target.valueAsNumber);
  };

  return (
    <label
      className={classes.join(' ')}
      style={style}
    >
      {label && <span className="ep-slider__label">{label}</span>}
      <input
        className="ep-slider__input"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-label={ariaLabel || label || undefined}
        aria-valuetext={formatValue ? toText(value) : undefined}
        onChange={handleChange}
      />
      {showValue && (
        <span
          className="ep-slider__value"
          aria-hidden="true"
        >
          {toText(value)}
        </span>
      )}
    </label>
  );
};

EpSlider.displayName = 'EpSlider';
