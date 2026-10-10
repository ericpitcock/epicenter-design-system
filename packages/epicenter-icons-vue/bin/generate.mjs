#!/usr/bin/env node
/**
 * Generates the Epicenter Vue icon components from the consumer's own copy of
 * @hugeicons-pro/core-stroke-standard.
 *
 * This package ships no icon artwork. Hugeicons Pro is licensed per seat and
 * its SVGs may not be redistributed, so each project installs the Pro package
 * with its own license and runs this script to compile it into Epicenter's
 * components:
 *
 *   npx epicenter-icons-vue [--out <dir>] [--project <dir>] [--check]
 *
 * By default the components are written to this package's icons/ directory,
 * where the `./*` export resolves
 * `@ericpitcock/epicenter-icons-vue/ArrowRight01`. Run it from the consuming
 * project's `postinstall` so a fresh install always regenerates them.
 *
 * Each run also compares the artwork of the icons the project imports with
 * the project's epicenter-icons.lock.json and names any that changed (see
 * fingerprints.mjs). `--check` reports without updating the lock file and
 * exits non-zero when it is out of date, for CI.
 */
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import {
  fingerprint,
  readSourceVersion,
  reportArtworkChanges,
} from './fingerprints.mjs'

const SOURCE = '@hugeicons-pro/core-stroke-standard'
const ICON_FILE = /^([A-Z][A-Za-z0-9]*)Icon\.js$/
// Anything this script wrote on a previous run, so renamed or removed icons
// do not linger. Matches `Name.js` and `Name.d.ts`, never package.json.
const GENERATED_FILE = /^[A-Za-z][A-Za-z0-9]*\.(js|d\.ts)$/

/**
 * Names the components had when they were generated from Hugeicons' CDN
 * filenames. Each one is emitted as an alias of the current Hugeicons icon
 * with the same artwork, so existing imports keep working.
 */
const LEGACY_NAMES = {
  ArrangeByNumbers19: 'ArrangeByNumbersOneNine',
  ArrangeByNumbers91: 'ArrangeByNumbersNineOne',
  CPlusPlus: 'Cpp',
  FingerprintScan01: 'FingerPrintScan',
  FourNumberSquare: 'FourSquare',
  ModernTv4K: 'ModernTvFourK',
  Num1stBracket: 'Parentheses',
  Num1stBracketCircle: 'FirstBracketCircle',
  Num1stBracketSquare: 'FirstBracketSquare',
  Num24HoursClock: 'TwentyFourHoursClock',
  Num2ndBracket: 'SecondBracket',
  Num2ndBracketCircle: 'SecondBracketCircle',
  Num2ndBracketSquare: 'SecondBracketSquare',
  Num3DView: 'ThreeDView',
  Num3dMove: 'ThreeDMove',
  Num3dPrinter: 'ThreeDPrinter',
  Num3dRotate: 'ThreeDRotate',
  Num3dScale: 'ThreeDScale',
  Num3rdBracket: 'ThirdBracket',
  Num3rdBracketCircle: 'ThirdBracketCircle',
  Num3rdBracketSquare: 'ThirdBracketSquare',
  Num4k: 'FourK',
  Num7z01: 'SevenZ01',
  Num7z02: 'SevenZ02',
  ReColon: 'Re',
  Root1stBracket: 'RootFirstBracket',
  Root2ndBracket: 'RootSecondBracket',
  Root3rdBracket: 'RootThirdBracket',
  RubikQuotesCube: 'RubiksCube',
  Sorting19: 'SortingOneNine',
  Sorting91: 'SortingNineOne',
  TrademarkCircle: 'TradeMark',
}

const packageDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
)

const parseArgs = argv => {
  const outIndex = argv.indexOf('--out')
  const projectIndex = argv.indexOf('--project')
  return {
    check: argv.includes('--check'),
    projectDir: projectIndex === -1
      ? process.cwd()
      : path.resolve(argv[projectIndex + 1] ?? ''),
    // Never the package root: npm always packs root files named LICENSE*,
    // and Hugeicons has an icon called License, so its artwork would publish.
    outDir: outIndex === -1
      ? path.join(packageDir, 'icons')
      : path.resolve(argv[outIndex + 1] ?? ''),
  }
}

/**
 * Finds the Pro package from this package's location first (which walks up
 * through the consumer's node_modules), then from the working directory.
 */
const findSourceDir = () => {
  const bases = [
    import.meta.url,
    pathToFileURL(path.join(process.cwd(), 'package.json')),
  ]

  for (const base of bases) {
    try {
      const entry = createRequire(base).resolve(SOURCE)
      return path.resolve(path.dirname(entry), '..', 'esm')
    } catch {}
  }

  throw new Error(
    `Cannot find ${SOURCE}. Install it in this project with your Hugeicons ` +
      'Pro license, then run this again.',
  )
}

const toKebab = key => key.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()

const quote = value => `'${String(value)
  .replace(/\\/g, '\\\\')
  .replace(/'/g, "\\'")}'`

/**
 * Hugeicons puts stroke colour and width on every shape. Epicenter moves both
 * to the root <svg> through base.scss, so they are stripped here, and any
 * real fill becomes currentColor so `.ep-icon [fill="currentColor"]` can find
 * it.
 */
const toAttrs = attrs => {
  const entries = Object.entries(attrs)
    .filter(([key]) => !['key', 'stroke', 'strokeWidth'].includes(key))
    .map(([key, value]) => [
      toKebab(key),
      key === 'fill' && value !== 'none' ? 'currentColor' : value,
    ])
    .sort(([a], [b]) => a.localeCompare(b))

  if (entries.length === 0) return '{}'
  return `{ ${entries.map(([key, value]) => `${quote(key)}: ${quote(value)}`).join(', ')} }`
}

const renderComponent = (name, icon) => {
  const hoisted = icon.map(
    ([tag, attrs], index) =>
      `const _hoisted${index + 1} = h('${tag}', ${toAttrs(attrs)})`,
  )
  const children = icon.map((_, index) => `    _hoisted${index + 1}`)

  return `import { h, mergeProps } from 'vue'

${hoisted.join('\n')}

const ${name} = (props, { attrs }) => {
  return h('svg', mergeProps({
    class: 'ep-icon',
    viewBox: '0 0 24 24',
    'aria-hidden': 'true',
    focusable: 'false'
  }, attrs), [
${children.join(',\n')}
  ])
}

${name}.displayName = '${name}'

export default ${name}
`
}

const renderTypes = name => `import { FunctionalComponent, SVGAttributes } from 'vue'
declare const ${name}: FunctionalComponent<SVGAttributes>
export default ${name}
`

const renderAlias = target => `export { default } from './${target}.js'\n`

const run = async () => {
  const { check, outDir, projectDir } = parseArgs(process.argv.slice(2))
  const sourceDir = findSourceDir()

  await mkdir(outDir, { recursive: true })
  const stale = (await readdir(outDir)).filter(file => GENERATED_FILE.test(file))
  await Promise.all(stale.map(file => rm(path.join(outDir, file))))

  const files = (await readdir(sourceDir)).filter(file => ICON_FILE.test(file))
  const fingerprints = new Map()

  await Promise.all(
    files.map(async file => {
      const name = file.match(ICON_FILE)[1]
      const { default: icon } = await import(
        pathToFileURL(path.join(sourceDir, file))
      )
      fingerprints.set(name, fingerprint(icon))
      await writeFile(path.join(outDir, `${name}.js`), renderComponent(name, icon))
      await writeFile(path.join(outDir, `${name}.d.ts`), renderTypes(name))
    }),
  )

  const aliases = Object.entries(LEGACY_NAMES).filter(
    ([legacy, target]) =>
      fingerprints.has(target) && !fingerprints.has(legacy),
  )

  await Promise.all(
    aliases.map(async ([legacy, target]) => {
      await writeFile(path.join(outDir, `${legacy}.js`), renderAlias(target))
      await writeFile(path.join(outDir, `${legacy}.d.ts`), renderTypes(legacy))
    }),
  )

  for (const [legacy, target] of aliases) {
    fingerprints.set(legacy, fingerprints.get(target))
  }

  console.log(
    `epicenter-icons-vue: generated ${files.length} icons and ` +
      `${aliases.length} legacy aliases from ${SOURCE} into ${outDir}`,
  )

  const ok = await reportArtworkChanges({
    projectDir,
    source: SOURCE,
    version: await readSourceVersion(sourceDir),
    fingerprints,
    check,
    log: message => console.log(`epicenter-icons-vue: ${message}`),
  })
  if (!ok) process.exitCode = 1
}

run().catch(error => {
  console.error(`epicenter-icons-vue: ${error.message}`)
  process.exit(1)
})
