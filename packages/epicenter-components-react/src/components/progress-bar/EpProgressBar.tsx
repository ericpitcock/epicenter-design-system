import type { CSSProperties } from 'react'

export interface EpProgressBarProps {
  /** Additional CSS classes */
  className?: string
  /** Hides the amount and animates a sweep instead, for work of unknown length */
  indeterminate?: boolean
  /** Accessible name. Required unless the bar is labelled by aria-labelledby */
  label?: string
  /** The value that means complete */
  max?: number
  /** The size of the bar */
  size?: 'small' | 'default' | 'large'
  /** Fill color */
  status?: 'primary' | 'success' | 'warning' | 'danger'
  /** Current progress, from 0 to `max`. Clamped */
  value?: number
}

/**
 * EpProgressBar - A determinate or indeterminate progress bar
 */
export const EpProgressBar = ({
  className = '',
  indeterminate = false,
  label,
  max = 100,
  size = 'default',
  status = 'primary',
  value = 0,
}: EpProgressBarProps) => {
  const clamped = Math.min(Math.max(value, 0), max)
  const fraction = max > 0 ? clamped / max : 0

  const classes = [
    'ep-progress-bar',
    size !== 'default' && `ep-progress-bar--${size}`,
    status !== 'primary' && `ep-progress-bar--${status}`,
    indeterminate && 'ep-progress-bar--indeterminate',
    className,
  ].filter(Boolean).join(' ')

  return (
    <div
      className={classes}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={indeterminate ? undefined : clamped}
      style={{ '--ep-progress-bar-fill-scale': fraction } as CSSProperties}
    >
      <div className="ep-progress-bar__fill" />
    </div>
  )
}

EpProgressBar.displayName = 'EpProgressBar'
