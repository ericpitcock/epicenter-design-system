# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Companion documents

Additional conventions are already documented in repo files — read these when relevant rather than re-discovering:

- [AGENTS.md](AGENTS.md) — top-level overview, commands table, component conventions (Vue + React)
- [.github/instructions/epicenter-styles.instructions.md](.github/instructions/epicenter-styles.instructions.md) — token format, build pipeline, SCSS conventions for `packages/epicenter-styles`
- [.github/prompts/vue-component.prompt.md](.github/prompts/vue-component.prompt.md) — Vue 3 component anatomy and rules
- [.github/prompts/react-component.prompt.md](.github/prompts/react-component.prompt.md) — React component anatomy, polymorphic `as` pattern, story template
- [packages/epicenter-styles/THEMING.md](packages/epicenter-styles/THEMING.md) — consumer theming guide: seeds, `theme.css`, recipes
- [interface-custom-properties-guide.md](interface-custom-properties-guide.md) — semantic surface layering (`--interface-bg`, `--interface-surface`, etc.)

## Commands

Run from repo root unless noted:

| Task | Command |
|---|---|
| Vue Storybook dev | `npm run storybook` (port 6006) |
| React Storybook dev | `npm run storybook:react` (port 6007, config dir `.storybook-react`) |
| Build styles | `cd packages/epicenter-styles && npm run build` |
| Watch styles build | `cd packages/epicenter-styles && npm run build:watch` |
| Lint all | `npm run lint` |
| Lint Vue SFCs only | `npm run lint:vue` |
| Lint SCSS | `cd packages/epicenter-styles && npm run lint` (stylelint) |
| VitePress docs dev | `cd docs && npm run docs:dev` |
| Install every workspace | `npm run install-all` |
| Publish locally via yalc | `npm run yalc:publish-all` |

There is **no unit test suite** — Storybook is the development and validation environment. When making UI changes, run the relevant Storybook and verify visually.

## Architecture

Multi-framework component library (not a typical npm workspace monorepo — each `packages/*` has its own `package.json` and `node_modules`, installed independently via `install-all`).

```
packages/
├── epicenter-styles/           # Source of truth for tokens + SCSS → compiled CSS
├── epicenter-components-vue/   # Vue 3 components (script setup + TS)
├── epicenter-components-react/ # React 18 components (TSX)
├── epicenter-icons/            # Shared icon sources: base.scss + icons.json (Storybook catalog)
├── epicenter-icons-vue/        # bin/generate.mjs; icons GENERATED from @hugeicons-pro — do not hand-edit
├── epicenter-icons-react/      # bin/generate.mjs; icons GENERATED from @hugeicons-pro — do not hand-edit
└── storybook-shared/           # Helpers shared between both Storybook instances
```

### Styles pipeline (`packages/epicenter-styles/scripts/build.mjs`)

1. Theme seeds in `tokens/theme.yaml` → generated `scss/theme/_seeds.scss` (do not edit), an unlayered `@property` preamble, and the consumer starter `dist/theme.css`
2. YAML tokens in `tokens/color/*.yaml` (HSL triplets like `red-500: 0 84% 60%`; themed pairs may use `neutral(430)`) →
3. Generated SCSS partials in `scss/color/` (generated, do not edit) →
4. Each layer group compiled and wrapped in cascade layers into `dist/epicenter-design-system.css` →
5. Also written to `static/` for the landing site

Themes use the CSS `light-dark()` function, toggled via `html.light-theme` / `html.dark-theme`. Brand theming is seed-based: consumers set `--primary-color`, `--neutral-color`, `--status-*-color` etc. in plain CSS and every ramp derives at runtime with `oklch(from …)` (see `scss/theme/_primary.scss`). There is no theming mixin. After editing any YAML file, run the styles build.

Component SCSS lives in `packages/epicenter-styles/scss/components/` as `_component-name.scss` (no `ep-` prefix on the filename) and must be registered in `_index.scss` via `@use`. Styles are **shared across Vue and React** — not duplicated inside each framework package. Vue SFCs carry **no `<style>` block at all**: scoped CSS compiles to `[data-v-hash]` selectors that consumers cannot override without `:deep()`.

### Framework parity

When changing a component, apply the change to **both** `epicenter-components-vue` and `epicenter-components-react`. Keep prop names, event signatures, and behavior aligned. The frameworks intentionally diverge on idiom only:

- Vue: `defineModel()` for v-model; named `<slot>`s; no `<style>` block
- React: controlled props + callbacks; `children` + specific `ReactNode` props (`iconLeft`, `iconRight`); no per-component SCSS — styles come from `epicenter-styles`

### Icons

The icon artwork is Hugeicons Pro Stroke Standard, licensed per seat and not redistributable, so it is never committed or published. `npm run icons:generate` (run by the root `postinstall`) compiles the licensed `@hugeicons-pro/core-stroke-standard` package into gitignored components in `epicenter-icons-vue/` and `epicenter-icons-react/` using each package's `bin/generate.mjs`; the icon packages publish only that generator and `base.scss`. Never hand-edit generated icons, and never widen those packages' `files` field. Each generator run also compares the artwork of the icons the repo uses with the committed `epicenter-icons.lock.json` (hashes only) and names any Hugeicons redrew; review those icons, then commit the updated lock. `@hugeicons-pro/core-stroke-standard` is pinned to an exact version so artwork only changes on a deliberate bump. Installing needs the Hugeicons license key in the npm user config. On Netlify, `NPM_CONFIG_USERCONFIG` points npm at `scripts/netlify.npmrc`, which reads `HUGEICONS_NPM_TOKEN` and `GITHUB_PACKAGES_TOKEN` from the environment so Netlify's own install stage, which runs before the build command, can authenticate. Import per-icon from the framework package: `@ericpitcock/epicenter-icons-vue/ArrowDown01`.

### Naming

- Component prefix: `Ep` (e.g. `EpButton`, `EpTable`)
- CSS: modified BEM — `.ep-button`, `.ep-button--large`, `.ep-button__icon`
- Component custom properties follow `--ep-<block>[-<part>][-<state>]-<property>` and are enforced by `npm run validate` in `packages/epicenter-styles`. The full contract is [NAMING.md](packages/epicenter-styles/NAMING.md) — read it before adding a property
- Every component must ship a story: `.stories.js` (Vue) or `.stories.tsx` (React) alongside the component

## File removal

If a file is tracked (`git ls-files <file>` returns it), use `git rm` — not plain `rm` — so the deletion is staged.
