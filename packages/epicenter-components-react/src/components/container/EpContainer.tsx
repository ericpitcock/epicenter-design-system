import { ReactNode, forwardRef } from 'react';

export interface EpContainerProps {
  /** Main content of the container */
  children?: ReactNode;
  /** Additional CSS classes */
  className?: string;
  /** Footer content of the container */
  footer?: ReactNode;
  /** Header content of the container */
  header?: ReactNode;
}

/**
 * EpContainer - A container component with optional header and footer sections
 */
export const EpContainer = forwardRef<HTMLDivElement, EpContainerProps>(({
  header,
  children,
  footer,
  className = ''
}, ref) => {
  // Framed mode is a class, not a prop
  const isFramed = className.split(/\s+/).includes('ep-container--framed');

  return (
    <div ref={ref} className={`ep-container${className ? ` ${className}` : ''}`}>
      {header && (
        <div className="ep-container__header">
          {header}
        </div>
      )}
      {/* EpScrollArea's class, not the component, so toggling framed keeps the
          children mounted */}
      <div
        className={`ep-container__content${isFramed ? ' ep-scroll-area' : ''}`}
        tabIndex={isFramed ? 0 : undefined}
      >
        {children}
      </div>
      {footer && (
        <div className="ep-container__footer">
          {footer}
        </div>
      )}
    </div>
  );
});

EpContainer.displayName = 'EpContainer';
