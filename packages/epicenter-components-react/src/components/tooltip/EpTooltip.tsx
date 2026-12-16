import React, { HTMLAttributes, ReactNode, useCallback, useEffect, useRef } from 'react'

import { useLatest } from '../../hooks/useLatest'

export type TooltipPosition =
  | 'top left'
  | 'top center'
  | 'top right'
  | 'right top'
  | 'right center'
  | 'right bottom'
  | 'bottom left'
  | 'bottom center'
  | 'bottom right'
  | 'left top'
  | 'left center'
  | 'left bottom'

export interface EpTooltipProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Trigger element that shows the tooltip on hover
   */
  children?: ReactNode
  /**
   * Delay in milliseconds before showing the tooltip on hover.
   * @default 0
   */
  delay?: number
  /**
   * Whether the tooltip is disabled.
   * @default false
   */
  disabled?: boolean
  /**
   * Whether to dismiss the tooltip when clicked.
   * @default false
   */
  dismissOnClick?: boolean
  /**
   * Also open on keyboard focus, close on Escape, and stay open while the
   * pointer moves onto the tooltip.
   * @default false
   */
  openOnFocus?: boolean
  /**
   * Position of the tooltip relative to the trigger element.
   * @default 'top center'
   */
  position?: TooltipPosition
  /**
   * Tooltip content to display on hover
   */
  tooltip?: ReactNode
}

// Long enough for the pointer to cross the gap onto the bubble.
const HIDE_GRACE = 100

export const EpTooltip: React.FC<EpTooltipProps> = ({
  delay = 0,
  position = 'top center',
  dismissOnClick = false,
  disabled = false,
  openOnFocus = false,
  tooltip,
  children,
  className,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  onClick,
  ...rest
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const bubbleRef = useRef<HTMLDivElement>(null)
  const showTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const hideTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const disabledRef = useLatest(disabled)

  const clearTimers = useCallback(() => {
    clearTimeout(showTimer.current)
    clearTimeout(hideTimer.current)
  }, [])

  const hideTooltip = useCallback(() => {
    clearTimers()
    document.removeEventListener('keydown', onEscape.current)
    const bubble = bubbleRef.current
    if (bubble?.matches(':popover-open')) bubble.hidePopover()
  }, [clearTimers])

  // One stable listener, so the one removed is always the one added
  const onEscape = useRef((event: KeyboardEvent) => {
    if (event.key === 'Escape') hideTooltip()
  })

  const showTooltip = () => {
    clearTimers()
    if (disabled) return
    showTimer.current = setTimeout(() => {
      const bubble = bubbleRef.current
      if (!bubble || disabledRef.current || bubble.matches(':popover-open')) {
        return
      }
      bubble.showPopover()
      if (openOnFocus) document.addEventListener('keydown', onEscape.current)
    }, delay)
  }

  // The tooltip may stop applying while it is open, e.g. when truncated text
  // gains enough room to fit.
  useEffect(() => {
    if (disabled) hideTooltip()
  }, [disabled, hideTooltip])

  useEffect(() => {
    const listener = onEscape.current
    return () => {
      clearTimers()
      document.removeEventListener('keydown', listener)
    }
  }, [clearTimers])

  const handleMouseEnter = (event: React.MouseEvent<HTMLDivElement>) => {
    onMouseEnter?.(event)
    showTooltip()
  }

  const handleMouseLeave = (event: React.MouseEvent<HTMLDivElement>) => {
    onMouseLeave?.(event)
    if (!openOnFocus) {
      hideTooltip()
      return
    }
    // Keyboard focus keeps the tooltip open on its own.
    if (wrapperRef.current?.querySelector(':focus-visible')) return
    clearTimers()
    hideTimer.current = setTimeout(hideTooltip, HIDE_GRACE)
  }

  const handleFocus = (event: React.FocusEvent<HTMLDivElement>) => {
    onFocus?.(event)
    if (openOnFocus && event.target.matches(':focus-visible')) showTooltip()
  }

  const handleBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    onBlur?.(event)
    if (!openOnFocus || wrapperRef.current?.matches(':hover')) return
    hideTooltip()
  }

  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    onClick?.(event)
    if (dismissOnClick) hideTooltip()
  }

  const positionClass = `ep-tooltip--${position.replace(' ', '-')}`

  return (
    <div
      {...rest}
      ref={wrapperRef}
      className={['ep-tooltip-wrapper', className].filter(Boolean).join(' ')}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onClick={handleClick}
    >
      <div
        ref={bubbleRef}
        className={`ep-tooltip ${positionClass}`}
        // `manual`, not `auto`: showing an auto popover closes every other one,
        // so a tooltip would shut an open dropdown. @types/react 18 has no
        // `popover` attribute yet, hence the cast.
        {...({ popover: 'manual' } as React.HTMLAttributes<HTMLDivElement>)}
      >
        {tooltip}
      </div>
      {children}
    </div>
  )
}
