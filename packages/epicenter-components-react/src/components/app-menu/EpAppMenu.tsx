import { More03 } from '@ericpitcock/epicenter-icons-react/More03.jsx'
import type { CSSProperties, ElementType, KeyboardEvent, ReactNode } from 'react'

import { EpButton } from '../button/EpButton'
import {
  EpDropdown,
  EpDropdownContent,
  EpDropdownTrigger,
  type EpDropdownTriggerRenderProps,
} from '../dropdown/EpDropdown'

/** An app in EpAppMenu */
export interface AppMenuItem {
  /** The app's color, as any CSS color. Its icon takes it, and its tile is tinted with it while it's the current app. Defaults to the primary color. */
  accent?: string
  /** Shows the app dimmed and not linked, e.g. one that isn't live yet. Screen readers hear `disabledLabel` after its name. */
  disabled?: boolean
  /** A plain link to the app, e.g. on another domain */
  href?: string
  /** The app's icon */
  icon?: ReactNode
  /** Identifies the app, matched against `current` */
  key: string
  /** The app's name */
  label: string
  /** A router location for the app, handed to `linkAs` as its `to` */
  to?: string
}

export interface EpAppMenuProps {
  /** Opens the panel toward the left, for a trigger at the end of a header. */
  alignRight?: boolean
  /** How many tiles across the grid is. The panel is that many tiles wide however many apps there are. Ignored by the list layout. */
  columns?: number
  /** The key of the app you're in. Its tile is filled with its accent and marked as the current page. */
  current?: string
  /** Read by screen readers after a disabled app's name. */
  disabledLabel?: string
  /** The apps, in order. */
  items: AppMenuItem[]
  /** Names the trigger and the panel for assistive tech. */
  label?: string
  /** A grid of square tiles, or a column of rows. */
  layout?: 'grid' | 'list'
  /** The link component for apps with a `to`, e.g. a router's Link. It's given `to`; without it, a tile is an `<a>` with `href`. */
  linkAs?: ElementType
  /** Called when an app is chosen, before the panel closes. */
  onNavigate?: (item: AppMenuItem) => void
  /** Replaces the default trigger. Spread `props` onto the element that opens the menu. */
  trigger?: (trigger: EpDropdownTriggerRenderProps) => ReactNode
}

export function EpAppMenu({
  alignRight = false,
  columns = 2,
  current,
  disabledLabel = 'Coming soon',
  items,
  label = 'Apps',
  layout = 'grid',
  linkAs,
  onNavigate,
  trigger,
}: EpAppMenuProps) {
  const isCurrent = (item: AppMenuItem): boolean => item.key === current

  // An app that isn't live has nowhere to go — unless you're already in it.
  const isLinked = (item: AppMenuItem): boolean => !item.disabled || isCurrent(item)

  // Fixed tracks, so the panel's width comes from the column count alone.
  const gridStyle: CSSProperties | undefined = layout === 'grid'
    ? { gridTemplateColumns: `repeat(${columns}, var(--ep-app-menu-tile-size))` }
    : undefined

  const renderTile = (item: AppMenuItem, close: () => void) => {
    const linked = isLinked(item)
    const className = [
      'ep-app-menu__tile',
      isCurrent(item) && 'ep-app-menu__tile--current',
      !linked && 'ep-app-menu__tile--disabled',
    ].filter(Boolean).join(' ')

    const style = item.accent
      ? ({ '--ep-app-menu-icon-text-color': item.accent } as CSSProperties)
      : undefined

    const content = (
      <>
        <span className="ep-app-menu__icon" aria-hidden="true">{item.icon}</span>
        <span className="ep-app-menu__label">{item.label}</span>
        {!linked && <span className="ep-app-menu__disabled-text">, {disabledLabel.toLowerCase()}</span>}
      </>
    )

    if (!linked) {
      return (
        <span className={className} title={disabledLabel} style={style}>
          {content}
        </span>
      )
    }

    const Link: ElementType = item.to !== undefined && linkAs ? linkAs : 'a'
    const destination = Link === 'a' ? { href: item.href ?? item.to } : { to: item.to }

    return (
      <Link
        className={className}
        style={style}
        aria-current={isCurrent(item) ? 'page' : undefined}
        onClick={() => {
          onNavigate?.(item)
          close()
        }}
        {...destination}
      >
        {content}
      </Link>
    )
  }

  return (
    <EpDropdown autoFocus={false}>
      <EpDropdownTrigger>
        {renderProps => trigger
          ? trigger(renderProps)
          : (
            <EpButton
              {...renderProps.props}
              className="ep-button-var--ghost ep-app-menu__trigger"
              ariaLabel={label}
              iconLeft={<More03 />}
            />
          )}
      </EpDropdownTrigger>
      <EpDropdownContent alignRight={alignRight}>
        {({ close }) => (
          <nav
            className={`ep-app-menu${layout === 'list' ? ' ep-app-menu--list' : ''}`}
            aria-label={label}
            onKeyDown={(event: KeyboardEvent) => {
              if (event.key === 'Escape') close()
            }}
          >
            <ul className="ep-app-menu__grid" style={gridStyle}>
              {items.map(item => (
                <li key={item.key}>{renderTile(item, close)}</li>
              ))}
            </ul>
          </nav>
        )}
      </EpDropdownContent>
    </EpDropdown>
  )
}
