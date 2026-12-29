import React, { useEffect, useRef } from 'react';

import { onReducedMotionChange, syncSvgMotion } from '../../utils/reduced-motion';

interface LoadingMessage {
  icon?: string;
  message?: string;
}

export type EpLoadingSurface =
  | 'aurora'
  | 'sheen'
  | 'horizon'
  | 'halo'
  | 'grain'
  | 'dither'
  | 'ripple'
  | 'scan'
  | 'moire'
  | 'mosaic';

export interface EpLoadingStateProps {
  /** Additional CSS classes */
  className?: string;
  /** Loader shown above the message, such as an EpLoaderDots. Defaults to a spinning ring, or to nothing when `surface` is set */
  loader?: React.ReactNode;
  /** Message object containing icon and message text to display while loading */
  message?: LoadingMessage;
  /** Animated full-bleed background shown instead of the default loader */
  surface?: EpLoadingSurface;
}

// Static markup, built once at module load rather than on every render
const spinner = (
  <svg
    width="38"
    height="38"
    viewBox="0 0 38 38"
    xmlns="http://www.w3.org/2000/svg"
    stroke="currentcolor"
  >
    <g fill="none" fillRule="evenodd">
      <g transform="translate(1 1)" strokeWidth="2">
        <circle strokeOpacity=".5" cx="18" cy="18" r="18" />
        <path d="M36 18c0-9.94-8.06-18-18-18">
          <animateTransform
            attributeName="transform"
            type="rotate"
            from="0 18 18"
            to="360 18 18"
            dur="1s"
            repeatCount="indefinite"
          />
        </path>
      </g>
    </g>
  </svg>
);

// A shared default, not a fresh object per render
const NO_MESSAGE: LoadingMessage = { icon: '', message: '' };

/**
 * EpLoadingState - A loading indicator component with optional message
 */
export const EpLoadingState: React.FC<EpLoadingStateProps> = ({
  message = NO_MESSAGE,
  surface,
  loader = surface ? undefined : spinner,
  className = '',
}) => {
  const iconContainer = useRef<HTMLDivElement>(null);

  // Runs on every render because the loader may be a different one
  useEffect(() => {
    const syncMotion = () => syncSvgMotion(iconContainer.current);
    syncMotion();
    return onReducedMotionChange(syncMotion);
  });

  return (
    <div className={`ep-loading${className ? ` ${className}` : ''}`}>
      {surface && (
        <div
          className={`ep-loading-surface ep-loading-surface--${surface}`}
          aria-hidden="true"
        />
      )}
      {(!surface || loader) && (
        <div ref={iconContainer} className="ep-loading__icon-container">
          {loader}
        </div>
      )}
      <div className="ep-loading__message-container">
        <p>{message.message}</p>
      </div>
    </div>
  );
};

EpLoadingState.displayName = 'EpLoadingState';
