import { UserCircle02 } from '@ericpitcock/epicenter-icons-react/UserCircle02.jsx'
import React from 'react'

import { EpHeader } from '../header/EpHeader'

// Styles come from epicenter-styles (_browser-frame.scss), shared with Vue.
// This component used to inline its own unscoped copy, which restyled any
// .search or .image-container on the host page.
const windowButtons = (
  <div className="window-buttons">
    <div className="window-button window-button--close" />
    <div className="window-button window-button--minimize" />
    <div className="window-button window-button--maximize" />
  </div>
)

export interface EpBrowserFrameProps {
  /**
   * The alt text for the image.
   */
  imageAlt?: string
  /**
   * The source of the image to display in the browser frame.
   */
  imageSrc?: string
  /**
   * The URL to display in the browser frame.
   * @default 'http://website.com'
   */
  url?: string
  /**
   * The width of the browser frame.
   * @default '100%'
   */
  width?: string
}

export const EpBrowserFrame: React.FC<EpBrowserFrameProps> = ({
  width = '100%',
  url = 'http://website.com',
  imageSrc = '',
  imageAlt = ''
}) => {
  return (
    <div
      className="browser-frame"
      style={{ width }}
    >
      <EpHeader
        left={windowButtons}
        center={<div className="search">{url}</div>}
        right={<UserCircle02 />}
      />
      <div className="image-container">
        <img
          src={imageSrc}
          alt={imageAlt}
        />
      </div>
    </div>
  )
}
