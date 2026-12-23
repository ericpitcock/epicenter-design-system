export type LabelPosition = 'inside' | 'outside'

type FieldSize = 'small' | 'default' | 'large' | 'xlarge'

export const resolveFieldLabel = <S extends FieldSize>(
  label: string | undefined,
  labelPosition: LabelPosition,
  size?: S,
): { labelInside: boolean, size: S | 'default' | 'xlarge' } => {
  const wantsInside = !!label && labelPosition === 'inside'

  // A label and a value only fit together at xlarge. A smaller size, asked for
  // explicitly, puts the label above the field instead.
  return {
    labelInside: wantsInside && (size === undefined || size === 'xlarge'),
    size: size ?? (wantsInside ? 'xlarge' : 'default'),
  }
}
