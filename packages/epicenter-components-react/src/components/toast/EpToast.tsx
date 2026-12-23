import { Cancel01 } from '@ericpitcock/epicenter-icons-react/Cancel01.jsx'
import { type CSSProperties, type FocusEvent, type ReactNode, useCallback, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

import { EpButton } from '../button/EpButton'

export type EpToastPlacement =
  | 'top-start'
  | 'top-center'
  | 'top-end'
  | 'bottom-start'
  | 'bottom-center'
  | 'bottom-end'

export interface EpToastProps {
  /** Buttons, end-aligned */
  actions?: ReactNode
  /** Accessible name for the toast region */
  ariaLabel?: string
  /** Toast content */
  children?: ReactNode
  /** Additional CSS classes */
  className?: string
  /** Shows a dismiss button in the header */
  dismissible?: boolean
  /** Accessible name for the dismiss button */
  dismissLabel?: string
  /** Milliseconds before the toast closes itself. 0 keeps it open. Paused while hovered or focused */
  duration?: number
  /** Title row */
  header?: ReactNode
  /** Called when the toast closes itself or is dismissed. Set `visible` to false here */
  onClose?: () => void
  /** Which corner or edge of the viewport the toast sits in */
  placement?: EpToastPlacement
  /** Inline style for the toast */
  style?: CSSProperties
  /** Whether the toast is showing */
  visible?: boolean
}

/**
 * EpToast - A transient message pinned to a corner of the viewport
 *
 * The element stays mounted while hidden so its live region exists before
 * anything is announced into it.
 */
export const EpToast = ({
  actions,
  ariaLabel,
  children,
  className = '',
  dismissLabel = 'Dismiss',
  dismissible = true,
  duration = 0,
  header,
  onClose,
  placement = 'bottom-end',
  style,
  visible = false,
}: EpToastProps) => {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const remaining = useRef(0)
  const startedAt = useRef(0)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose
  const hovered = useRef(false)
  const focused = useRef(false)

  const clearTimer = useCallback(() => {
    clearTimeout(timer.current)
    timer.current = undefined
  }, [])

  const dismiss = useCallback(() => {
    clearTimer()
    onCloseRef.current?.()
  }, [clearTimer])

  const startTimer = useCallback((ms: number) => {
    clearTimer()
    if (!visible || duration <= 0) return

    remaining.current = ms
    startedAt.current = Date.now()
    timer.current = setTimeout(dismiss, ms)
  }, [clearTimer, dismiss, duration, visible])

  useEffect(() => {
    if (visible) {
      startTimer(duration)
    } else {
      clearTimer()
      hovered.current = false
      focused.current = false
    }
    return clearTimer
  }, [visible, duration, startTimer, clearTimer])

  // A toast that vanishes while someone is reading it, or while focus is on
  // its button, fails them. Hover and focus hold the clock; leaving resumes it
  // with what was left, floored so it never disappears the instant you leave.
  const pause = () => {
    if (timer.current === undefined) return

    clearTimer()
    remaining.current -= Date.now() - startedAt.current
  }

  const resume = () => {
    if (timer.current !== undefined || !visible || duration <= 0) return

    startTimer(Math.max(remaining.current, 1000))
  }

  // Hover and focus are tracked apart so that the pointer leaving does not
  // restart the clock while focus is still inside, and the reverse.
  const onPointerEnter = () => {
    hovered.current = true
    pause()
  }

  const onPointerLeave = () => {
    hovered.current = false
    if (!focused.current) resume()
  }

  const onFocus = () => {
    focused.current = true
    pause()
  }

  const onBlur = (event: FocusEvent<HTMLElement>) => {
    // Focus moving between the toast's own buttons is still inside it
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return

    focused.current = false
    if (!hovered.current) resume()
  }

  const classes = [
    'ep-toast',
    `ep-toast--${placement}`,
    visible && 'ep-toast--open',
    className,
  ].filter(Boolean).join(' ')

  return createPortal(
    <section
      className={classes}
      style={style}
      role="status"
      aria-live="polite"
      aria-label={ariaLabel}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onFocus={onFocus}
      onBlur={onBlur}
    >
      {(header != null || dismissible) && (
        <header className="ep-toast__header">
          <div className="ep-toast__title">{header}</div>
          {dismissible && (
            <EpButton
              className="ep-button-var--ghost"
              size="small"
              ariaLabel={dismissLabel}
              title={dismissLabel}
              onClick={dismiss}
              iconLeft={<Cancel01 />}
            />
          )}
        </header>
      )}
      {children != null && <div className="ep-toast__body">{children}</div>}
      {actions != null && <footer className="ep-toast__actions">{actions}</footer>}
    </section>,
    document.body
  )
}

EpToast.displayName = 'EpToast'
