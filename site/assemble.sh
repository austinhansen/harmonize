#!/bin/sh
# Puts together the public site (harmonize.austinhansen.io) in the folder given, from site/ and
# the app's own fonts, icon and original artwork. The Pages workflow runs this; so can you, to
# preview: site/assemble.sh /tmp/site && python3 -m http.server -d /tmp/site
set -e
out=${1:?usage: site/assemble.sh <folder>}
repo=$(cd "$(dirname "$0")/.." && pwd)
rm -rf "$out" && mkdir -p "$out/fonts" "$out/art"
cp -R "$repo/site/." "$out/"
rm "$out/assemble.sh"
cp "$repo"/static/fonts/*.woff2 "$out/fonts/"
cp "$repo/ios/art/sky-0.webp" "$out/art/"
cp "$repo/static/icons/icon-512.png" "$repo/static/icons/apple-touch-icon.png" "$out/"
