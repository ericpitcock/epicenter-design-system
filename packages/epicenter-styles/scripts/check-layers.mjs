/**
 * Checks the layering theme (dist/layers.css) by what a browser paints.
 *
 * Builds a page that puts controls on every kind of layer, opens it in headless
 * Chrome in both modes, and fails if
 *   - a container is lighter than 0.97, which is how white stays free for controls
 *   - a control is not lighter than the container it sits on
 *   - a muted fill is not darker than the container it sits on
 *   - a nested container is darker than the one around it
 *
 * Run `npm run build` first. Set CHROME to use another Chromium browser.
 */

import { execFileSync } from 'child_process'
import fs from 'fs'
import os from 'os'
import { join, resolve } from 'path'
import process from 'process'
import { fileURLToPath, pathToFileURL } from 'url'

const distDir = resolve(fileURLToPath(import.meta.url), '../../dist')
const chrome = process.env.CHROME
  ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

const CONTROLS = `
  <input class="ep-input" data-control="input">
  <select class="ep-select" data-control="select"></select>
  <div class="ep-textarea"><textarea data-control="textarea"></textarea></div>
  <button class="ep-button" data-control="button"></button>
  <button class="ep-button ep-button-var--secondary" data-control="secondary button"></button>
  <label class="ep-checkbox"><input type="checkbox" data-control="checkbox"></label>
  <label class="ep-radio"><span class="ep-radio__dot" data-control="radio"></span></label>
  <button class="ep-toggle"><span class="ep-toggle__track" data-control="toggle"></span></button>
  <span class="ep-badge" data-muted="badge"></span>`

const layer = (name, open, inner = '') =>
  `<div data-layer="${name}" ${open}><div>${CONTROLS}</div>${inner}</div>`
const plain = 'class="ep-layer"'
const colored = color => `class="ep-layer" style="--layer-bg: ${color}"`

const BODY = [
  layer('page', 'style="background: var(--interface-bg)"'),
  layer('1 deep', plain, layer('2 deep', plain, layer('3 deep', plain, layer('4 deep', plain)))),
  layer('card', 'class="ep-card"', layer('card in card', 'class="ep-card"')),
  layer('menu', 'class="ep-menu"', layer('card in menu', 'class="ep-card"')),
  layer('card with a menu', 'class="ep-card"', layer('menu in card', 'class="ep-menu"')),
  layer('dialog', 'class="ep-dialog ep-dialog--panel" style="display: flex"'),
  layer('toast', 'class="ep-toast"'),
  layer('token', colored('var(--interface-surface)'), layer('in token', plain)),
  layer('white', colored('white'), layer('in white', plain)),
  layer('near black', colored('light-dark(oklch(0.9 0 0), oklch(0.03 0 0))'), layer('in near black', plain)),
  layer('brand', colored('oklch(0.6 0.15 257)'), layer('in brand', plain)),
  layer('around a menu', colored('oklch(0.6 0.15 257)'), layer('menu in brand', 'class="ep-menu"')),
  layer('tinted card', 'class="ep-card ep-tint--soft ep-tone--success"')
].join('')

const read = () => {
  const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  // Painted lightness, whatever format the computed color is in.
  const lightness = element => {
    const color = getComputedStyle(element).backgroundColor
    const match = color.match(/^oklch\(([\d.]+)[^/]*\)$/)
    if (match) return Number(match[1])
    context.clearRect(0, 0, 1, 1)
    context.fillStyle = color
    context.fillRect(0, 0, 1, 1)
    const [r, g, b, a] = [...context.getImageData(0, 0, 1, 1).data].map(v => v / 255)
    if (a < 1) return null
    const lin = v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
    const [R, G, B] = [lin(r), lin(g), lin(b)]
    return 0.2104542553 * Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B)
      + 0.793617785 * Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B)
      - 0.0040720468 * Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B)
  }
  const result = [...document.querySelectorAll('[data-layer]')].map(element => {
    const own = attribute => [...element.firstElementChild.querySelectorAll(`[data-${attribute}]`)]
      .map(child => ({ name: child.dataset[attribute], l: lightness(child) }))
    const parent = element.parentElement.closest('[data-layer]')
    return {
      name: element.dataset.layer,
      l: lightness(element),
      parent: parent && lightness(parent),
      controls: own('control'),
      muted: own('muted')
    }
  })
  document.body.innerHTML = `<pre id="out">${JSON.stringify(result)}</pre>`
}

const dir = fs.mkdtempSync(join(os.tmpdir(), 'epicenter-layers-'))
const failures = []

try {
  for (const mode of ['light', 'dark']) {
    const page = join(dir, `${mode}.html`)
    const css = ['epicenter-design-system.css', 'layers.css']
      .map(file => `<link rel="stylesheet" href="${pathToFileURL(join(distDir, file))}">`)
      .join('')
    fs.writeFileSync(page, `<!DOCTYPE html><html class="${mode}-theme"><meta charset="utf-8">${css}
      <style>* { transition: none !important }</style>
      <body>${BODY}<script>addEventListener('load', ${read})</script>`)

    const html = execFileSync(chrome, [
      '--headless', '--disable-gpu', '--allow-file-access-from-files', `--user-data-dir=${join(dir, 'profile')}`,
      '--dump-dom', pathToFileURL(page).href
    ], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 60000 })

    const out = html.match(/<pre id="out">(.*?)<\/pre>/s)?.[1]
    if (!out) throw new Error(`Chrome returned no measurements in ${mode} mode`)

    console.log(`\n${mode}`)
    for (const { name, l, parent, controls, muted } of JSON.parse(out)) {
      const fail = detail => failures.push(`${mode}, ${name}: ${detail}`)
      const show = value => (value === null ? 'none' : value.toFixed(3))
      console.log(`  ${name.padEnd(18)} ${show(l)}   ${controls.map(c => show(c.l)).join(' ')}   muted ${muted.map(m => show(m.l)).join(' ')}`)

      if (l === null) { fail('container paints no solid color'); continue }
      if (l > 0.9705) fail(`container is ${show(l)}, above the 0.97 limit`)
      if (parent !== null && !name.includes('menu in') && l < parent - 0.0005) fail('darker than the layer around it')
      for (const control of controls) {
        if (control.l === null || control.l < l + 0.02) fail(`${control.name} is ${show(control.l)} on ${show(l)}`)
      }
      for (const fill of muted) {
        if (fill.l === null || fill.l > l - (l < 0.05 ? 0 : 0.01)) fail(`${fill.name} is ${show(fill.l)} on ${show(l)}`)
      }
    }
  }
} finally {
  fs.rmSync(dir, { recursive: true, force: true })
}

if (failures.length) {
  console.log(`\n✖ ${failures.length} problems\n  ${failures.join('\n  ')}`)
  process.exit(1)
}
console.log('\n✅ Every control stands off its container')
