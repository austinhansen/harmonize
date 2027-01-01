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

### Install it as an app

Harmonize is a progressive web app: on a phone, use **Add to Home Screen** (Safari's Share menu,
or Chrome's menu) and it opens full-screen with its own icon. It also opens without a connection;
totals wait until the server can be reached, and your entries are kept meanwhile. Browsers only
allow installing over HTTPS, so put it behind an HTTPS reverse proxy (or use
<http://localhost:4280> on the same computer).

### Link previews

Shared links show a title, description and picture in iMessage, WhatsApp, Slack, Discord and the
like. Those need the site's full address, which Harmonize fills in from the address each visitor
used (including `X-Forwarded-Host` and `X-Forwarded-Proto` from a reverse proxy). To fix it to one
address, set `HARMONIZE_PUBLIC_URL`, for example `https://harmonize.example.com`.

Every push to master also publishes the image to
`ghcr.io/austinhansen/harmonize` (see `deploy/docker-compose.example.yml`); CI checks formatting,
clippy and tests with the toolchain pinned in `rust-toolchain.toml`.

### iPhone and iPad app

`ios/` holds the App Store version: the same screens in a small Swift app, with original artwork
instead of the official art, and the scoring rules compiled to WebAssembly so it works with no
server. See [ios/README.md](ios/README.md) for building it and what's left to submit it.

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
- `static/manifest.webmanifest` and `static/sw.js`: installing as an app, and opening offline.
  A test checks that `sw.js` saves every file the page uses.
- `static/icons/`, `static/share.jpg`: app icons and the link-preview picture, made by
  `dev/icons/build.sh` from `static/icon.svg` and `dev/icons/`. `static/screenshots/` are shown
  when installing.
- `static/splash/`: iPhone and iPad launch images, one per screen size, made by
  `dev/splash/build.sh` from the loading screen at the top of `static/index.html`. After running
  it, paste `dev/splash/links.html` into `index.html` and update `LAUNCH_IMAGES` in
  `src/main.rs`; a test catches any mismatch.
- `static/assets/`: official Harmonies art from Libellud's press kit and wallpapers — the wordmark,
  the three scene wallpapers and the Crescendo cover art behind the player landscapes, and the
  animal cards. The website only; the app has its own.
- `static/local-scoring.js` and `wasm/`: the scoring rules as WebAssembly, for the app, which
  works out totals on the device. `wasm/` builds `src/scoring.rs` itself, so the rules exist once.
- `ios/`: the iPhone and iPad app, with its original art in `ios/art/` (drawn by `dev/art/`) and
  its App Store listing and screenshots in `ios/AppStore/`.
- `site/`: the app's public site at https://harmonize.austinhansen.io, with the privacy policy the
  App Store listing links to. `.github/workflows/pages.yml` publishes it to GitHub Pages.

Harmonize is a private, unofficial fan tool. Harmonies and its artwork belong to their publisher,
Libellud; the artwork in `static/assets/` comes from Libellud's official press kit and is used
here only for a personal site. The fonts, Grandstander and Figtree, are under the SIL Open Font
License (see `static/fonts`).
