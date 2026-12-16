// Rounding slack, in px: layout snaps to fractions of a pixel, so text that
// exactly fits can measure a hair wider than its box.
const TOLERANCE = 0.1

/**
 * Whether an element's single-line content is wider than the room it has.
 *
 * Measured with a Range rather than `scrollWidth`, which is rounded to whole
 * pixels: text cut by a fraction of one already shows an ellipsis, but reports
 * `scrollWidth === clientWidth`.
 */
export const isOverflowing = (el: HTMLElement): boolean => {
  const range = document.createRange()
  range.selectNodeContents(el)
  const contentWidth = range.getBoundingClientRect().width

  const style = getComputedStyle(el)
  const inset = [
    style.paddingLeft,
    style.paddingRight,
    style.borderLeftWidth,
    style.borderRightWidth,
  ].reduce((sum, value) => sum + (parseFloat(value) || 0), 0)
  const available = el.getBoundingClientRect().width - inset

  return contentWidth - available > TOLERANCE
}

/**
 * Calls back whenever the answer could have changed: the box resized, its text
 * changed, or a web font swapped in (which resizes the text but not the box).
 * Returns a function that stops observing.
 */
export const observeOverflow = (
  el: HTMLElement,
  callback: (overflowing: boolean) => void,
): (() => void) => {
  let active = true

  const measure = (): void => {
    if (active) callback(isOverflowing(el))
  }

  const resizeObserver = new ResizeObserver(measure)
  resizeObserver.observe(el)

  const mutationObserver = new MutationObserver(measure)
  mutationObserver.observe(el, {
    characterData: true,
    childList: true,
    subtree: true,
  })

  void document.fonts?.ready.then(measure)
  measure()

  return () => {
    active = false
    resizeObserver.disconnect()
    mutationObserver.disconnect()
  }
}
