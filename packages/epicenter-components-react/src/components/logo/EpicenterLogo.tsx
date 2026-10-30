import React from 'react';

export interface EpicenterLogoProps {
  /** Additional CSS classes */
  className?: string;
  /** Explicit width; defaults to filling the container */
  width?: string | number;
}

// Everything inside the <svg> is static: built once at module load rather
// than on every render. Only the root's class and width vary.
const artwork = (
  <>
    <defs>
      <style>{`
        .logo-polygon,
        .logo-path {
          stroke: var(--logo-stroke-color, hsl(var(--gray-500)));
          stroke-width: var(--logo-stroke-width, 3);
          stroke-linejoin: round;
          stroke-miterlimit: 5;
        }
        .logo-shadow {
          fill: var(--logo-shadow-color, hsl(var(--gray-500)));
        }
        .logo-highlight {
          fill: var(--logo-hightlight-color, hsl(var(--gray-0)));
        }
        .logo-face {
          fill: var(--logo-face-color, #fff16c);
        }
      `}</style>
    </defs>
    <path
      className="logo-path logo-shadow"
      d="m78.95,214.37L1.5,195.34l46.81-26.1,94.12,26.88-63.47,18.25ZM112.03,52.88l-3.65,25.81,23.54,9.59,23.88-16.21-43.77-19.19Zm-12.77,90.43l13.23,4.38,34.69-17.48-43.82-16-4.1,29.1Z"
    />
    <polygon
      className="logo-polygon logo-highlight"
      points="48.31 169.24 77.31 1.5 28.45 61.12 1.5 195.34 48.31 169.24"
    />
    <polygon
      className="logo-polygon logo-face"
      points="112.03 52.88 108.38 78.68 150.93 96.02 147.19 130.2 103.37 114.2 99.26 143.3 146.44 158.91 142.43 196.12 48.31 169.24 77.31 1.5 159.2 40.63 155.8 72.06 112.03 52.88"
    />
  </>
);

/**
 * EpicenterLogo - The Epicenter Design System logo
 */
export const EpicenterLogo: React.FC<EpicenterLogoProps> = ({ className = '', width = '100%' }) => {
  return (
    <svg
      className={className}
      x="0px"
      y="0px"
      viewBox="0 0 160.7 215.87"
      style={{
        display: 'block',
        width,
        height: '100%',
      }}
    >
      {artwork}
    </svg>
  );
};

EpicenterLogo.displayName = 'EpicenterLogo';
