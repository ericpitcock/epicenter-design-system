import { type KeyboardEvent, type ReactNode, useRef } from 'react'

import { EpButton } from '../button/EpButton'

export interface EpSegmentedOption {
  disabled?: boolean
  /** Icon rendered before the label, e.g. an epicenter-icons-react element */
  icon?: ReactNode
  label: string
  value: string | number
}

export interface EpSegmentedControlProps {
  /** Accessible name for the group */
  ariaLabel?: string
  /** Additional CSS classes */
  className?: string
  /** Disables every option */
  disabled?: boolean
  /** Called with the newly selected value */
  onChange?: (value: string | number) => void
  /** The choices, in order */
  options: EpSegmentedOption[]
  /** The size of every button, as on EpButton */
  size?: 'small' | 'default' | 'large' | 'xlarge'
  /** The selected value */
  value: string | number
  /** The button variant the selected option takes */
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger'
}

/**
 * EpSegmentedControl - A single-choice group of options
 *
 * The look is the button-group pattern: joined EpButtons, the selected one in
 * a variant. This component adds what the pattern lacked on its own — radio
 * semantics, a single Tab stop and arrow-key selection.
 */
export const EpSegmentedControl = ({
  ariaLabel,
  className = '',
  disabled = false,
  onChange,
  options,
  size = 'default',
  value,
  variant = 'primary',
}: EpSegmentedControlProps) => {
  const group = useRef<HTMLDivElement>(null)

  const isEnabled = (option: EpSegmentedOption) => !disabled && !option.disabled

  // Roving tabindex: the group is one Tab stop, landing on the selected option,
  // or on the first enabled one when nothing selectable is selected.
  const selectedIndex = options.findIndex(option => option.value === value && isEnabled(option))
  const focusIndex = selectedIndex !== -1 ? selectedIndex : options.findIndex(isEnabled)

  const select = (option: EpSegmentedOption) => {
    if (!isEnabled(option)) return
    onChange?.(option.value)
  }

  // Radio-group keyboard model: arrows move and select together, wrapping and
  // skipping disabled options; Home and End jump to the ends.
  const handleKeyDown = (event: KeyboardEvent<HTMLElement>, index: number) => {
    const enabled = options
      .map((option, i) => (isEnabled(option) ? i : -1))
      .filter(i => i !== -1)
    if (enabled.length === 0) return

    const position = enabled.indexOf(index)
    let next: number | undefined

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        next = enabled[(position + 1) % enabled.length]
        break
      case 'ArrowLeft':
      case 'ArrowUp':
        next = enabled[(position - 1 + enabled.length) % enabled.length]
        break
      case 'Home':
        next = enabled[0]
        break
      case 'End':
        next = enabled[enabled.length - 1]
        break
      default:
        return
    }

    event.preventDefault()
    select(options[next])
    group.current?.querySelectorAll<HTMLElement>('[role="radio"]')[next]?.focus()
  }

  return (
    <div
      ref={group}
      className={`ep-button-group ep-segmented-control${className ? ` ${className}` : ''}`}
      role="radiogroup"
      aria-label={ariaLabel}
      aria-disabled={disabled || undefined}
    >
      {options.map((option, index) => {
        const selected = option.value === value
        return (
          <EpButton
            key={option.value}
            size={size}
            disabled={!isEnabled(option)}
            role="radio"
            aria-checked={selected}
            tabIndex={index === focusIndex ? 0 : -1}
            // Variant first, group marker last: EpButton skips its hover and
            // active styles for a class containing `--selected`.
            className={selected ? `ep-button-var--${variant} ep-button-group--selected` : ''}
            iconLeft={option.icon}
            onClick={() => select(option)}
            onKeyDown={event => handleKeyDown(event, index)}
          >
            {option.label}
          </EpButton>
        )
      })}
    </div>
  )
}

EpSegmentedControl.displayName = 'EpSegmentedControl'
