#!/bin/sh
# Makes the App Store's optional "header and search results" images, the savanna with the four
# animals, into ios/AppStore/: header.png (3840×1646, 21:9) and search.png (3840×2560, 3:2).
# Needs Node, Google Chrome and ImageMagick.
set -e
cd "$(dirname "$0")/../.."
chrome=${CHROME:-"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"}
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
node dev/art/draw.mjs "$tmp" >/dev/null
node dev/art/store.mjs "$tmp"
shoot() { # page scale out crop
  "$chrome" --headless --disable-gpu --hide-scrollbars --allow-file-access-from-files --window-size=1920,1080 \
    --force-device-scale-factor="$2" --screenshot="$tmp/$1.png" "file://$tmp/$1.html" 2>/dev/null
  magick "$tmp/$1.png" -crop "$4" +repage -alpha off -strip "ios/AppStore/$3"
}
shoot header 2 header.png 3840x1646+0+514
shoot search 2.370371 search.png 3840x2560+356+0
identify ios/AppStore/header.png ios/AppStore/search.png
