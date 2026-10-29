import React, { ReactNode } from 'react'

export interface EpTabContentProps {
  /**
   * The index of the currently active tab.
   * @default 0
   */
  activeTabIndex?: number
  /**
   * Array of content for each tab panel
   */
  children?: ReactNode[]
  /**
   * An array of tab items (used to determine tab count).
   */
  items: unknown[]
}

export const EpTabContent: React.FC<EpTabContentProps> = ({
  activeTabIndex = 0,
  items,
  children
}) => {
  // Not Children.toArray: it drops null and false, so a panel rendered
  // conditionally would shift every later panel onto the wrong tab.
  // Children.forEach still flattens arrays but visits empty slots.
  const childArray: React.ReactNode[] = []
  React.Children.forEach(children, (child) => {
    childArray.push(child)
  })

  return (
    <div className="ep-tab-content">
      {items.map((_, index) => (
        <div
          key={index}
          id={`tabpanel-${index}`}
          className={[
            'ep-tab-content__tab-item',
            index === activeTabIndex && 'ep-tab-content__tab-item--active'
          ].filter(Boolean).join(' ')}
          role="tabpanel"
          aria-labelledby={`tab-${index}`}
          aria-hidden={index !== activeTabIndex}
        >
          {childArray[index]}
        </div>
      ))}
    </div>
  )
}
