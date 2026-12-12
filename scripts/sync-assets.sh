#!/usr/bin/env sh
# Regenerates the assets listed in assets.yaml with the assetgen image pinned there.
# Copied from github.com/BPL-v2/assetgen/blob/main/scripts/sync-assets.sh
#
#   scripts/sync-assets.sh                 sync every target
#   scripts/sync-assets.sh sync trees      sync one target
#   scripts/sync-assets.sh check           report drift, exit 1 if any
#
# ASSETGEN_IMAGE overrides the image (e.g. a local build); ASSETGEN_CACHE the download cache.
set -eu
cd "$(dirname "$0")/.."

version=$(sed -n 's/^version:[[:space:]]*//p' assets.yaml | tr -d '"'"'"' ')
image=${ASSETGEN_IMAGE:-ghcr.io/bpl-v2/assetgen:${version:?assets.yaml has no version}}
cache=${ASSETGEN_CACHE:-${XDG_CACHE_HOME:-$HOME/.cache}/assetgen}
mkdir -p "$cache"

[ $# -eq 0 ] && set -- sync
exec docker run --rm --user "$(id -u):$(id -g)" \
  -v "$PWD:/work" -v "$cache:/cache" \
  "$image" "$@"
