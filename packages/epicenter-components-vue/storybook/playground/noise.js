// SVG feTurbulence noise and export helpers for the Gradients playground

export const blendModes = [
  'normal',
  'multiply',
  'screen',
  'overlay',
  'darken',
  'lighten',
  'color-dodge',
  'color-burn',
  'hard-light',
  'soft-light',
  'difference',
  'exclusion',
  'hue',
  'saturation',
  'color',
  'luminosity',
]

export const buildNoiseSvg = ({
  type,
  baseFrequency,
  numOctaves,
  seed,
  tileSize,
  grayscale,
}) => {
  // Desaturate the RGB turbulence output into grain
  const colorMatrix = grayscale
    ? '<feColorMatrix type="saturate" values="0"/>'
    : ''

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${tileSize}" height="${tileSize}" viewBox="0 0 ${tileSize} ${tileSize}"><filter id="n" x="0" y="0" width="100%" height="100%"><feTurbulence type="${type}" baseFrequency="${baseFrequency}" numOctaves="${numOctaves}" seed="${seed}" stitchTiles="stitch"/>${colorMatrix}</filter><rect width="100%" height="100%" filter="url(#n)"/></svg>`
}

// Percent-encode only what breaks a quoted CSS url(); stays readable
export const svgToDataUrl = svg => {
  const encoded = svg
    .replace(/"/g, '\'')
    .replace(/%/g, '%25')
    .replace(/#/g, '%23')
    .replace(/</g, '%3C')
    .replace(/>/g, '%3E')

  return `data:image/svg+xml,${encoded}`
}

export const buildCssSnippet = ({
  gradient,
  noiseUrl,
  opacity,
  blendMode,
  tileSize,
}) => `:root {
  --gradient: ${gradient};
  --noise: url("${noiseUrl}");
  --noise-opacity: ${opacity};
  --noise-blend-mode: ${blendMode};
  --noise-size: ${tileSize}px;
}

.your-element {
  position: relative;
  isolation: isolate;
  background: var(--gradient);
}

.your-element::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background: var(--noise) repeat 0 0 / var(--noise-size);
  opacity: var(--noise-opacity);
  mix-blend-mode: var(--noise-blend-mode);
}
`

const escapeAttribute = value => value
  .replace(/&/g, '&amp;')
  .replace(/"/g, '&quot;')
  .replace(/</g, '&lt;')

const loadImage = src => new Promise((resolve, reject) => {
  const image = new Image()
  image.onload = () => resolve(image)
  image.onerror = () => reject(new Error('Failed to load SVG for PNG export'))
  image.src = src
})

// Composite the CSS gradient and the noise layer the same way the browser
// does on screen, by rasterizing an SVG whose foreignObject holds both
export const renderPng = async ({
  gradient,
  noiseUrl,
  opacity,
  blendMode,
  tileSize,
  width,
  height,
}) => {
  const noiseLayer = noiseUrl
    ? `<div style="position: absolute; inset: 0; background: url(&quot;${escapeAttribute(noiseUrl)}&quot;) repeat 0 0 / ${tileSize}px; opacity: ${opacity}; mix-blend-mode: ${blendMode};"></div>`
    : ''

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><foreignObject width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml" style="position: relative; isolation: isolate; width: ${width}px; height: ${height}px; background: ${escapeAttribute(gradient)};">${noiseLayer}</div></foreignObject></svg>`

  const image = await loadImage(
    `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
  )

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  canvas.getContext('2d').drawImage(image, 0, 0, width, height)

  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => {
      if (blob) resolve(blob)
      else reject(new Error('Canvas produced no PNG'))
    }, 'image/png')
  })
}

export const downloadBlob = (blob, filename) => {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 0)
}
