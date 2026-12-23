# Wildtally

An end-of-game score calculator for the board game Harmonies, for 2 to 4 players. Each player's
scores grow a paper-cut landscape as they're entered.

It handles both sides of the personal boards (river or islands), animal cards, optional Nature's
Spirit cards, and the animal cube tie-break. Entries are saved in the browser, so a locked phone
or a reload loses nothing. The server stores nothing.

## Run it

    docker compose up -d --build

Open <http://localhost:4280>, or use this computer's address from a phone on the same network.
Set `WILDTALLY_PORT` to use another port.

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
- `static/scene.js`: the illustrations, drawn in code.

Wildtally is an unofficial fan tool. Harmonies belongs to its publisher, Libellud; none of its
artwork is used here. The fonts, Grandstander and Figtree, are under the SIL Open Font License
(see `static/fonts`).
