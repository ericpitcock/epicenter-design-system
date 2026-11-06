export type ImageFit = 'cover' | 'contain' | 'fill' | 'none' | 'scale-down'

export type ImageAnchor =
  | 'top left'
  | 'top'
  | 'top right'
  | 'left'
  | 'center'
  | 'right'
  | 'bottom left'
  | 'bottom'
  | 'bottom right'

/** Numbers are treated as px. */
export type CssLength = string | number

export interface ImageInset {
  top?: CssLength
  right?: CssLength
  bottom?: CssLength
  left?: CssLength
}

export type ImageState = 'loading' | 'loaded' | 'error'

// Exported because `EpAppImageProps` is built on it: a declaration that
// references a private name cannot be emitted, and vue-tsc drops the whole SFC
// rather than reporting it.
export interface BaseProps {
  // --- source ---
  src: string
  srcset?: string
  /** Emitted as an attribute only when `srcset` is present. */
  sizes?: string

  // --- geometry ---
  /** Required. The literal 'auto' is the deliberate, visible-in-code-review opt-out. */
  aspectRatio: CssLength | 'auto'
  width?: number
  height?: number

  // --- loading ---
  /**
   * `visible` holds the request back until the image is within `rootMargin`
   * of the viewport, then loads it eagerly — a distance you choose, where
   * native `lazy` starts 1250px+ out.
   */
  loading?: 'lazy' | 'eager' | 'visible'
  /** `visible` only. How far outside the viewport to start loading. */
  rootMargin?: string
  /** `visible` only. How much of the box must be inside that margin. */
  threshold?: number
  fetchPriority?: 'high' | 'low' | 'auto'
  decoding?: 'async' | 'sync' | 'auto'
  crossorigin?: 'anonymous' | 'use-credentials'
  referrerpolicy?: string

  // --- layout ---
  mode?: 'fit' | 'free'
  /** `fit` mode only. */
  fit?: ImageFit
  anchor?: ImageAnchor
  /** `free` mode only; overrides `anchor` per side. */
  inset?: ImageInset
  offsetX?: CssLength
  offsetY?: CssLength

  // --- zoom ---
  /** transform-origin; defaults to `anchor`. */
  origin?: ImageAnchor | string
  minZoom?: number
  maxZoom?: number

  // --- presentation ---
  /** Falls back to the `--image-radius` CSS token when unset. */
  radius?: CssLength
  /** ms */
  fadeDuration?: number
}

/** Alt text is enforced at the type level — one of the two shapes is required. */
export type EpAppImageProps = BaseProps &
  ({ alt: string, decorative?: false } | { alt?: never, decorative: true })
