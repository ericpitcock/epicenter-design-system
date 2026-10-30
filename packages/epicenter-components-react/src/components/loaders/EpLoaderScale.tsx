import React from 'react'

// Static markup, built once at module load rather than on every render
const loader = (
  <svg
    className="ep-loader ep-loader--scale"
    viewBox="0 0 60 20"
    aria-hidden="true"
  >
    <circle cx="10" cy="10" r="5" fill="currentColor">
      <animate attributeName="r" values="3;6;3" dur="0.8s" repeatCount="indefinite" begin="0s" />
    </circle>
    <circle cx="30" cy="10" r="5" fill="currentColor">
      <animate attributeName="r" values="3;6;3" dur="0.8s" repeatCount="indefinite" begin="0.2s" />
    </circle>
    <circle cx="50" cy="10" r="5" fill="currentColor">
      <animate attributeName="r" values="3;6;3" dur="0.8s" repeatCount="indefinite" begin="0.4s" />
    </circle>
  </svg>
)

export const EpLoaderScale: React.FC = () => loader

EpLoaderScale.displayName = 'EpLoaderScale'
