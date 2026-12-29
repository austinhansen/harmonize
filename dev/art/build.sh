#!/bin/sh
# Draws Harmonize's own artwork into ios/art/, for the App Store version in place of the game's
# official art. The pictures are drawn by dev/art/draw.mjs and photographed with headless Chrome.
# Needs Node, Google Chrome and ImageMagick (brew install imagemagick).
set -e
cd "$(dirname "$0")/../.."
chrome=${CHROME:-"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"}
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir -p ios/art
node dev/art/draw.mjs "$tmp" | while read -r name w h; do
  # Headless Chrome won't make a small window, so draw in the corner of a big one and crop.
  "$chrome" --headless --disable-gpu --hide-scrollbars --allow-file-access-from-files \
    --default-background-color=00000000 --window-size="$((w + 600)),$((h + 600))" \
    --screenshot="$tmp/$name.png" "file://$tmp/$name.html" 2>/dev/null
  magick "$tmp/$name.png" -crop "${w}x${h}+0+0" +repage -strip -quality 84 "ios/art/$name.webp"
done
ls -l ios/art
