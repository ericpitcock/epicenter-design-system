import { type HTMLAttributes, type ReactNode, forwardRef } from 'react';

export interface EpScrollAreaProps extends HTMLAttributes<HTMLDivElement> {
  /** Scrollable content */
  children?: ReactNode;
  /** Additional CSS classes */
  className?: string;
  /** Removes the scroll space after the last item */
  flush?: boolean;
  /**
   * Makes the area a tab stop so keyboard users can scroll it. Turn off when
   * the content has its own focusable items, such as a menu.
   */
  focusable?: boolean;
  /** Hides the scrollbar while keeping the area scrollable */
  hideScrollbar?: boolean;
  /** Names the region for assistive tech. Adds role="region" when set. */
  label?: string;
}

/**
 * EpScrollArea - A scrolling region with room after the last item, scroll
 * padding for sticky headers, keyboard access, and no scroll chaining
 */
export const EpScrollArea = forwardRef<HTMLDivElement, EpScrollAreaProps>(({
  children,
  className = '',
  flush = false,
  focusable = true,
  hideScrollbar = false,
  label,
  ...rest
}, ref) => {
  const classes = [
    'ep-scroll-area',
    flush && 'ep-scroll-area--flush',
    hideScrollbar && 'ep-scroll-area--no-scrollbar',
    className,
  ].filter(Boolean).join(' ');

  return (
    <div
      ref={ref}
      className={classes}
      role={label ? 'region' : undefined}
      aria-label={label}
      tabIndex={focusable ? 0 : undefined}
      {...rest}
    >
      <div className="ep-scroll-area__content">
        {children}
      </div>
    </div>
  );
});

EpScrollArea.displayName = 'EpScrollArea';
