import React from 'react'

// Static markup, built once at module load rather than on every render
const loader = (
  <svg
    className="ep-loader ep-loader--pulse"
    viewBox="0 0 50 50"
    aria-hidden="true"
  >
    <circle cx="25" cy="25" r="20" fill="none" stroke="currentColor" strokeWidth="3" opacity="0">
      <animate attributeName="r" values="5;22" dur="1.4s" repeatCount="indefinite" />
      <animate attributeName="opacity" values="1;0" dur="1.4s" repeatCount="indefinite" />
    </circle>
    <circle cx="25" cy="25" r="20" fill="none" stroke="currentColor" strokeWidth="3" opacity="0">
      <animate attributeName="r" values="5;22" dur="1.4s" begin="0.7s" repeatCount="indefinite" />
      <animate attributeName="opacity" values="1;0" dur="1.4s" begin="0.7s" repeatCount="indefinite" />
    </circle>
  </svg>
)

export const EpLoaderPulse: React.FC = () => loader

EpLoaderPulse.displayName = 'EpLoaderPulse'
