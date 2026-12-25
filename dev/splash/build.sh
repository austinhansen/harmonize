#!/bin/sh
# Makes the iPhone and iPad launch images in static/splash/ from the launch screen in
# static/index.html, so the app opens on the same picture it then shows while loading.
# iOS only uses a launch image whose size exactly matches the device, hence one per screen size.
# Needs Google Chrome and ImageMagick (brew install imagemagick).
set -e
cd "$(dirname "$0")/../.."
chrome=${CHROME:-"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"}
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

# The launch screen's style and markup, still, with the font loaded from disk.
{
  echo "<!doctype html><meta charset=utf-8><style>"
  echo "@font-face { font-family: Grandstander; src: url('file://$PWD/static/fonts/grandstander.woff2'); font-weight: 100 900; }"
  echo "body { margin: 0; } #splash *, #splash *::before, #splash *::after { animation: none !important; }"
  echo "#splash i span, #splash i::before, #splash i::after { opacity: .55; }"
  echo "</style>"
  sed -n '/^<style>$/,/^<\/style>$/p' static/index.html
  sed -n '/^<div id="splash"/,/^<\/div>$/p' static/index.html
} > "$tmp/splash.html"

mkdir -p static/splash
rm -f static/splash/*.png
links=""
# CSS width, height and pixel ratio of each screen size, portrait.
while read -r w h r; do
  for o in portrait landscape; do
    if [ $o = portrait ]; then vw=$w vh=$h; else vw=$h vh=$w; fi
    # Phones open in portrait; only iPads (2x, 744pt wide and up) get landscape images.
    if [ $o = landscape ] && { [ "$r" = 3 ] || [ "$w" -lt 744 ]; }; then continue; fi
    name="$((vw * r))x$((vh * r)).png"
    # Headless Chrome won't make a window narrower than about 500px, so the screen is drawn at
    # its exact size in the corner of a bigger window, then cropped.
    sed "s|</style>|#splash { right: auto; bottom: auto; width: ${vw}px; height: ${vh}px; }</style>|" \
      "$tmp/splash.html" > "$tmp/one.html"
    "$chrome" --headless --disable-gpu --hide-scrollbars --allow-file-access-from-files \
      --force-device-scale-factor="$r" --window-size="$((vw + 600)),$((vh + 600))" \
      --screenshot="$tmp/$name" "file://$tmp/one.html" 2>/dev/null
    magick "$tmp/$name" -crop "$((vw * r))x$((vh * r))+0+0" +repage -strip -colors 128 PNG8:"static/splash/$name"
    links="$links<link rel=\"apple-touch-startup-image\" href=\"/splash/$name\" media=\"(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: $r) and (orientation: $o)\">
"
  done
done <<'SIZES'
440 956 3
402 874 3
420 912 3
430 932 3
393 852 3
428 926 3
390 844 3
414 896 3
375 812 3
360 780 3
414 896 2
375 667 2
1032 1376 2
1024 1366 2
834 1210 2
834 1194 2
820 1180 2
810 1080 2
768 1024 2
744 1133 2
SIZES

printf "%s" "$links" > dev/splash/links.html
echo "Made $(ls static/splash | wc -l | tr -d ' ') launch images; their <link> tags are in dev/splash/links.html."
