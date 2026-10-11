import type { FC } from 'react';

type ToggleSize = 'small' | 'default' | 'large';

export interface EpToggleProps {
  /** Additional CSS classes */
  className?: string;
  /** If true, disables the toggle interaction */
  disabled?: boolean;
  /** If true, shows the toggle in the active/on state */
  isActive?: boolean;
  /** Label text displayed next to the toggle. It is also the switch's accessible name */
  label?: string;
  /** Callback when toggle is clicked */
  onToggle?: () => void;
  /** The size variant of the toggle */
  size?: ToggleSize;
}

/**
 * EpToggle - A toggle switch component for binary on/off states
 *
 * A native <button> brings focus, Enter and Space with it; role="switch" plus
 * aria-checked is what tells assistive tech it is an on/off control rather
 * than a command.
 */
export const EpToggle: FC<EpToggleProps> = ({
  isActive = false,
  disabled = false,
  label = '',
  onToggle,
  size = 'default',
  className = '',
}) => {
  const classes = ['ep-toggle'];

  if (size !== 'default') classes.push(`ep-toggle--${size}`);
  if (isActive) classes.push('ep-toggle--active');
  if (disabled) classes.push('ep-toggle--disabled');
  if (className) classes.push(className);

  const handleClick = () => {
    if (disabled) return;
    if (onToggle) onToggle();
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isActive}
      disabled={disabled}
      className={classes.join(' ')}
      onClick={handleClick}
    >
      <span className="ep-toggle__track">
        <span className="ep-toggle__thumb" />
      </span>
      {label && <span className="ep-toggle__label">{label}</span>}
    </button>
  );
};

EpToggle.displayName = 'EpToggle';
