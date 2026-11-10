import { HTMLAttributes, ReactNode } from 'react'

import { describeKeys, formatKey } from '../../utils/command-core'

export interface EpKbdProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** A single key's text, used when `keys` is not given */
  children?: ReactNode
  /**
   * Keys to show, e.g. `['mod', 'k']`. `mod` is ⌘ on Apple platforms and
   * Ctrl elsewhere.
   */
  keys?: string[]
}

export const EpKbd = ({ keys, children, className, ...rest }: EpKbdProps) => {
  const classes = className ? `ep-kbd ${className}` : 'ep-kbd'

  return (
    <kbd
      className={classes}
      aria-label={keys?.length ? describeKeys(keys) : undefined}
      {...rest}
    >
      {keys?.length
        ? keys.map((key, index) => (
          <kbd key={index} className="ep-kbd__key">{formatKey(key)}</kbd>
        ))
        : <kbd className="ep-kbd__key">{children}</kbd>}
    </kbd>
  )
}
