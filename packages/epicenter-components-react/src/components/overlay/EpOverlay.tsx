import React, { DialogHTMLAttributes, ReactNode, useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'

export interface EpOverlayProps extends Omit<DialogHTMLAttributes<HTMLDialogElement>, 'children' | 'onClose' | 'open' | 'role'> {
  /**
   * If true, clicking the backdrop will close the overlay.
   * @default true
   */
  backdropClose?: boolean
  /**
   * Content to display inside the overlay dialog
   */
  children?: ReactNode
  /**
   * Action row, end-aligned. Using it (or `header`) renders the dialog as a
   * panel with its own surface, border and padding.
   */
  footer?: ReactNode
  /**
   * Title row, e.g. an <h2>.
   */
  header?: ReactNode
  /**
   * Called whenever the dialog closes: Escape, a backdrop click, or a
   * `method="dialog"` form. Set `visible` to false here.
   */
  onClose?: () => void
  /**
   * The type of overlay to display.
   * @default 'modal'
   */
  type?: 'modal' | 'toast'
  /**
   * Controls the visibility of the overlay
   */
  visible?: boolean
}

export const EpOverlay: React.FC<EpOverlayProps> = ({
  type = 'modal',
  visible = false,
  onClose,
  backdropClose = true,
  header,
  footer,
  children,
  ...rest
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null)
  // A header names the dialog for assistive tech, so a titled dialog is
  // announced by its title without the consumer wiring aria-labelledby.
  const headerId = `ep-dialog-header-${useId()}`

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (visible) {
      if (dialog.open) return
      if (type === 'modal') {
        dialog.showModal()
      } else {
        dialog.show()
      }
    } else if (dialog.open) {
      dialog.close()
    }
  }, [visible, type])

  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    // Only close if clicking directly on the dialog (backdrop)
    if (e.target === dialogRef.current && backdropClose) {
      dialogRef.current?.close()
    }
  }

  // Every way a dialog can close funnels through the native `close` event.
  // Without it, Escape closed the dialog while `visible` stayed true, so the
  // parent could never open it again.
  const handleClose = () => {
    onClose?.()
  }

  if (!visible) return null

  const isPanel = header != null || footer != null

  return createPortal(
    <dialog
      ref={dialogRef}
      className={`ep-dialog${isPanel ? ' ep-dialog--panel' : ''}`}
      role="dialog"
      aria-modal={type === 'modal' ? 'true' : undefined}
      aria-labelledby={header != null ? headerId : undefined}
      {...rest}
      onClick={handleBackdropClick}
      onClose={handleClose}
    >
      {header != null && <header id={headerId} className="ep-dialog__header">{header}</header>}
      {children}
      {footer != null && <footer className="ep-dialog__footer">{footer}</footer>}
    </dialog>,
    document.body
  )
}
