import type { LabelPosition, Size } from '../types'

export const resolveFieldLabel = (
  label: string,
  labelPosition: LabelPosition,
  size?: Size,
): { labelInside: boolean, size: Size } => {
  const wantsInside = !!label && labelPosition === 'inside'

  // A label and a value only fit together at xlarge. A smaller size, asked for
  // explicitly, puts the label above the field instead.
  return {
    labelInside: wantsInside && (size === undefined || size === 'xlarge'),
    size: size ?? (wantsInside ? 'xlarge' : 'default'),
  }
}
