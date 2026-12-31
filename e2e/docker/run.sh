#!/bin/sh
set -eu

# work in a disposable copy, so dependencies and build output of the host stay isolated.
workdir=$(mktemp -d)
tar -C /source \
  --exclude=./.git \
  --exclude=./node_modules \
  --exclude=./.pnpm-store \
  --exclude=./.astro \
  --exclude=./.content \
  --exclude=./dist \
  --exclude=./playwright-report \
  --exclude=./test-results \
  --exclude=./e2e/snapshots \
  -cf - . | tar -C "$workdir" -xf -

cd "$workdir"
ln -s /snapshots e2e/snapshots
# node.js is provided by the docker image.
pnpm install --frozen-lockfile --no-runtime

# reuse optimized images, and downloaded fonts.
mkdir -p node_modules/.astro
rm -rf node_modules/.astro/assets node_modules/.astro/fonts
ln -s /astro-assets node_modules/.astro/assets
ln -s /astro-fonts node_modules/.astro/fonts

export PLAYWRIGHT_HTML_OUTPUT_DIR=/playwright-report/html
exec pnpm run test:e2e --output=/test-results/artifacts "$@"
