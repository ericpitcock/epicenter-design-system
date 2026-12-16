import { type HTMLAttributes, useEffect, useRef } from 'react'

import { useLatest } from '../../hooks/useLatest'
import { useOverflow } from '../../hooks/useOverflow'
import { getTail } from '../../utils/truncate'
import { EpTooltip, type TooltipPosition } from '../tooltip/EpTooltip'

export interface EpTruncateProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /**
   * Fade the text out where it is cut instead of showing an ellipsis.
   * @default false
   */
  fade?: boolean
  /**
   * Make the text a tab stop while it is truncated, so the tooltip opens from
   * the keyboard. Turn it off in dense tables, and inside a link or button; the
   * tooltip is then hover only.
   * @default true
   */
  focusable?: boolean
  /** Called when the text starts or stops being truncated. */
  onOverflowChange?: (truncated: boolean) => void
  /**
   * Where the text is cut. `middle` keeps the last characters visible.
   * @default 'end'
   */
  position?: 'end' | 'middle'
  /**
   * How many characters `middle` keeps at the end.
   * @default 8
   */
  tailLength?: number
  /** The full string. Shown in the tooltip when it does not fit. */
  text: string
  /**
   * Delay in milliseconds before the tooltip shows.
   * @default 150
   */
  tooltipDelay?: number
  /**
   * Position of the tooltip relative to the text.
   * @default 'top left'
   */
  tooltipPosition?: TooltipPosition
}

/**
 * EpTruncate - one line of text that shows a tooltip only when it is cut off
 *
 * Renders a `div`, so it cannot go inside a `<p>`.
 */
export const EpTruncate = ({
  className,
  fade = false,
  focusable = true,
  onOverflowChange,
  position = 'end',
  tailLength = 8,
  text,
  tooltipDelay = 150,
  tooltipPosition = 'top left',
  ...rest
}: EpTruncateProps) => {
  const textRef = useRef<HTMLSpanElement>(null)

  // Measured on the outer element. The label inside it shrinks to make room for
  // the tail, so measured on its own it would stay truncated once it had been.
  const truncated = useOverflow(textRef)

  const tail = position === 'middle' && truncated
    ? getTail(text, tailLength)
    : undefined

  const onOverflowChangeRef = useLatest(onOverflowChange)
  const reported = useRef(false)

  useEffect(() => {
    if (truncated === reported.current) return
    reported.current = truncated
    onOverflowChangeRef.current?.(truncated)
  }, [truncated, onOverflowChangeRef])

  const classes = [
    'ep-truncate',
    fade && 'ep-truncate--fade',
    truncated && 'ep-truncate--truncated',
    className,
  ].filter(Boolean).join(' ')

  return (
    <EpTooltip
      {...rest}
      className={classes}
      delay={tooltipDelay}
      disabled={!truncated}
      openOnFocus
      position={tooltipPosition}
      // Hidden from assistive technology: it only repeats the text, which is
      // always complete in the DOM.
      tooltip={truncated ? <span aria-hidden="true">{text}</span> : undefined}
    >
      <span
        ref={textRef}
        className="ep-truncate__text"
        data-tail={tail}
        tabIndex={truncated && focusable ? 0 : undefined}
      >
        <span className="ep-truncate__label">{text}</span>
      </span>
    </EpTooltip>
  )
}
