import {
  forwardRef,
  MouseEvent,
  SyntheticEvent,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'

import { useLatest } from '../../hooks/useLatest'
import { matchesShortcut, parseHotkey } from '../../utils/command-core'

import { EpCommand, EpCommandHandle, EpCommandProps } from './EpCommand'

export interface EpCommandDialogProps extends Omit<EpCommandProps, 'autofocus' | 'closable'> {
  /** Close when the backdrop is clicked */
  backdropClose?: boolean
  /** Initial open state when uncontrolled */
  defaultOpen?: boolean
  /** Toggles the dialog from anywhere on the page; false to turn it off */
  hotkey?: string | false
  /** Called with the next open state: hotkey, Escape, backdrop, or an item ran */
  onOpenChange?: (open: boolean) => void
  /** Controls visibility */
  open?: boolean
}

export interface EpCommandDialogHandle {
  clearRecents: () => void
  focus: () => void
}

/**
 * EpCommand in a native modal <dialog>, toggled by a hotkey (⌘K / Ctrl+K by
 * default). Every EpCommand prop is forwarded.
 */
export const EpCommandDialog = forwardRef<EpCommandDialogHandle, EpCommandDialogProps>(({
  backdropClose = true,
  defaultOpen = false,
  hotkey = 'mod+k',
  label = 'Command palette',
  onClose,
  onOpenChange,
  open: openProp,
  ...commandProps
}, ref) => {
  const [innerOpen, setInnerOpen] = useState(defaultOpen)
  const open = openProp ?? innerOpen
  const openRef = useLatest(open)
  const onOpenChangeRef = useLatest(onOpenChange)

  const dialogRef = useRef<HTMLDialogElement>(null)
  const commandRef = useRef<EpCommandHandle>(null)

  const setOpen = (next: boolean) => {
    if (openProp === undefined) setInnerOpen(next)
    onOpenChangeRef.current?.(next)
  }
  const setOpenRef = useLatest(setOpen)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open && !dialog.open) {
      dialog.showModal()
      commandRef.current?.focus()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  const hotkeyKeys = useMemo(() => (hotkey ? parseHotkey(hotkey) : null), [hotkey])

  useEffect(() => {
    if (!hotkeyKeys) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || !matchesShortcut(event, hotkeyKeys)) return
      event.preventDefault()
      setOpenRef.current(!openRef.current)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [hotkeyKeys, openRef, setOpenRef])

  useImperativeHandle(ref, () => ({
    clearRecents: () => commandRef.current?.clearRecents(),
    focus: () => commandRef.current?.focus(),
  }))

  const onBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (backdropClose && event.target === dialogRef.current) setOpen(false)
  }

  // EpCommand handles Escape itself, one level at a time (view, page, query,
  // scope, close). The browser's own Escape-closes-the-dialog would skip all
  // of that, so it is cancelled.
  const onCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault()
  }

  // Every close path ends here, including the dialog being closed natively.
  const onNativeClose = () => {
    if (openRef.current) setOpen(false)
  }

  if (typeof document === 'undefined') return null

  return createPortal(
    <dialog
      ref={dialogRef}
      className="ep-command-dialog"
      aria-label={label}
      onClick={onBackdropClick}
      onCancel={onCancel}
      onClose={onNativeClose}
    >
      {open && (
        <EpCommand
          {...commandProps}
          ref={commandRef}
          label={label}
          closable
          autofocus
          onClose={() => {
            setOpen(false)
            onClose?.()
          }}
        />
      )}
    </dialog>,
    document.body,
  )
})

EpCommandDialog.displayName = 'EpCommandDialog'
