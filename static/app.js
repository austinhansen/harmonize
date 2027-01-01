import { celebrate, stopFireworks } from '/fireworks.js';
import { SKIES, bird, critter, field, house, icon, island, mountain, river, scene, spirit, tree } from '/scene.js';

const app = document.getElementById('app');
const offline = document.getElementById('offline');
const KEY = 'harmonize';
const OLD_KEY = 'wildtally'; // the app's first name: picks up scores saved before the rename

const blankScores = () => ({ trees: [0, 0, 0], mountains: [0, 0, 0], fields: 0, buildings: 0, river: 0, islands: 1, animals: [], spirit: 0, cubes: null });
const blankPlayer = () => ({ name: '', ...blankScores() });

// Four seats are always kept, so dropping to two players and back loses nothing.
let state = { view: 'setup', count: 2, active: 0, side: 'A', spirits: false, players: [0, 1, 2, 3].map(blankPlayer) };
try {
  const saved = JSON.parse(localStorage.getItem(KEY) ?? localStorage.getItem(OLD_KEY));
  if (saved?.players?.length === 4) state = { ...state, ...saved, players: saved.players.map((p) => ({ ...blankPlayer(), ...p })) };
  // A game left on the results screen is finished: open on a fresh setup screen, keeping only the
  // table's choices (player count, board side, spirit cards), not the players or their scores. (The
  // app's screenshots and tests open on a seeded game, marked by sessionStorage.demo, and keep it.)
  if (state.view === 'results' && !sessionStorage.demo) state = { ...state, view: 'setup', active: 0, players: [0, 1, 2, 3].map(blankPlayer) };
} catch { /* unreadable or blocked storage: start fresh */ }

let results = null;
const seen = new Set();

const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ } };
const esc = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const playing = () => state.players.slice(0, state.count);
const nameOf = (i) => state.players[i].name.trim() || `Player ${i + 1}`;
const hasScores = () => playing().some((p) => JSON.stringify({ ...p, name: '' }) !== JSON.stringify(blankPlayer()));
const points = (n) => `${n} ${n === 1 ? 'point' : 'points'}`;
const listOf = (names) => names.length < 3 ? names.join(' and ') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;

/* ---------- scores, from the server ---------- */

let latest = 0;
let retry;
// The website asks its server for totals; the App Store version, marked `data-scoring="local"`,
// works them out on the device.
const localScoring = document.documentElement.dataset.scoring === 'local' ? import('/local-scoring.js') : null;

async function score(game) {
  if (localScoring) return (await localScoring).score(game);
  const res = await fetch('/api/score', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(game) });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

async function refresh() {
  save();
  clearTimeout(retry);
  const mine = ++latest;
  try {
    const players = playing().map(({ name, ...p }) => ({ ...p, spirit: state.spirits ? p.spirit : 0 }));
    const data = await score({ side: state.side, players });
    if (mine !== latest) return;
    results = data;
    offline.hidden = true;
    if (state.view === 'entry') showTotals();
    if (state.view === 'results') renderResults();
  } catch (e) {
    if (mine !== latest) return;
    console.error('scoring failed', e);
    offline.hidden = false;
    retry = setTimeout(refresh, 3000);
  }
}

/* ---------- shared pieces ---------- */

// The torn-paper top of a layer. `valley` dips lowest in the middle, clear of the Libellud logo
// at the bottom centre of the landing picture.
const EDGES = { up: 'M0 10Q70 -6 150 11T290 13T400 7V24H0Z', down: 'M0 14Q60 30 130 13T270 11T400 15V24H0Z', valley: 'M0 5Q100 24 200 23T400 5V24H0Z' };
const edge = (flip) => `<svg class="edge" viewBox="0 0 400 24" preserveAspectRatio="none" aria-hidden="true"><path d="${EDGES[flip === 'valley' ? 'valley' : flip ? 'down' : 'up']}"/></svg>`;

function paintScenes() {
  for (const el of app.querySelectorAll('[data-scene]')) {
    const { width, height } = el.getBoundingClientRect();
    if (!height) continue;
    const seat = +el.dataset.scene;
    const p = { ...state.players[seat], spirit: state.spirits ? state.players[seat].spirit : 0 };
    el.innerHTML = scene(p, state.side, seat, Math.round((220 * width) / height), el.dataset.live ? seen : null);
  }
}

const stepper = (path, value, label, max, min = 0) => `
  <div class="stepper">
    <button type="button" data-step="-1" data-path="${path}" aria-label="Remove one: ${label}" ${value <= min ? 'disabled' : ''}>&minus;</button>
    <input inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" data-path="${path}" data-min="${min}" data-max="${max}" value="${value ?? ''}" aria-label="${label}">
    <button type="button" data-step="1" data-path="${path}" aria-label="Add one: ${label}" ${value >= max ? 'disabled' : ''}>+</button>
  </div>`;

function getAt(path) {
  const [who, key, i] = path.split('.');
  const v = state.players[who][key];
  return i === undefined ? v : v[i];
}
function setAt(path, value) {
  const [who, key, i] = path.split('.');
  if (i === undefined) state.players[who][key] = value;
  else state.players[who][key][i] = value;
}

function go(view) {
  if (view !== 'setup') onStage = 0; // so the animals hop back in on the way back
  state.view = view;
  render();
  scrollTo(0, 0);
}

/* ---------- setup ---------- */

// One animal per player stands on the landing picture. Where each seat's animal stands, and
// which way it faces: the first two meet in the middle, the others join at the sides.
const SPOTS = [[38, false], [65, true], [13, false], [87, true]];
let onStage = 0; // how many animals were standing after the last render
let picked = null; // the choice just made, which gets a little bounce

function critters() {
  const all = Math.max(state.count, onStage);
  return Array.from({ length: all }, (_, i) => {
    const [x, left] = SPOTS[i];
    const how = i >= state.count ? 'out' : i >= onStage ? 'in' : '';
    const delay = how === 'in' ? (i - onStage) * 0.12 : 0;
    return `<i class="critter ${how}" style="left:${x}%;--delay:${delay}s;--idle:${i * 1.9}s">${critter(i, left)}</i>`;
  }).join('');
}

function renderSetup() {
  const started = hasScores();
  const before = onStage;
  app.innerHTML = `
    <header class="hero landing" data-seat="0">
      <div class="picture"><img class="art" src="/assets/sky-0.webp" alt="" width="1920" height="1080">
        <div class="critters${document.getElementById('splash') ? ' waiting' : ''}" aria-hidden="true">${critters()}</div></div>
    </header>
    <form class="setup" id="setup">
      ${edge('valley')}
      <div class="inner">
        <h1 class="unseen">Harmonize</h1>
        <fieldset><legend>How many players?</legend>
          <div class="pick count">${[2, 3, 4].map((n) => `<label><input type="radio" name="count" value="${n}" ${state.count === n ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div>
        </fieldset>
        <fieldset><legend>Who's playing?</legend>
          <div class="names">${playing().map((p, i) => `<label class="name${before && i >= before ? ' arrive' : ''}" data-seat="${i}"><span class="chip" data-scene="${i}"></span><input name="player" data-player="${i}" value="${esc(p.name)}" placeholder="Player ${i + 1}" maxlength="16" autocomplete="off" autocapitalize="words" enterkeyhint="next" aria-label="Name of player ${i + 1}"></label>`).join('')}</div>
        </fieldset>
        <fieldset><legend>Which side of the boards?</legend>
          <div class="pick side">
            <label><input type="radio" name="side" value="A" ${state.side === 'A' ? 'checked' : ''}><span>${icon(river(), 60, 36)}<b>Longest river</b></span></label>
            <label><input type="radio" name="side" value="B" ${state.side === 'B' ? 'checked' : ''}><span>${icon(island(), 60, 36)}<b>Islands</b></span></label>
          </div>
        </fieldset>
        <label class="toggle"><input type="checkbox" name="spirits" ${state.spirits ? 'checked' : ''}><span>We used Nature's Spirit cards</span></label>
        <div class="actions">
          <button class="primary">${started ? 'Continue scoring' : 'Start scoring'}</button>
          ${started ? '<button type="button" class="quiet" data-do="clear">Clear all scores</button>' : ''}
        </div>
      </div>
    </form>`;
  onStage = state.count;
  for (const gone of app.querySelectorAll('.critter.out')) gone.addEventListener('animationend', () => gone.remove(), { once: true });
  if (picked) app.querySelector(picked)?.parentElement.classList.add('pop');
  picked = null;
  paintScenes();
}

/* ---------- score entry ---------- */

const counter = (shape, label, note, path, max, min) => `
  <div class="counter">${shape}<div class="what"><b>${label}</b><small>${note}</small></div>${stepper(path, getAt(path), label, max, min)}</div>`;

const layer = (kind, title, help, body, key = kind) => `
  <section class="layer ${kind}">${edge(['mountains', 'buildings', 'animals'].includes(kind))}
    <div class="inner"><div class="head"><h2>${title}</h2><output data-points="${key}">–</output></div><p>${help}</p>${body}</div>
  </section>`;

function renderEntry() {
  const i = state.active;
  const last = i === state.count - 1;
  const heights = (key, draw, one) => `<div class="counters">${[1, 2, 3].map((h) => counter(icon(draw(h), 80), `${one} ${h} high`, `${points([1, 3, 7][h - 1])} each`, `${i}.${key}.${h - 1}`, 23)).join('')}</div>`;
  const single = (shape, label, note, key, max, min) => `<div class="counters one">${counter(shape, label, note, `${i}.${key}`, max, min)}</div>`;

  app.innerHTML = `
    <div class="entry" data-seat="${i}">
      <div class="pinned">
      <nav class="players" aria-label="Players">
        <button type="button" class="back" data-do="setup" aria-label="Back to game setup"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
        ${playing().map((_, n) => `<button type="button" data-player-tab="${n}" data-seat="${n}" ${n === i ? 'aria-current="true"' : ''}><span>${esc(nameOf(n))}</span><b data-total="${n}">–</b></button>`).join('')}
      </nav>
      <header class="hero"><div class="picture" data-scene="${i}" data-live="1"></div></header>
      </div>
      ${layer('trees', 'Trees', 'Count the ones with a green top.', heights('trees', tree, 'Tree'))}
      ${layer('mountains', 'Mountains', 'Leave out any mountain with no other mountain next to it.', heights('mountains', mountain, 'Mountain'))}
      ${layer('fields', 'Fields', 'A field is a group of 2 or more yellow tokens, whatever its size.', single(icon(field(), 60, 36), 'Separate fields', '5 points each', 'fields', 11))}
      ${layer('buildings', 'Buildings', 'Count a building only if the tokens around it show at least 3 different colors.', single(icon(house(), 60, 44), 'Buildings that count', '5 points each', 'buildings', 15))}
      ${state.side === 'A'
        ? layer('water', 'River', 'Follow your longest river from end to end by the shortest path.', single(icon(river(), 60, 36), 'Tokens long', '2, 5, 8, 11, 15, then 4 more each', 'river', 23))
        : layer('water', 'Islands', 'Count each area that water cuts off from the rest. You always have at least 1.', single(icon(island(), 60, 36), 'Islands', '5 points each', 'islands', 23, 1))}
      ${layer('animals', 'Animal cards', 'For each card, finished or not, tap the highest number no longer covered by a cube.', `
        <div class="cards" id="cards"></div>
        <div class="pad">${Array.from({ length: 25 }, (_, n) => `<button type="button" data-card="${n + 1}" aria-label="Add a card worth ${n + 1}">${n + 1}</button>`).join('')}</div>`)}
      ${state.spirits ? layer('spirit', "Nature's Spirit", 'Work out the points from your card. Leave it at 0 if its cube was never placed.', single(icon(spirit(), 60, 46), 'Spirit card', 'Points earned', 'spirit', 200)) : ''}
      <footer class="bar"><div><span>${esc(nameOf(i))}</span><b data-total="${i}">–</b></div>
        <button type="button" class="primary" data-do="${last ? 'results' : 'next'}">${last ? 'See results' : `Next: ${esc(nameOf(i + 1))}`}</button></footer>
    </div>`;
  showCards();
  seen.clear();
  paintScenes();
  showTotals();
}

function showCards() {
  const cards = state.players[state.active].animals;
  document.getElementById('cards').innerHTML = cards.length
    ? cards.map((v, n) => `<button type="button" data-remove="${n}" aria-label="Remove card worth ${v}"><img class="cardface" src="/assets/card-${n % 6}.webp" alt=""><b>${v}</b><i aria-hidden="true">&times;</i></button>`).join('')
    : '<span class="none"><img src="/assets/animal-bird.webp" alt="">No cards added yet</span>';
}

function showTotals() {
  if (!results || results.scores.length !== state.count) return;
  const s = results.scores[state.active];
  for (const el of app.querySelectorAll('[data-points]')) el.textContent = s[el.dataset.points];
  for (const el of app.querySelectorAll('[data-total]')) el.textContent = results.scores[el.dataset.total].total;
}

/* ---------- results ---------- */

function renderResults() {
  if (!results || results.scores.length !== state.count) { app.innerHTML = '<p class="wait">Adding up the scores…</p>'; return; }
  const { scores, tied, needs_cubes } = results;
  const order = scores.map((_, i) => i).sort((a, b) => scores[a].rank - scores[b].rank);
  const winners = order.filter((i) => scores[i].rank === 1);
  const best = scores[winners[0]].total;
  const headline = needs_cubes ? `${listOf(tied.map(nameOf))} are tied` : winners.length > 1 ? `${listOf(winners.map(nameOf))} share the win` : `${nameOf(winners[0])} wins`;
  const byCubes = tied.length && !needs_cubes && winners.length === 1;
  // The tied players' cube counts are in and level as well.
  const levelOnCubes = tied.length && !needs_cubes && winners.length > 1;
  const rows = [
    ['trees', 'Trees', tree(2), 40, 60], ['mountains', 'Mountains', mountain(2), 66, 50], ['fields', 'Fields', field(), 56, 30], ['buildings', 'Buildings', house(), 40, 40],
    ['water', state.side === 'A' ? 'River' : 'Islands', state.side === 'A' ? river() : island(), 60, 36], ['animals', 'Animals', null],
    ...(state.spirits ? [['spirit', 'Spirit', spirit(), 50, 50]] : []),
  ];
  const birdIcon = `<svg class="icon" viewBox="-14 -16 28 24" aria-hidden="true">${bird('#4b2f5c')}</svg>`;

  // Typing a cube count redraws the page, so put the cursor back where it was.
  const focused = document.activeElement?.dataset?.path;
  app.innerHTML = `
    <div class="results" data-seat="${winners[0]}">
      <header class="hero"><div class="picture" data-scene="${winners[0]}"></div></header>
      <div class="sheet">${edge()}<div class="inner">
        <div class="title"><h1>${esc(headline)}</h1><p>${points(best)}${byCubes ? ', with the most animal cubes' : ''}</p></div>
        ${tied.length ? `<section class="tiebreak"><h2>Break the tie</h2><p>Enter how many animal cubes each tied player placed on their board. The most cubes wins${levelOnCubes ? "; if that's level too, they share the win" : ''}.</p>
          ${tied.map((i) => `<div class="counter"><div class="what"><b>${esc(nameOf(i))}</b></div>${stepper(`${i}.cubes`, state.players[i].cubes, `Animal cubes placed by ${esc(nameOf(i))}`, 66)}</div>`).join('')}</section>` : ''}
        <ol class="standings">${order.map((i) => `<li data-seat="${i}"><div class="picture" data-scene="${i}"></div><span class="rank">${scores[i].rank}</span><span class="who">${esc(nameOf(i))}</span><b>${scores[i].total}</b></li>`).join('')}</ol>
        <table><caption>Where the points came from</caption>
          <thead><tr><td></td>${order.map((i) => `<th scope="col">${esc(nameOf(i))}</th>`).join('')}</tr></thead>
          <tbody>${rows.map(([key, label, shape, w, h]) => `<tr><th scope="row">${shape ? icon(shape, w, h) : birdIcon}${label}</th>${order.map((i) => {
            const v = scores[i][key];
            const top = v > 0 && v === Math.max(...scores.map((s) => s[key]));
            return `<td${top ? ' class="top"' : ''}>${v}</td>`;
          }).join('')}</tr>`).join('')}</tbody>
          <tfoot><tr><th scope="row">Total</th>${order.map((i) => `<td>${scores[i].total}</td>`).join('')}</tr></tfoot>
        </table>
        <div class="actions"><button type="button" class="primary" data-do="again">Score a new game</button><button type="button" class="quiet" data-do="edit">Edit scores</button></div>
      </div></div>
    </div>`;
  paintScenes();
  // Nobody has won yet while a tie is waiting for its cube counts.
  if (needs_cubes) stopFireworks();
  else celebrate(app.querySelector('.hero'), winners.join());
  if (focused) {
    const el = app.querySelector(`input[data-path="${focused}"]`);
    el?.focus();
    el?.setSelectionRange(9, 9);
  }
}

/* ---------- events ---------- */

function render() {
  if (state.view !== 'results') stopFireworks();
  ({ setup: renderSetup, entry: renderEntry, results: renderResults })[state.view]();
  document.querySelector('meta[name=theme-color]').content = SKIES[state.view === 'entry' ? state.active : 0].theme;
  if (state.view !== 'setup') refresh(); else save();
}

function changed(path, value) {
  setAt(path, value);
  if (!path.endsWith('.cubes')) clearCubes();
  for (const b of app.querySelectorAll(`button[data-path="${path}"]`)) {
    const { min, max } = b.parentElement.querySelector('input').dataset;
    b.disabled = b.dataset.step === '1' ? value >= +max : (value ?? 0) <= +min;
  }
  if (state.view === 'entry') paintScenes();
  refresh();
}

// Cube counts only settle the tie they were entered for: once a score changes, the tie may be
// between different players, so every tied player enters their count afresh.
const clearCubes = () => { for (const p of state.players) p.cubes = null; };

const clearScores = () => { state.players = state.players.map((p) => ({ name: p.name, ...blankScores() })); state.active = 0; results = null; };

const actions = {
  setup: () => go('setup'),
  results: () => go('results'),
  edit: () => go('entry'),
  next: () => { state.active++; go('entry'); },
  clear: () => { clearScores(); render(); },
  again: () => { clearScores(); go('setup'); },
};

app.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if (d.do) actions[d.do]();
  else if (d.playerTab) { state.active = +d.playerTab; go('entry'); }
  else if (d.step) {
    const input = b.parentElement.querySelector('input');
    const value = Math.min(+input.dataset.max, Math.max(+input.dataset.min, (getAt(d.path) ?? 0) + +d.step));
    input.value = value;
    changed(d.path, value);
  } else if (d.card || d.remove) {
    const cards = state.players[state.active].animals;
    if (d.remove) cards.splice(+d.remove, 1);
    else if (cards.length < 40) cards.push(+d.card);
    clearCubes();
    showCards();
    paintScenes();
    refresh();
  }
});

app.addEventListener('input', (e) => {
  const el = e.target;
  if (el.dataset.player) { state.players[el.dataset.player].name = el.value; save(); }
  else if (el.dataset.path) {
    const digits = el.value.replace(/\D/g, '');
    const { min, max } = el.dataset;
    const value = digits === '' ? null : Math.min(+max, Math.max(+min, +digits));
    el.value = value ?? '';
    // An empty box counts as the minimum, except cubes, where it means "not counted yet".
    changed(el.dataset.path, value ?? (el.dataset.path.endsWith('cubes') ? null : +min));
  }
});

app.addEventListener('focusin', (e) => { if (e.target.matches('.stepper input') && state.view === 'entry') e.target.select(); });
app.addEventListener('focusout', (e) => { if (e.target.matches('.stepper input')) e.target.value = getAt(e.target.dataset.path) ?? ''; });

app.addEventListener('change', (e) => {
  const { name, value, checked } = e.target;
  if (name === 'count') { state.count = +value; state.active = Math.min(state.active, state.count - 1); }
  else if (name === 'side') state.side = value;
  else if (name === 'spirits') state.spirits = checked;
  else return;
  results = null;
  clearCubes();
  picked = name === 'spirits' ? null : `[name=${name}][value="${value}"]`;
  renderSetup();
  save();
  app.querySelector(name === 'spirits' ? '[name=spirits]' : `[name=${name}][value="${value}"]`).focus({ preventScroll: true });
});

app.addEventListener('submit', (e) => { e.preventDefault(); go('entry'); });

let resizing;
addEventListener('resize', () => { clearTimeout(resizing); resizing = setTimeout(paintScenes, 120); });

render();

// Fade out the launch screen once the first screen's pictures and fonts are ready (or after a
// couple of seconds, whichever comes first).
const splash = document.getElementById('splash');
if (splash) {
  const pictures = [...app.querySelectorAll('img')].map((img) => img.decode().catch(() => {}));
  const ready = Promise.all([document.fonts.ready, ...pictures]);
  Promise.race([ready, new Promise((r) => setTimeout(r, 2500))]).then(() => {
    splash.classList.add('gone');
    app.querySelector('.critters')?.classList.remove('waiting');
    setTimeout(() => splash.remove(), 400);
  });
}

// Lets Harmonize open without a connection and be installed to a home screen. Browsers only allow
// this over HTTPS (or on localhost).
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch((e) => console.error('offline support unavailable', e));
}
