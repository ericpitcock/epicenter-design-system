#!/usr/bin/env bash
# Make sure npm can reach GitHub Packages for the @ericpitcock scope and
# Hugeicons' registry for @hugeicons-pro, then get
# out of the way. Safe to run anywhere: CI, a developer machine, the test server.
#
# Why this exists rather than an _authToken in a project .npmrc:
#
# npm resolves project config from the current directory only — it does not walk
# up — so the build scripts, which `cd packages/<pkg> && npm install`, never see
# the repo root's config. The previous fix was a .npmrc per package carrying
# `_authToken=${VITE_APP_GITHUB_TOKEN}`. That worked in CI and broke every
# developer machine: with the variable unset the substitution resolves to an
# empty string, and an empty token in project config outranks the real one in
# ~/.npmrc, so publish and install both 401. Writing to the USER config instead
# fixes that — it is read from any working directory, so one call covers every
# `cd` a build makes.
#
# The three cases, in order:
#   1. Token in the environment (CI)      -> write it to the user config.
#   2. No token, but auth already works   -> leave the developer's setup alone.
#   3. No token and no working auth       -> fail loudly, before a confusing 401.
set -euo pipefail

# On Netlify, NPM_CONFIG_USERCONFIG points at scripts/netlify.npmrc, which reads
# both tokens from the environment. That is what authenticates Netlify's own
# install stage, which runs before this script. Writing here would put the raw
# tokens into that tracked file, so only check the variables are there.
if [ -n "${NPM_CONFIG_USERCONFIG:-}" ]; then
  missing=""
  [ -n "${VITE_APP_GITHUB_TOKEN:-}" ] || missing="$missing VITE_APP_GITHUB_TOKEN"
  [ -n "${HUGEICONS_NPM_TOKEN:-}" ] || missing="$missing HUGEICONS_NPM_TOKEN"
  if [ -n "$missing" ]; then
    echo "ci-npm-auth: NPM_CONFIG_USERCONFIG is set, but these are not:$missing" >&2
    exit 1
  fi
  echo "ci-npm-auth: using $NPM_CONFIG_USERCONFIG, tokens come from the environment"
  exit 0
fi

# Hugeicons Pro, the source of the icon artwork, is licensed per seat and lives
# on Hugeicons' own registry. Same pattern: a token in the environment (CI) is
# written to the user config; otherwise the developer's own config must have one.
#
# The check asks the registry rather than reading the key: npm refuses to print
# an _authToken ("option is protected"), so `npm config get` can't tell a set
# key from a missing one, and a lookup also catches an expired key.
HUGEICONS_REGISTRY="https://npm.hugeicons.com/"

if [ -n "${HUGEICONS_NPM_TOKEN:-}" ]; then
  npm config set @hugeicons-pro:registry="$HUGEICONS_REGISTRY"
  npm config set "//npm.hugeicons.com/:_authToken=${HUGEICONS_NPM_TOKEN}"
  echo "ci-npm-auth: npm user config has the Hugeicons Pro license key"
elif npm view @hugeicons-pro/core-stroke-standard name --registry="$HUGEICONS_REGISTRY" >/dev/null 2>&1; then
  echo "ci-npm-auth: HUGEICONS_NPM_TOKEN unset, but the existing Hugeicons Pro key works — leaving it alone"
else
  echo "ci-npm-auth: no Hugeicons Pro license key found" >&2
  echo "  @hugeicons-pro/core-stroke-standard will 401, and no icons can be generated." >&2
  echo "  CI: set HUGEICONS_NPM_TOKEN (Netlify UI, or the deploy hook's exports)." >&2
  echo "  Local: npm config set //npm.hugeicons.com/:_authToken=<license key>" >&2
  exit 1
fi

REGISTRY="https://npm.pkg.github.com/"

if [ -n "${VITE_APP_GITHUB_TOKEN:-}" ]; then
  npm config set @ericpitcock:registry="$REGISTRY"
  npm config set "//npm.pkg.github.com/:_authToken=${VITE_APP_GITHUB_TOKEN}"
  echo "ci-npm-auth: npm user config points at GitHub Packages for @ericpitcock"
  exit 0
fi

if npm whoami --registry="$REGISTRY" >/dev/null 2>&1; then
  echo "ci-npm-auth: VITE_APP_GITHUB_TOKEN unset, but existing npm auth works — leaving it alone"
  exit 0
fi

echo "ci-npm-auth: cannot authenticate to $REGISTRY" >&2
echo "  Every @ericpitcock package will 401." >&2
echo "  CI: set VITE_APP_GITHUB_TOKEN (Netlify UI, or the deploy hook's exports)." >&2
echo "  Local: put a token with read:packages in ~/.npmrc, e.g." >&2
echo "    npm config set //npm.pkg.github.com/:_authToken=<token>" >&2
exit 1
