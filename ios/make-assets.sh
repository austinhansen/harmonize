#!/bin/sh
# Makes the app icon and the launch-screen picture in Harmonize/Assets.xcassets. The icon comes
# from dev/icons/full.svg; the launch picture is the loading screen at the top of
# static/index.html, so the app's launch screen turns seamlessly into it.
# Needs rsvg-convert and ImageMagick (brew install librsvg imagemagick) and Google Chrome.
set -e
cd "$(dirname "$0")/.."
chrome=${CHROME:-"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"}
assets=ios/Harmonize/Assets.xcassets
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

# App Store icons are square and opaque; iOS rounds the corners.
rsvg-convert -w 1024 -h 1024 dev/icons/full.svg | magick - -background '#e3c56a' -alpha remove -alpha off "$assets/AppIcon.appiconset/icon-1024.png"

# The loading screen's icon, name and dots, still, centred in a 260x240pt box.
{
  echo "<!doctype html><meta charset=utf-8><style>"
  echo "@font-face { font-family: Grandstander; src: url('file://$PWD/static/fonts/grandstander.woff2'); font-weight: 100 900; }"
  echo "html, body { margin: 0; background: transparent !important; } #splash *, #splash *::before, #splash *::after { animation: none !important; }"
  echo "#splash i span, #splash i::before, #splash i::after { opacity: .55; }"
  echo "</style>"
  sed -n '/^<style>$/,/^<\/style>$/p' static/index.html
  sed -n '/^<div id="splash"/,/^<\/div>$/p' static/index.html
  echo "<style>#splash { right: auto; bottom: auto; width: 260px; height: 240px; padding: 0; background: transparent !important; }</style>"
} > "$tmp/logo.html"
for r in 1 2 3; do
  "$chrome" --headless --disable-gpu --hide-scrollbars --allow-file-access-from-files \
    --default-background-color=00000000 --force-device-scale-factor=$r --window-size=860,840 \
    --screenshot="$tmp/logo.png" "file://$tmp/logo.html" 2>/dev/null
  suffix=$([ $r = 1 ] && echo "" || echo "@${r}x")
  magick "$tmp/logo.png" -crop "$((260 * r))x$((240 * r))+0+0" +repage -strip "$assets/LaunchLogo.imageset/launch-logo$suffix.png"
done
