# Epicenter Icons — Shared Sources

Not published (`"private": true`). It holds the two files the icon packages
share:

- **`base.scss`** — the `.ep-icon` styles and the `--ep-icon-*` contract. This
  is the source of truth; `npm run icons:generate` copies it into
  `epicenter-icons-vue` and `epicenter-icons-react`.
- **`icons.json`** — names, tags and categories that the Storybook icon
  browsers search. It holds no artwork.

## Where the artwork comes from

The icons are Hugeicons Pro **Stroke Standard**, which is licensed per seat and
may not be redistributed. So nothing in this repo or in the published packages
contains icon artwork. Instead, each framework package ships a generator that
compiles the licensed `@hugeicons-pro/core-stroke-standard` package into
Epicenter components wherever it is installed:

- [`epicenter-icons-vue/bin/generate.mjs`](../epicenter-icons-vue/bin/generate.mjs)
- [`epicenter-icons-react/bin/generate.mjs`](../epicenter-icons-react/bin/generate.mjs)

In this repo, the root `postinstall` runs `npm run icons:generate`, which copies
`base.scss` and runs both generators into `packages/epicenter-icons-*`. The
output is gitignored.

The Pro package installs from `npm.hugeicons.com` with your license key in the
user npm config (`scripts/ci-npm-auth.sh` writes it from `HUGEICONS_NPM_TOKEN`
in CI):

```bash
npm config set //npm.hugeicons.com/:_authToken=<license key>
```

## Names

Components take Hugeicons' name without the `Icon` suffix
(`ArrowRight01Icon` → `ArrowRight01`). Names from the old CDN pipeline that
Hugeicons has since changed (`Num3dMove`, `Sorting19`, ...) are generated as
aliases of the current icon, listed in `LEGACY_NAMES` in each generator.
