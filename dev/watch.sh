#!/bin/sh
# Runs Wildtally and restarts it whenever the code or the page changes.
cd "$(dirname "$0")/.." || exit 1
# --poll: file events from a macOS or Windows folder don't always reach the container.
exec watchexec --restart --poll 500ms --watch src --watch static --watch Cargo.toml -- cargo run
