import { CSSProperties, ReactNode } from 'react';

export interface EpBadgeProps {
  /** Badge content */
  children?: ReactNode;
  /** Additional CSS classes */
  className?: string;
  /** Icon displayed on the left side of the badge label */
  iconLeft?: ReactNode;
  /** Icon displayed on the right side of the badge label */
  iconRight?: ReactNode;
  /** The label to display in the badge */
  label?: string;
  /** The size of the badge. `default` matches a small button’s height, `large` a default button’s. */
  size?: 'default' | 'large';
  /** Inline style for the badge */
  style?: CSSProperties;
}

/**
 * EpBadge - A badge component for displaying labels or status
 */
export const EpBadge = ({
  label = '',
  size = 'default',
  iconLeft,
  iconRight,
  children,
  className = '',
  style,
}: EpBadgeProps) => {
  const content = children != null && children !== false && children !== '' ? children : label;

  const computedClasses = [
    'ep-badge',
    size !== 'default' && `ep-badge--${size}`,
    className,
  ].filter(Boolean).join(' ');

  return (
    <div className={computedClasses} style={style}>
      {iconLeft != null && iconLeft !== false && (
        <span className="ep-badge__icon ep-badge__icon--left">
          {iconLeft}
        </span>
      )}
      {content !== '' && (
        <span className="ep-badge__label">{content}</span>
      )}
      {iconRight != null && iconRight !== false && (
        <span className="ep-badge__icon ep-badge__icon--right">
          {iconRight}
        </span>
      )}
    </div>
  );
};

EpBadge.displayName = 'EpBadge';
