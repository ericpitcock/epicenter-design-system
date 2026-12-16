/**
 * The end of a string kept visible by middle truncation, or undefined when the
 * string is too short to be worth splitting. Cut by code point, so a surrogate
 * pair such as an emoji is never halved.
 */
export const getTail = (text: string, length: number): string | undefined => {
  const characters = Array.from(text)
  if (length < 1 || characters.length <= length) return undefined
  return characters.slice(-length).join('')
}
