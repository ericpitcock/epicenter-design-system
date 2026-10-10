---
name: publish-packages
description: Publish the Epicenter Design System packages (@ericpitcock/epicenter-styles, -components-vue, -components-react, -icons-vue, -icons-react) to GitHub Packages. Use whenever the user wants to cut a release, publish or republish one or more packages, bump versions, push builds to the local yalc store for testing, or debug a failed publish — including phrasings like "publish the library", "release a new version", "ship this to npm", "bump and publish", "yalc publish", "update the design system packages", or "why did npm publish 401/403".
---

# Publishing the Epicenter Design System

Five packages publish. Everything below assumes the repo root
`/Users/ericpitcock/Documents/www/epicenter-design-system`.

## The one thing that will bite you first: auth

The scope resolves to **GitHub Packages, not npmjs.org**. Root `.npmrc` (tracked):

```
//npm.pkg.github.com/:_authToken=${VITE_APP_GITHUB_TOKEN}
@ericpitcock:registry=https://npm.pkg.github.com/
```

`VITE_APP_GITHUB_TOKEN` is exported from `~/.zprofile` and `~/.zshrc`. A
**non-interactive shell does not load those**, so npm expands the variable to an
empty string and every registry call fails with 401/403 — even though the token
is perfectly valid. Wrap every npm command that touches the registry:

```bash
zsh -c '. ~/.zprofile && npm whoami --registry=https://npm.pkg.github.com/'
```

That should print `ericpitcock`. Run it as a preflight before anything else. Do
not "fix" this by editing `.npmrc` or pasting a token anywhere — the file is
tracked, and the env var indirection is deliberate (Netlify supplies it in CI).

## What publishes

| Package | Path | Build? | Notes |
|---|---|---|---|
| `@ericpitcock/epicenter-styles` | `packages/epicenter-styles` | yes | `dist/` is git-tracked |
| `@ericpitcock/epicenter-components-vue` | `packages/epicenter-components-vue` | yes | `dist/` is gitignored |
| `@ericpitcock/epicenter-components-react` | `packages/epicenter-components-react` | yes | `dist/` is gitignored |
| `@ericpitcock/epicenter-icons-vue` | `packages/epicenter-icons-vue` | no | generator + `base.scss`, **no artwork** |
| `@ericpitcock/epicenter-icons-react` | `packages/epicenter-icons-react` | no | generator + `base.scss`, **no artwork** |

**Does not publish:** `packages/epicenter-icons` (`private: true` — it holds the
shared `base.scss` and `icons.json`) and the repo root (`private: true`).

No package depends on another through npm, so publish order is cosmetic. Use
styles → icons-vue → icons-react → components-vue → components-react.

## Version policy

All five move in lockstep to the same version. Prereleases use a numeric
identifier (`2.0.0-beta.1`, not `2.0.0-beta`) so the next one is a clean
increment.

- Prerelease → `npm publish --tag beta`
- Stable → `npm publish` (no tag)

**`--tag beta` is mandatory for prereleases.** npm assigns the `latest` dist-tag
to every publish unless a tag is given, prerelease or not. Without it a beta
becomes the default install for everyone.

Versions are **one-way** — GitHub Packages rejects republishing a version that
already exists (`EPUBLISHCONFLICT`). If you burn `2.0.0-beta.1`, the next
attempt is `2.0.0-beta.2`. This is why the yalc gate below exists.

Check what is already taken before choosing a number:

```bash
zsh -c '. ~/.zprofile && npm view @ericpitcock/epicenter-styles versions --registry=https://npm.pkg.github.com/'
```

## Builds, and the stale-dist trap

`epicenter-styles`, `epicenter-components-vue` and `epicenter-components-react`
all have a `build` script and a `prepublishOnly: npm run build`, so `npm publish`
and `yalc publish` rebuild automatically. Do not remove those — before they
existed it was entirely possible to publish a `dist/` from days ago.

Both component builds are real Vite library builds that emit `.mjs` plus `.d.ts`
(`vue-tsc` for Vue, `tsc` for React) and end with `scripts/verify-dist.mjs`. That
verifier is the gate that used to be `build-storybook` resolving to `dist/`: it
fails on leaked source, a missing declaration, a `.d.ts` still naming a `.vue`
file, an inlined dependency stylesheet, or an `exports` path that resolves to
nothing. A type error now fails the build instead of shipping silently.

The Vue build still regenerates `src/components/index.ts` by globbing every
`.vue` file and deriving the export name from the **filename**. Renaming a
component's export means renaming its file and rebuilding — never hand-edit that
index, it carries a "do not edit directly" header.

## The icon packages ship no artwork

The icons are Hugeicons Pro Stroke Standard: licensed per seat, not
redistributable. So `epicenter-icons-vue` and `epicenter-icons-react` publish
only `bin/generate.mjs`, `bin/fingerprints.mjs`, `base.scss`, `README.md` and
`package.json`; consumers
install `@hugeicons-pro/core-stroke-standard` under their own license and run
the generator. The `files` whitelist is what keeps the ~12,000 generated files
in `packages/epicenter-icons-*` (from the root `postinstall`) out of the
tarball. **Never widen `files` to `*.js`, `*.jsx` or `*.d.ts`.**

Before publishing either icon package, confirm the tarball:

```bash
cd packages/epicenter-icons-vue && npm pack --dry-run
```

It must list exactly five files. Anything more means artwork would ship.
`bin/fingerprints.mjs` must be identical in both icon packages.

`base.scss` in those packages is a gitignored copy of
`packages/epicenter-icons/base.scss`. `npm run icons:generate` at the root
refreshes it, so run that before publishing if `base.scss` changed.

## Preflight

There is **no unit test suite** — Storybook is the validation environment.

1. Auth: `npm whoami` per the top section.
2. Lint: `npm run lint` at the root.
3. Build: happens via `prepublishOnly`, but run it explicitly if you want to
   inspect output first.
4. Tarball contents — run in each of the five package dirs:
   ```bash
   npm pack --dry-run
   ```
   Expect: styles → `dist/` only; both component packages → `dist/` only, with
   **no `.vue`/`.tsx` source and no `.stories.*`**; icon packages → exactly 5
   files (`README.md`, `base.scss`, `bin/generate.mjs`, `bin/fingerprints.mjs`,
   `package.json`), never any icon artwork.
5. Visual: `npm run storybook` (Vue, :6006) / `npm run storybook:react` (:6007)
   and look at whatever changed.

## The yalc gate — do not skip

Registry versions cannot be reused, so local link-testing is the only cheap
place to catch a bad artifact. **Bump versions first**, so the yalc store holds
the exact versions that will be published, then:

```bash
npm run yalc:publish-all
```

That builds styles and components-vue on the way through and pushes all five
into `~/.yalc`. In the consuming project:

```bash
yalc update
```

(`yalc add @ericpitcock/epicenter-components-vue` if it is not linked yet, or
`yalc publish --push` from a package dir to propagate into every linked project
at once.)

yalc copies using the same `files`/packing rules as npm, so what lands in
`~/.yalc` is a faithful preview of the published tarball. If an import resolves
under yalc, it resolves after publish.

**Stop here and get human sign-off before publishing.** Nothing is committed and
nothing is on the registry at this point, so anything found now is free to fix.

## Publish

After sign-off, from each package dir in order:

```bash
zsh -c '. ~/.zprofile && npm publish --tag beta'
```

Then verify each one:

```bash
zsh -c '. ~/.zprofile && npm view @ericpitcock/epicenter-components-vue dist-tags --registry=https://npm.pkg.github.com/'
```

**`npm view` lies here.** Bare `npm view <pkg>` prints *nothing at all* for a
package whose only releases are prereleases — it resolves `latest` first, and
there isn't one. That is not a failed publish. Ask the registry directly:

```bash
zsh -c '. ~/.zprofile && curl -s -H "Authorization: Bearer $VITE_APP_GITHUB_TOKEN" \
  "https://npm.pkg.github.com/@ericpitcock%2fepicenter-components-vue" \
  | node -e "let d=\"\";process.stdin.on(\"data\",c=>d+=c).on(\"end\",()=>{const j=JSON.parse(d);console.log(Object.keys(j.versions),j[\"dist-tags\"])})"'
```

**A first publish under `--tag beta` gets no `latest` tag.** Consequence: bare
`npm install @ericpitcock/epicenter-components-vue` fails outright — consumers
must write `@beta`. If a package's first-ever release is a prerelease and you
want plain installs to work, set the tag explicitly:

```bash
zsh -c '. ~/.zprofile && npm dist-tag add @ericpitcock/epicenter-components-vue@2.0.0-beta.1 latest'
```

Final smoke test, in a scratch dir outside the repo. **`--min-release-age=0` is
required** — `~/.npmrc` sets `min-release-age=3`, so npm refuses to install
anything published in the last three days and reports it as
`ENOVERSIONS: No versions available` or `ETARGET: No matching version … with a
date before <date>`. That looks exactly like a broken publish and is not one:

```bash
zsh -c '. ~/.zprofile && npm install --min-release-age=0 @ericpitcock/epicenter-components-vue@beta'
```

## Commits and tags

Keep the release legible as three commits, matching the repo's short lowercase
style: the feature work, the publish/config changes, then a bare version-bump
commit. Tag the bump commit `v<version>`.

Only push when asked. `master` tracks `pserver/master` (the local test server),
with `origin` on GitHub — pushing to the wrong one is easy.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `401 unauthenticated` / `403 Forbidden` on any registry call | shell didn't load `~/.zprofile`, so `VITE_APP_GITHUB_TOKEN` expanded empty | wrap the command in `zsh -c '. ~/.zprofile && …'` |
| `403` that persists with the profile sourced | PAT expired or missing `write:packages` | regenerate the PAT on GitHub, update `~/.zprofile` and `~/.zshrc` |
| `EPUBLISHCONFLICT` | that version already exists on the registry | bump to the next version; you cannot overwrite |
| `404 Not Found` on publish | missing/mismatched `repository` field, or scope not routed to GitHub Packages | every package needs `repository` pointing at `github.com/ericpitcock/epicenter-design-system`; `publishConfig.registry` should be `https://npm.pkg.github.com/` |
| Tarball missing files | `files` field too narrow, or a build didn't run | check `npm pack --dry-run` and the `files` array |
| Tarball has `storybook/`, `tsconfig.json`, stray junk | `files` field absent | add one; every publishable package should have `files` |
| Icon package tarball lists thousands of files | `files` was widened to include generated output | restore `files` to `bin`, `base.scss`, `README.md`; generated icons must never publish |
| `401` from `npm.hugeicons.com` | no Hugeicons Pro license key in the npm user config | `npm config set //npm.hugeicons.com/:_authToken=<license key>`; CI uses `HUGEICONS_NPM_TOKEN` |
| A renamed component still exports under the old name | `src/components/index.ts` is generated from filenames | rename the `.vue` file itself, then rebuild |
| `ENOVERSIONS` / `ETARGET … with a date before <date>` right after a successful publish | `min-release-age=3` in `~/.npmrc` blocks anything published in the last 3 days | add `--min-release-age=0` to the verifying install; the publish is fine |
| Optional peers (`d3`, `highcharts`, `mapbox-gl`, `shiki`, `flatpickr`) install anyway | GitHub Packages strips `peerDependenciesMeta`, `exports`, `sideEffects` and `type` from the packument; npm resolves peers from the packument, so `optional: true` is invisible to it | not fixable from here. Note that only *peer resolution* is affected — `exports`/`sideEffects` are read from the installed tarball, which is intact |
| A `file:`-installed tarball omits the optional peers but a registry install pulls them in | `file:` deps read `peerDependenciesMeta` straight from the tarball; registry installs read the packument | test optional-peer behaviour against the **registry**, never `file:` — `file:` gives a false negative |
| `npm view <pkg>` prints nothing, exit code 0 | the package has no `latest` tag (prerelease-only), and bare `npm view` resolves `latest` | query the packument with curl, or `npm view <pkg>@beta` |
| Bare `npm install <pkg>` fails but `<pkg>@beta` works | no `latest` dist-tag — expected for a package whose only release is a prerelease | `npm dist-tag add <pkg>@<version> latest` if plain installs should work |
