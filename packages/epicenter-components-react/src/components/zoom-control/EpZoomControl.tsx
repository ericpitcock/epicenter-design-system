import { MinusSign } from '@ericpitcock/epicenter-icons-react/MinusSign.jsx'
import { PlusSign } from '@ericpitcock/epicenter-icons-react/PlusSign.jsx'
import { Fragment, useEffect, useRef } from 'react'

import { EpButton } from '../button/EpButton'
import { EpDropdown, EpDropdownContent, EpDropdownTrigger } from '../dropdown/EpDropdown'
import { EpMenu } from '../menu/EpMenu'
import { EpMenuItem } from '../menu/EpMenuItem'

export type EpZoomAction = 'in' | 'out' | 'actual' | 'fit'

// The control only shows the level and reports what was asked for: the
// consumer does the zooming, sets the limits and binds the keys.
export interface EpZoomControlProps {
  /** False at the consumer's maximum zoom; disables every zoom-in control */
  canZoomIn?: boolean
  /** False at the consumer's minimum zoom; disables every zoom-out control */
  canZoomOut?: boolean
  /** Additional CSS classes */
  className?: string
  /** Called when Zoom In is chosen from the + button or the menu */
  onZoomIn?: () => void
  /** Called when Zoom Out is chosen from the − button or the menu */
  onZoomOut?: () => void
  /** Called when Zoom to 100% is chosen from the menu */
  onZoomToActual?: () => void
  /** Called when Zoom to Fit is chosen from the menu */
  onZoomToFit?: () => void
  /** Shortcut hints shown in the menu; the consumer binds the keys themselves */
  shortcuts?: Partial<Record<EpZoomAction, string>>
  /** The current zoom, where 1 is 100% */
  zoom: number
}

const DEFAULT_SHORTCUTS: Record<EpZoomAction, string> = {
  in: '⌘ +',
  out: '⌘ −',
  actual: '⌘ 0',
  fit: '⇧ 1',
}

export const EpZoomControl = ({
  canZoomIn = true,
  canZoomOut = true,
  className = '',
  onZoomIn,
  onZoomOut,
  onZoomToActual,
  onZoomToFit,
  shortcuts = {},
  zoom,
}: EpZoomControlProps) => {
  const rootRef = useRef<HTMLDivElement>(null)

  // A pinch over the controls would zoom the page. React's wheel listener is
  // passive, so preventDefault needs one registered by hand.
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const handleWheel = (event: WheelEvent) => event.preventDefault()
    root.addEventListener('wheel', handleWheel, { passive: false })
    return () => root.removeEventListener('wheel', handleWheel)
  }, [])

  const keys = { ...DEFAULT_SHORTCUTS, ...shortcuts }

  // Stepping in or out keeps the menu open so it can be clicked again.
  const items = [
    { label: 'Zoom In', shortcut: keys.in, keepOpen: true, disabled: !canZoomIn, run: onZoomIn },
    { label: 'Zoom Out', shortcut: keys.out, keepOpen: true, disabled: !canZoomOut, run: onZoomOut },
    null,
    { label: 'Zoom to 100%', shortcut: keys.actual, keepOpen: false, disabled: false, run: onZoomToActual },
    { label: 'Zoom to Fit', shortcut: keys.fit, keepOpen: false, disabled: false, run: onZoomToFit },
  ]

  const classes = ['ep-zoom-control', className].filter(Boolean).join(' ')

  return (
    <div ref={rootRef} className={classes} role="group" aria-label="Zoom">
      <EpButton
        className="ep-button-var--ghost"
        size="small"
        ariaLabel="Zoom out"
        disabled={!canZoomOut}
        iconLeft={<MinusSign />}
        onClick={() => onZoomOut?.()}
      />
      <EpDropdown autoFocus={false}>
        <EpDropdownTrigger>
          {({ props }) => (
            <EpButton
              {...props}
              className="ep-button-var--ghost ep-zoom-control__level"
              size="small"
              title="Zoom options"
            >
              {`${Math.round(zoom * 100)}%`}
            </EpButton>
          )}
        </EpDropdownTrigger>
        <EpDropdownContent>
          {({ close }) => (
            <EpMenu className="ep-zoom-control__menu" onEscape={close} onTab={close}>
              {items.map((item, index) => (
                <Fragment key={index}>
                  {item ? (
                    <EpMenuItem
                      disabled={item.disabled}
                      onSelect={() => {
                        item.run?.()
                        if (!item.keepOpen) close()
                      }}
                    >
                      <EpButton
                        className="ep-button--menu-item"
                        disabled={item.disabled}
                        tabIndex={-1}
                        iconRight={<kbd className="ep-zoom-control__shortcut">{item.shortcut}</kbd>}
                      >
                        {item.label}
                      </EpButton>
                    </EpMenuItem>
                  ) : (
                    <EpMenuItem type="divider" />
                  )}
                </Fragment>
              ))}
            </EpMenu>
          )}
        </EpDropdownContent>
      </EpDropdown>
      <EpButton
        className="ep-button-var--ghost"
        size="small"
        ariaLabel="Zoom in"
        disabled={!canZoomIn}
        iconLeft={<PlusSign />}
        onClick={() => onZoomIn?.()}
      />
    </div>
  )
}

EpZoomControl.displayName = 'EpZoomControl'
