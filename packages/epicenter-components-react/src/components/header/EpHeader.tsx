import { forwardRef, ReactNode } from 'react';

export interface EpHeaderProps {
  center?: ReactNode;
  className?: string;
  left?: ReactNode;
  right?: ReactNode;
}

export const EpHeader = forwardRef<HTMLDivElement, EpHeaderProps>(
  ({ left, center, right, className = '', ...props }, ref) => {
    return (
      // Same structure as the Vue EpHeader: _header.scss lays out
      // ep-header__content and its __left/__center/__right children, so
      // without the wrapper none of the header layout applied.
      <div ref={ref} className={`ep-header ${className}`.trim()} {...props}>
        <div className="ep-header__content">
          {left != null && left !== false && <div className="ep-header__content__left">{left}</div>}
          {center != null && center !== false && <div className="ep-header__content__center">{center}</div>}
          {right != null && right !== false && <div className="ep-header__content__right">{right}</div>}
        </div>
      </div>
    );
  }
);

EpHeader.displayName = 'EpHeader';
