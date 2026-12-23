#!/bin/sh
# Rebuilds the PNG icons and the link-preview picture in static/ from their sources.
# Needs rsvg-convert (librsvg) and ImageMagick: brew install librsvg imagemagick
set -e
cd "$(dirname "$0")/../.."
out=static/icons
rsvg-convert -w 192 -h 192 static/icon.svg -o $out/icon-192.png
rsvg-convert -w 512 -h 512 static/icon.svg -o $out/icon-512.png
rsvg-convert -w 512 -h 512 dev/icons/maskable.svg -o $out/maskable-512.png
rsvg-convert -w 180 -h 180 dev/icons/full.svg -o $out/apple-touch-icon.png
# Link previews are 1.91:1. Keep the top of the art, where the game's name is.
magick static/assets/sky-0.webp -resize 1200x -gravity north -extent 1200x630 -strip -quality 84 static/share.jpg
