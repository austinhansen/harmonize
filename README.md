# Harmonize

An end-of-game score calculator for the board game Harmonies, for 2 to 4 players. Each player's
scores grow a paper-cut landscape as they're entered.

It handles both sides of the personal boards (river or islands), animal cards, optional Nature's
Spirit cards, and the animal cube tie-break. Entries are saved in the browser, so a locked phone
or a reload loses nothing. The server stores nothing.

## Run it

    docker compose up -d --build

Open <http://localhost:4280>, or use this computer's address from a phone on the same network.
Set `HARMONIZE_PORT` to use another port.

Every push to master also publishes the image to
`ghcr.io/austinhansen/harmonize` (see `deploy/docker-compose.example.yml`); CI checks formatting,
clippy and tests with the toolchain pinned in `rust-toolchain.toml`.

## Work on it

Any of these rebuilds and restarts on save, at the same address:

- **VS Code or another dev container tool:** reopen the folder in its container, then run
  `dev/watch.sh`.
- **Just Docker:** `docker compose -f dev/compose.yaml up --build`

With Rust installed, `cargo run` and `cargo test` work too.

## Where things are

- `src/scoring.rs`: all the scoring rules, with tests. The page sends what's on the table to
  `POST /api/score` and shows the answer.
- `src/main.rs`: the web server. Everything in `static/` is built into the binary.
- `static/scene.js`: the landscapes, drawn in code over the game's own artwork.
- `static/fireworks.js`: the fireworks on the results page.
- `static/assets/`: official Harmonies art from Libellud's press kit and wallpapers — the wordmark,
  the three scene wallpapers and the Crescendo cover art behind the player landscapes, and the
  animal cards.

Harmonize is a private, unofficial fan tool. Harmonies and its artwork belong to their publisher,
Libellud; the artwork in `static/assets/` comes from Libellud's official press kit and is used
here only for a personal site. The fonts, Grandstander and Figtree, are under the SIL Open Font
License (see `static/fonts`).
