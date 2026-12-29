#!/bin/sh
# Puts together the app's web content in ios/build/Web: the website's page and code from static/,
# with Harmonize's own artwork (ios/art/) in place of the game's official art, and the scoring
# rules compiled to WebAssembly (wasm/), since the app has no server. Xcode runs this before
# each build.
set -e
cd "$(dirname "$0")/.."
# Xcode runs scripts with a bare PATH.
export PATH="$HOME/.cargo/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"

rustup target list --installed | grep -q wasm32-unknown-unknown || rustup target add wasm32-unknown-unknown
cargo build --quiet --release --locked --manifest-path wasm/Cargo.toml --target wasm32-unknown-unknown

out=ios/build/Web
rm -rf "$out"
mkdir -p "$out/assets"
cp static/app.css static/app.js static/scene.js static/fireworks.js static/local-scoring.js static/icon.svg "$out/"
cp -R static/fonts "$out/fonts"
cp ios/art/*.webp "$out/assets/"
cp wasm/target/wasm32-unknown-unknown/release/harmonize_scoring.wasm "$out/score.wasm"

# The page, for the app: scores on the device, no zooming or text selection like a web page,
# the loading screen centred to match the app's launch screen, and nothing that only a website
# uses (installing, launch images, link previews have no address to point to).
sed -e 's|<html lang="en">|<html lang="en" data-scoring="local">|' -e 's|<title>.*</title>|<title>Harmonize</title>|' \
    -e 's|initial-scale=1, viewport-fit=cover|initial-scale=1, maximum-scale=1, viewport-fit=cover|' \
    -e '/^<link rel="manifest"/d' -e '/^<link rel="apple-touch-/d' -e '/^<link rel="icon" href="\/icons\//d' \
    -e '/^<!-- iPhone and iPad launch images/d' -e '/^<link rel="canonical"/d' \
    -e '/^<!-- Link previews/,/^<\/script>$/d' \
    -e 's|</head>|<style>#splash { padding-bottom: 0; } body { -webkit-user-select: none; -webkit-touch-callout: none; } input { -webkit-user-select: text; }</style>\n</head>|' \
    static/index.html > "$out/index.html"

# A comment left open by the edits above would hide the rest of the page.
opened=$(grep -o '<!--' "$out/index.html" | wc -l)
closed=$(grep -o -- '-->' "$out/index.html" | wc -l)
[ "$opened" -eq "$closed" ] || { echo "error: $out/index.html has an unclosed comment" >&2; exit 1; }
grep -q '<main id="app">' "$out/index.html" || { echo "error: $out/index.html lost its page" >&2; exit 1; }
