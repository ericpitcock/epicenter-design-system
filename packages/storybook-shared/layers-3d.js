/**
 * The Layers in 3D story, shared by both Storybooks. It is plain DOM, so there
 * is one copy of it: every plane and swatch is painted by the stylesheet, and
 * the numbers beside them are read back from what the browser painted.
 */
import { watchColors } from './layering.js'

// Each row is read from a drawn element: `reads` is a selector in the stack and
// `part` is what to read from it. A row marked `ifDifferent` only shows when it
// doesn't match the row of the same part above it.
const LAYERS = [
  {
    id: 'control',
    name: 'Control',
    use: 'Inputs, buttons, checkboxes, toggles',
    note: 'Checkboxes and radio buttons use the stronger border.',
    rows: [
      { label: 'Fill', part: 'fill', token: '--interface-foreground', reads: '[data-plane="floating"] > .ep-input' },
      { label: 'Fill on a surface', part: 'fill', token: '--interface-foreground', reads: '[data-plane="surface"] > .ep-input', ifDifferent: true },
      { label: 'Border', part: 'border', token: '--border-color', reads: '[data-plane="floating"] > .ep-input' },
      { label: 'Border on a surface', part: 'border', token: '--border-color', reads: '[data-plane="surface"] > .ep-input', ifDifferent: true },
    ],
  },
  {
    id: 'floating',
    name: 'Floating',
    use: 'Popovers, menus, dialogs, toasts',
    note: 'The only layer with a shadow. Date pickers and search results use the stronger border, and tooltips have none.',
    rows: [
      { label: 'Fill', part: 'fill', token: '--interface-surface, inside a panel', reads: '[data-plane="floating"]' },
      { label: 'Border', part: 'border', token: '--border-color, inside a panel', reads: '[data-plane="floating"]' },
      { label: 'Shadow', part: 'shadow', token: '--shadow--floating' },
      { label: 'Shadow with a backdrop', part: 'shadow', token: '--shadow--modal' },
    ],
  },
  {
    id: 'surface',
    name: 'Surface',
    use: 'Cards, tables, the sidebar, banners',
    note: 'Banners and notifications use the stronger border.',
    rows: [
      { label: 'Fill', part: 'fill', token: '--interface-surface', reads: '[data-plane="surface"]' },
      { label: 'Border', part: 'border', token: '--border-color', reads: '[data-plane="surface"]' },
    ],
  },
  {
    id: 'page',
    name: 'Page',
    use: 'Behind everything',
    note: 'No border. The outline in the stack only shows where the page ends.',
    rows: [
      { label: 'Fill', part: 'fill', token: '--interface-bg', reads: '[data-plane="page"]' },
    ],
  },
]

const RAMP = [100, 200, 300, 400, 500, null, 600, 700, 800, 900, 1000]

// `inside` is the classes a color is resolved in, outermost first. Some tokens
// change with their container, and component properties only exist in theirs.
const GROUPS = [
  {
    title: 'Borders',
    swatches: [
      { name: 'Default', token: '--border-color', inside: ['ep-layer'] },
      { name: 'Stronger', token: '--border-color--lighter', inside: ['ep-layer'] },
      { name: 'Disabled', token: '--border-color--disabled', inside: ['ep-layer'] },
      { name: 'On a floating panel', token: '--border-color', inside: ['ep-menu'] },
    ],
  },
  {
    title: 'Fills',
    swatches: [
      { name: 'Table stripe', token: '--ep-table-row-stripe-bg-color', inside: ['ep-layer', 'ep-table-container'] },
      { name: 'Hovered row', token: '--ep-table-row-hover-bg-color', inside: ['ep-layer', 'ep-table-container'] },
      { name: 'Selected row', token: '--ep-table-row-selected-bg-color', inside: ['ep-layer', 'ep-table-container'] },
      { name: 'Palette row', token: '--ep-command-item-selected-bg-color', inside: ['ep-command-dialog', 'ep-command'] },
      { name: 'Palette row border', token: '--ep-command-item-selected-border-color', inside: ['ep-command-dialog', 'ep-command'] },
      { name: 'Badge', token: '--ep-badge-bg-color', inside: ['ep-layer', 'ep-badge'] },
      { name: 'Dialog backdrop', token: '--overlay-color' },
    ],
  },
  {
    title: 'Text',
    kind: 'text',
    swatches: [
      { name: 'Loud', token: '--text-color--loud' },
      { name: 'Default', token: '--text-color' },
      { name: 'Subtle', token: '--text-color--subtle' },
      { name: 'Disabled', token: '--text-color--disabled' },
      { name: 'Link', token: '--text-color--link' },
      { name: 'Primary', token: '--text-color--primary' },
    ],
  },
  {
    title: 'Primary and accent',
    swatches: [
      ...RAMP.map(step => ({
        name: step ? `Primary ${step}` : 'Primary',
        token: step ? `--primary-color--${step}` : '--primary-color',
      })),
      { name: 'Accent', token: '--accent-color' },
      { name: 'Accent 600', token: '--accent-color--600' },
      { name: 'Accent 700', token: '--accent-color--700' },
    ],
  },
  {
    title: 'Status',
    kind: 'status',
    swatches: ['danger', 'warning', 'success', 'info'].map(name => ({
      name: name[0].toUpperCase() + name.slice(1),
      status: name,
      token: `--status-${name}-bg-color`,
    })),
  },
  {
    title: 'Shadows',
    kind: 'shadow',
    swatches: [
      { name: 'Floating', token: '--shadow--floating' },
      { name: 'With a backdrop', token: '--shadow--modal' },
      { name: 'Sticky', token: '--shadow--sticky' },
      { name: 'Overlap', token: '--shadow--overlap' },
    ],
  },
]

/** The size of the turn a drag makes, in degrees per pixel. */
const DRAG = 0.4

const el = (tag, className, children = []) => {
  const node = document.createElement(tag)
  if (className) node.className = className
  node.append(...[children].flat())
  return node
}

const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })

/** A painted color as OKLCH lightness and hex, whatever format it is in. */
const describe = color => {
  canvas.clearRect(0, 0, 1, 1)
  canvas.fillStyle = color
  canvas.fillRect(0, 0, 1, 1)
  const [r, g, b, a] = canvas.getImageData(0, 0, 1, 1).data
  const alpha = a < 255 ? ` at ${Math.round(a / 2.55)}%` : ''
  const hex = `#${[r, g, b].map(value => value.toString(16).padStart(2, '0')).join('')}${alpha}`

  const linear = value => {
    const channel = value / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  }
  const [R, G, B] = [r, g, b].map(linear)
  const lightness = 0.2104542553 * Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B)
    + 0.793617785 * Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B)
    - 0.0040720468 * Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B)
  const exact = color.match(/^oklch\(([\d.]+)/)
  return { hex, lightness: (exact ? Number(exact[1]) : lightness).toFixed(3) }
}

const plane = (id, className, children = []) => {
  const node = el('div', `layers-3d__plane layers-3d__plane--${id} ${className}`, children)
  node.dataset.plane = id
  return node
}

const control = (tag, className, text) => {
  const node = el(tag, `${className} layers-3d__control`, text ?? [])
  node.dataset.plane = 'control'
  // A picture of a control: the scene is dragged, not filled in.
  node.tabIndex = -1
  return node
}

const buildScene = () => {
  const input = placeholder => {
    const node = control('input', 'ep-input')
    node.placeholder = placeholder
    node.readOnly = true
    return node
  }
  const button = (className, text) =>
    control('button', `ep-button ${className}`, el('span', 'ep-button__label', text))

  const floating = plane('floating', 'ep-menu', [
    el('span', 'layers-3d__name', 'Floating'),
    input('Control'),
    button('', 'Control'),
  ])
  const surface = plane('surface', 'ep-layer', [
    el('span', 'layers-3d__name', 'Surface'),
    input('Control'),
    el('div', 'layers-3d__rows ep-table-container', Array.from({ length: 5 }, () => el('span'))),
    floating,
  ])
  const page = plane('page', '', [el('span', 'layers-3d__name', 'Page'), surface])
  const stage = el('div', 'layers-3d__stage', page)
  const scene = el('div', 'layers-3d__scene', stage)
  scene.setAttribute('role', 'img')
  scene.setAttribute('aria-label', 'The page, a surface, a floating panel, and controls, stacked in that order')
  return { scene, stage }
}

/** The list beside the stack, and a function that fills in its colors. */
const buildLegend = stage => {
  const rows = []
  // Closest to the viewer first, the way the stack is drawn.
  const list = el('ol', 'layers-3d__legend', LAYERS.map(({ id, name, note, rows: layerRows, use }) => {
    const item = el('li', '', [
      el('strong', '', name),
      el('p', '', use),
      el('ul', '', layerRows.map(row => {
        const chip = el('span', `layers-3d__chip layers-3d__chip--${row.part}`)
        const value = el('span', 'layers-3d__value')
        const node = el('li', '', [
          chip,
          el('div', '', [el('span', '', row.label), el('code', '', row.token)]),
          value,
        ])
        if (row.part === 'shadow') chip.style.boxShadow = `var(${row.token})`
        else rows.push({ ...row, chip, node, value })
        return node
      })),
      el('p', '', note),
    ])
    item.dataset.layer = id
    return item
  }))

  const write = () => {
    const last = {}
    for (const { chip, ifDifferent, node, part, reads, value } of rows) {
      const styles = getComputedStyle(stage.querySelector(reads))
      const color = part === 'border' ? styles.borderTopColor : styles.backgroundColor
      const { hex, lightness } = describe(color)
      value.textContent = `${lightness}  ${hex}`
      if (part === 'border') chip.style.borderColor = color
      else chip.style.background = color
      node.hidden = Boolean(ifDifferent) && last[part] === hex
      last[part] = hex
    }
  }
  return { list, write }
}

const buildSwatch = ({ name, token, inside = [], status }, kind = 'fill') => {
  const sample = el('span', `layers-3d__sample layers-3d__sample--${kind}`)
  if (kind === 'text') {
    sample.textContent = 'Aa'
    sample.style.color = `var(${token})`
  } else if (kind === 'status') {
    sample.textContent = 'Aa'
    sample.style.background = `var(--status-${status}-bg-color)`
    sample.style.borderColor = `var(--status-${status}-border-color)`
    sample.style.color = `var(--status-${status}-text-color)`
  } else if (kind === 'shadow') {
    sample.style.boxShadow = `var(${token})`
  } else {
    sample.style.background = `var(${token})`
  }

  const context = inside.reduceRight((child, className) => {
    const wrapper = el('span', className, child)
    // The wrapper only passes its colors down.
    wrapper.style.display = 'contents'
    return wrapper
  }, sample)

  const value = el('span', 'layers-3d__value')
  const code = status ? `--status-${status}-*` : token
  const card = el('li', 'layers-3d__swatch', [context, el('strong', '', name), el('code', '', code)])
  if (kind !== 'shadow') card.append(value)
  return { card, sample, value, kind }
}

/** Turns the stage as the scene is dragged. Returns a cleanup function. */
const orbit = (scene, stage) => {
  let from = null
  const read = name => parseFloat(getComputedStyle(stage).getPropertyValue(name))

  const down = event => {
    from = { x: event.clientX, y: event.clientY, tilt: read('--tilt'), turn: read('--turn') }
    scene.setPointerCapture(event.pointerId)
    scene.dataset.dragging = ''
    event.preventDefault()
  }
  const move = event => {
    if (!from) return
    const tilt = from.tilt - (event.clientY - from.y) * DRAG
    stage.style.setProperty('--tilt', `${Math.min(80, Math.max(0, tilt))}deg`)
    stage.style.setProperty('--turn', `${from.turn - (event.clientX - from.x) * DRAG}deg`)
  }
  const up = () => {
    from = null
    delete scene.dataset.dragging
  }

  scene.addEventListener('pointerdown', down)
  scene.addEventListener('pointermove', move)
  scene.addEventListener('pointerup', up)
  scene.addEventListener('pointercancel', up)
}

/**
 * Builds the story in `root`. `update` takes { spread, tilt, turn }: the space
 * between layers in pixels, and the two angles in degrees.
 */
export const mountLayers3d = root => {
  const { scene, stage } = buildScene()
  const legend = buildLegend(stage)
  const swatches = []

  const groups = GROUPS.map(({ title, kind, swatches: list }) => {
    const built = list.map(swatch => buildSwatch(swatch, kind))
    swatches.push(...built)
    return el('section', '', [
      el('h2', '', title),
      el('ul', 'layers-3d__swatches', built.map(({ card }) => card)),
    ])
  })

  const board = el('div', 'layers-3d', [
    el('div', 'layers-3d__top', [scene, legend.list]),
    ...groups,
  ])
  root.replaceChildren(board)
  orbit(scene, stage)

  // Pointing at a layer, in the stack or the list, picks it out in both.
  const highlight = id => {
    for (const node of board.querySelectorAll('[data-plane], [data-layer]')) {
      node.toggleAttribute('data-active', (node.dataset.plane ?? node.dataset.layer) === id)
    }
  }
  const over = event => {
    if (scene.dataset.dragging !== undefined) return
    const node = event.target.closest('[data-plane], [data-layer]')
    highlight(node?.dataset.plane ?? node?.dataset.layer)
  }
  board.addEventListener('pointerover', over)
  board.addEventListener('pointerleave', () => highlight(null))

  const write = () => {
    legend.write()
    for (const { sample, value, kind } of swatches) {
      if (kind === 'shadow') continue
      const styles = getComputedStyle(sample)
      const { hex, lightness } = describe(kind === 'text' ? styles.color : styles.backgroundColor)
      value.textContent = `${lightness}  ${hex}`
    }
  }
  const stop = watchColors(null, write)

  return {
    update: ({ spread, tilt, turn }) => {
      stage.style.setProperty('--spread', `${spread}px`)
      stage.style.setProperty('--tilt', `${tilt}deg`)
      stage.style.setProperty('--turn', `${turn}deg`)
    },
    destroy: () => {
      stop()
      root.replaceChildren()
    },
  }
}

export const LAYERS_3D_ARGS = { spread: 70, tilt: 52, turn: -38 }

export const LAYERS_3D_DESCRIPTION =
  'The layers of the interface pulled apart, and every other color around them. ' +
  'Drag the stack to turn it, or use the controls. Set the spread and both ' +
  'angles to 0 to see it flat. Everything is painted by the stylesheet, and the ' +
  'numbers are what the browser painted: OKLCH lightness, then hex. The colors ' +
  'follow the theme, the brand, and the Surfaces control.'
