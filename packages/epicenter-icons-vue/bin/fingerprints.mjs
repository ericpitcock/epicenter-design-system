/**
 * Reports when Hugeicons changes the artwork of an icon this project uses.
 *
 * The generator builds icons from whatever version of the Pro package is
 * installed, so a redraw upstream reaches the app silently. That is how
 * MoreVertical's dots merged into a bar at a thick stroke. This module keeps a
 * committed epicenter-icons.lock.json in the project: one hash per icon the
 * project imports, never the artwork itself. Each run compares against it and
 * names the icons that changed, so a version bump becomes a reviewable diff.
 *
 * Identical in epicenter-icons-vue and epicenter-icons-react. Keep both copies
 * the same; the fingerprints must agree whichever generator runs.
 */
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

export const LOCK_FILE = 'epicenter-icons.lock.json'

const IMPORT = /epicenter-icons-(?:vue|react)\/(?:icons\/)?([A-Z][A-Za-z0-9]*)/g
const SOURCE_FILE = /\.(vue|[cm]?[jt]sx?|svelte|astro)$/
const SKIP_DIRS = new Set([
  'node_modules',
  '.git',
  'dist',
  'build',
  'coverage',
  'storybook-static',
  'storybook-react-static',
])
// Built component libraries that import icons internally. Their icons count
// as this project's icons too, because the app renders them.
const COMPONENT_LIBRARIES = [
  'node_modules/@ericpitcock/epicenter-components-vue/dist',
  'node_modules/@ericpitcock/epicenter-components-react/dist',
]

/**
 * Hashes an icon the way the generator emits it: Hugeicons' stroke colour and
 * width are dropped and fills become currentColor, so only changes that reach
 * the rendered component count.
 */
export const fingerprint = icon => {
  const shapes = icon.map(([tag, attrs]) => [
    tag,
    Object.entries(attrs)
      .filter(([key]) => !['key', 'stroke', 'strokeWidth'].includes(key))
      .map(([key, value]) => [
        key,
        key === 'fill' && value !== 'none' ? 'currentColor' : String(value),
      ])
      .sort(([a], [b]) => a.localeCompare(b)),
  ])

  return createHash('sha256')
    .update(JSON.stringify(shapes))
    .digest('hex')
    .slice(0, 16)
}

const walk = async (dir, skip, found) => {
  let entries
  try {
    entries = await readdir(dir, { withFileTypes: true })
  } catch {
    return
  }

  await Promise.all(
    entries.map(async entry => {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) {
        // The generated icons/ folders inside the icon packages themselves.
        const generated =
          entry.name === 'icons' && /epicenter-icons-(vue|react)$/.test(dir)
        if (!(skip && SKIP_DIRS.has(entry.name)) && !generated) {
          await walk(full, skip, found)
        }
        return
      }
      if (!SOURCE_FILE.test(entry.name)) return
      const text = await readFile(full, 'utf8')
      for (const match of text.matchAll(IMPORT)) found.add(match[1])
    }),
  )
}

/** Every icon name the project, or a component library it uses, imports. */
const findImports = async projectDir => {
  const found = new Set()
  await walk(projectDir, true, found)
  for (const library of COMPONENT_LIBRARIES) {
    await walk(path.join(projectDir, library), false, found)
  }
  return found
}

const readLock = async file => {
  try {
    return JSON.parse(await readFile(file, 'utf8'))
  } catch {
    return null
  }
}

const list = names => names.map(name => `    ${name}`).join('\n')

/**
 * Compares this run's fingerprints with the project's lock file, prints what
 * changed, and writes the new lock unless `check` is set. Returns false when
 * `check` finds the lock missing or out of date.
 */
export const reportArtworkChanges = async ({
  projectDir,
  source,
  version,
  fingerprints,
  check,
  log,
}) => {
  const file = path.join(projectDir, LOCK_FILE)
  const imported = [...(await findImports(projectDir))].sort()
  const current = Object.fromEntries(
    imported
      .filter(name => fingerprints.has(name))
      .map(name => [name, fingerprints.get(name)]),
  )
  const missing = imported.filter(name => !fingerprints.has(name))
  const previous = await readLock(file)
  const previousIcons = previous?.icons ?? {}

  const changed = Object.keys(current).filter(
    name => name in previousIcons && previousIcons[name] !== current[name],
  )
  const added = Object.keys(current).filter(name => !(name in previousIcons))
  const removed = Object.keys(previousIcons).filter(name => !(name in current))
  const outOfDate =
    !previous ||
    previous.version !== version ||
    changed.length + added.length + removed.length > 0

  if (missing.length > 0) {
    log(
      `imported but not in ${source} ${version} (renamed or removed ` +
        `upstream):\n${list(missing)}`,
    )
  }

  if (changed.length > 0) {
    const from = previous.version === version
      ? version
      : `${previous.version} → ${version}`
    log(
      `artwork changed for ${changed.length} icon` +
        `${changed.length === 1 ? '' : 's'} this project uses ` +
        `(${source} ${from}):\n${list(changed)}\n` +
        `  Check how ${changed.length === 1 ? 'it renders' : 'they render'}, ` +
        'especially at custom sizes or stroke widths, then commit ' +
        `${LOCK_FILE}.`,
    )
  } else if (previous) {
    log(
      `artwork unchanged for the ${Object.keys(current).length} icons ` +
        'this project uses.',
    )
  }

  if (check) {
    if (outOfDate) {
      log(`${LOCK_FILE} is out of date. Run the generator and commit it.`)
    }
    return !outOfDate && missing.length === 0
  }

  if (outOfDate) {
    const lock = { source, version, icons: current }
    await writeFile(file, `${JSON.stringify(lock, null, 2)}\n`)
    if (!previous) {
      log(
        `recorded artwork fingerprints for ${Object.keys(current).length} ` +
          `icons in ${LOCK_FILE}. Commit it.`,
      )
    }
  }

  return true
}

export const readSourceVersion = async sourceDir => {
  const manifest = path.resolve(sourceDir, '..', '..', 'package.json')
  return existsSync(manifest)
    ? JSON.parse(await readFile(manifest, 'utf8')).version
    : 'unknown'
}
