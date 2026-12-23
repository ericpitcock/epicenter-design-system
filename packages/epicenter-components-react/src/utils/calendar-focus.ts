interface OpenCalendar {
  days?: HTMLElement
  isOpen: boolean
  latestSelectedDateObj?: Date
}

/**
 * Picking a day rebuilds the calendar, and flatpickr then focuses the day that
 * was removed, so focus falls to the page. Puts it on that day's replacement.
 * Does nothing if the calendar closed or focus is somewhere real.
 */
export const restoreDayFocus = (calendar: OpenCalendar): void => {
  if (!calendar.isOpen || document.activeElement !== document.body) return

  const picked = calendar.latestSelectedDateObj?.getTime()
  const day = [...(calendar.days?.children ?? [])].find(element => {
    return (element as HTMLElement & { dateObj?: Date }).dateObj?.getTime() === picked
  })

  ;(day as HTMLElement | undefined)?.focus()
}
