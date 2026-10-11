import type { CSSProperties, ElementType, MouseEvent, ReactNode } from 'react'

export interface EpCardProps {
  /** Buttons overlaid at the media's top-end corner. Shown on hover or focus with a fine pointer, always on touch */
  actions?: ReactNode
  /** Accessible name for the card's primary action. Needed when there is no title */
  ariaLabel?: string
  /** Custom component for the primary action (e.g. a router Link) */
  as?: ElementType
  /** Overlaid at the media's top-start corner, e.g. an EpBadge */
  badge?: ReactNode
  /** Anything else in the body */
  children?: ReactNode
  /** Additional CSS classes */
  className?: string
  /** URL destination; renders the primary action as an anchor */
  href?: string
  /** Image or video, filling the media box */
  media?: ReactNode
  /** Secondary line under the title, e.g. a count or a date */
  meta?: ReactNode
  /** Primary action handler */
  onClick?: (event: MouseEvent<HTMLElement>) => void
  /** Marks the card as the current choice, e.g. in a picker */
  selected?: boolean
  /** Inline style for the card */
  style?: CSSProperties
  /** Link target, with `href` */
  target?: string
  /** The card's name. Also the text of its primary action */
  title?: ReactNode
  /** Destination path, with `as` for router links */
  to?: string
}

/**
 * EpCard - A media card whose whole surface is one primary action
 *
 * The primary action's ::after covers the card, so a click anywhere that is
 * not an action button lands on it, without nesting the action buttons inside
 * a link or button.
 */
export const EpCard = ({
  actions,
  ariaLabel,
  as,
  badge,
  children,
  className = '',
  href,
  media,
  meta,
  onClick,
  selected = false,
  style,
  target,
  title,
  to,
}: EpCardProps) => {
  const Element: ElementType = as ?? (href ? 'a' : 'button')
  const hasBody = title != null || meta != null || children != null

  const link = (content?: ReactNode) => (
    <Element
      className="ep-card__link"
      type={Element === 'button' ? 'button' : undefined}
      href={href}
      to={as ? to : undefined}
      target={target}
      aria-label={ariaLabel}
      aria-current={selected ? 'true' : undefined}
      onClick={onClick}
    >
      {content}
    </Element>
  )

  const classes = ['ep-card', selected && 'ep-card--selected', className].filter(Boolean).join(' ')

  return (
    <div className={classes} style={style}>
      {media != null && <div className="ep-card__media">{media}</div>}
      {badge != null && <div className="ep-card__badge">{badge}</div>}
      {hasBody ? (
        <div className="ep-card__body">
          {link(<span className="ep-card__title">{title}</span>)}
          {meta != null && <div className="ep-card__meta">{meta}</div>}
          {children}
        </div>
      ) : (
        link()
      )}
      {actions != null && <div className="ep-card__actions">{actions}</div>}
    </div>
  )
}

EpCard.displayName = 'EpCard'
