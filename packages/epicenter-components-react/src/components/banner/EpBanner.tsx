import React, { CSSProperties, ReactNode } from 'react'

export interface EpBannerProps {
  /**
   * Additional CSS classes
   */
  className?: string
  /**
   * Dismiss button or action
   */
  dismiss?: ReactNode
  /**
   * Icon displayed at the start of the banner
   */
  icon?: ReactNode
  /**
   * Main message content of the banner
   */
  message?: ReactNode
  /**
   * Handler called when the banner is dismissed
   */
  onDismissed?: () => void
  /**
   * Inline style for the banner
   */
  style?: CSSProperties
  /**
   * Secondary message or additional information
   */
  subtext?: ReactNode
}

export const EpBanner: React.FC<EpBannerProps> = ({
  className = '',
  icon,
  message,
  subtext,
  dismiss,
  onDismissed,
  style,
}) => {
  const handleDismiss = () => {
    onDismissed?.()
  }

  return (
    <div className={['ep-banner', className].filter(Boolean).join(' ')} style={style}>
      <div className="ep-banner__color-strip" />
      <div className="ep-banner__body">
        {icon && (
          <div className="ep-banner__body__icon">
            {icon}
          </div>
        )}
        <div className="ep-banner__body__message">
          <div className="ep-banner__body__message__text font-size--small">
            {message}
          </div>
          {subtext && (
            <div className="ep-banner__body__message__subtext">
              {subtext}
            </div>
          )}
        </div>
        {React.isValidElement<{ onClick?: (event: React.MouseEvent) => void }>(dismiss) &&
          React.cloneElement(dismiss, {
            // Run the element's own handler too; overwriting it dropped it
            onClick: (event: React.MouseEvent) => {
              dismiss.props.onClick?.(event)
              handleDismiss()
            }
          })}
      </div>
    </div>
  )
}
