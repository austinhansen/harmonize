// Draws the paper-cut landscapes. Every shape is built here from a few paths, standing on
// (0,0), so the same tree works as a small icon and as part of a player's landscape.

// Each seat at the table gets a corner of the Harmonies world: the game's own artwork
// behind the drawn tokens, on ground tiers coloured to belong to it. The first three are the
// desktop wallpapers; the fourth seat's picture is the Harmonies Crescendo cover, cropped to a
// band, since the base game ships only three wallpapers. `lettering` is the band of
// the picture's height that the game's name is printed across.
export const SKIES = [
  { name: 'savanna', img: '/assets/sky-0.webp', anchor: 'Mid', lettering: [0.08, 0.235], theme: '#e3c56a', far: '#b3964f', hill: '#8d7a40', near: '#6b6236', bird: '#6b3247' },
  { name: 'pond', img: '/assets/sky-1.webp', anchor: 'Mid', theme: '#2a4034', far: '#31504a', hill: '#27443f', near: '#1d3531', bird: '#d8e6cf' },
  { name: 'woodland', img: '/assets/sky-2.webp', anchor: 'Mid', theme: '#b86345', far: '#8f5a3f', hill: '#704832', near: '#553729', bird: '#3a2317' },
  { name: 'canyon', img: '/assets/sky-3.webp', anchor: 'Min', theme: '#c46a76', far: '#c98f8f', hill: '#a05f68', near: '#6d3d4c', bird: '#33202b' },
];

export function tree(h) {
  const t = 3 + (h - 1) * 13;
  const rings = Array.from({ length: h - 1 }, (_, i) => `<path d="M-3.5 ${-5 - i * 13}h7" stroke="#4d2f22" stroke-width="1.5"/>`).join('');
  return `<path d="M-3.5 0V${-t - 8}h7V0Z" fill="#7a4e38"/>${rings}
    <path d="M0 ${-t}C17 ${-t - 4} 15 ${-t - 24} 0 ${-t - 36}C-15 ${-t - 24} -17 ${-t - 4} 0 ${-t}Z" fill="#3f9a5c"/>
    <path d="M0 ${-t}C17 ${-t - 4} 15 ${-t - 24} 0 ${-t - 36}Z" fill="#2b7a4b"/>
    <path d="M0 ${-t - 3}V${-t - 25}M0 ${-t - 9}l6-6M0 ${-t - 9}l-6-6M0 ${-t - 16}l4-5M0 ${-t - 16}l-4-5" stroke="#a5dc94" stroke-width="1.4" stroke-linecap="round" fill="none"/>`;
}

// Light and shaded side. Neighbours get different greys, so overlapping mountains stay distinct.
const ROCK = [['#93a3ad', '#6c7d8a'], ['#b3bfc4', '#8796a0'], ['#76899a', '#546675']];

const HALF_WIDTH = [0, 24, 31, 38];

export function mountain(h, tone = 0) {
  const [light, shade] = ROCK[tone % ROCK.length];
  const y = [0, 26, 44, 64][h];
  const w = HALF_WIDTH[h];
  const cap = y * 0.34;
  const s = (w * cap) / y;
  const outline = `M${-w} 0L-3 ${-y + 2}Q0 ${-y - 1} 3 ${-y + 2}L${w} 0`;
  return `<path d="${outline}Z" fill="${light}"/>
    <path d="M0 ${-y}Q2 ${-y} 3 ${-y + 2}L${w} 0H${w * 0.12}L${-w * 0.1} ${-y * 0.45}Z" fill="${shade}"/>
    <path d="M${-s} ${-y + cap}L-3 ${-y + 2}Q0 ${-y - 1} 3 ${-y + 2}L${s} ${-y + cap}L${s * 0.4} ${-y + cap * 0.75}L0 ${-y + cap * 1.25}L${-s * 0.45} ${-y + cap * 0.8}Z" fill="#f3f6f3"/>
    <path d="${outline}" fill="none" stroke="#34434f" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>`;
}

export function field() {
  const rows = [-14, -7, 0, 7, 14].map((x) => `<path d="M${x * 0.55} -13Q${x * 0.8} -7 ${x * 1.25} -1" stroke="#c98a12" stroke-width="1.6" fill="none" stroke-linecap="round"/>`).join('');
  return `<path d="M-25 0Q-20 -11 -11 -15Q0 -18 12 -15Q21 -10 25 0Q0 5 -25 0Z" fill="#f5bd3a"/>${rows}`;
}

export function house() {
  return `<path d="M-12 0V-16H12V0Z" fill="#c93b4f"/><path d="M3 0V-16H12V0Z" fill="#a62a40"/>
    <path d="M-16 -15L0 -30L16 -15Z" fill="#7d1d33"/><path d="M-7 -5h5v-6h-5Z" fill="#ffe09a"/><path d="M4 0h5v-9h-5Z" fill="#5d1427"/>`;
}

export function river() {
  return `<path d="M-24 -20C-6 -30 -2 -14 10 -18S24 -22 26 -20L26 -4C14 -8 10 2 -4 -2S-20 -8 -24 -4Z" fill="#2b8fb0"/>
    <path d="M-18 -14C-6 -20 0 -8 10 -12M-8 -6C0 -8 4 -4 14 -9" stroke="#a9e0e6" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
}

export function island() {
  return `<ellipse cx="0" cy="-3" rx="27" ry="9" fill="#2b8fb0"/><ellipse cx="0" cy="-3.5" rx="18" ry="5" fill="#a9e0e6"/>
    <path d="M-15 -4Q-8 -17 1 -15T15 -4Q0 1 -15 -4Z" fill="#e2c27c"/><path d="M-10 -9Q-5 -17 1 -15T11 -8Q0 -5 -10 -9Z" fill="#4c9f62"/>`;
}

export function bird(color) {
  return `<path d="M-11 -5Q-5 -11 0 -3Q5 -11 11 -5Q5 -7 1 1Q0 3 -1 1Q-5 -7 -11 -5Z" fill="${color}"/>`;
}

export function spirit() {
  const rays = Array.from({ length: 8 }, (_, i) => `<path d="M0 -27V-32" transform="rotate(${i * 45} 0 -16)" stroke="#ffe09a" stroke-width="2.4" stroke-linecap="round"/>`).join('');
  return `<circle cy="-16" r="21" fill="#182b46"/><circle cy="-16" r="8" fill="#ffe09a"/><circle cx="3" cy="-18" r="6" fill="#fff6d8"/>${rays}`;
}

export const icon = (shape, w = 60, h = 72) =>
  `<svg class="icon" viewBox="${-w / 2} ${-h + 5} ${w} ${h}" aria-hidden="true">${shape}</svg>`;

// Golden-ratio steps spread things out evenly without ever moving the ones already placed.
const spread = (i, offset) => (offset + i * 0.618034) % 1;

function wave(W, y, size, phase) {
  let d = `M0 ${y}`;
  for (let x = 0, i = phase; x < W; x += 40, i++) d += `q20 ${i % 2 ? size : -size} 40 0`;
  return d;
}

// Height of the main hill's edge, `f` of the way across. Matches the `c.hill` path in scene().
function hillEdge(f) {
  const curve = (t, a, b, c) => (1 - t) ** 2 * a + 2 * t * (1 - t) * b + t * t * c;
  if (f > 0.48) return curve((f - 0.48) / 0.52, 128, 144, 122);
  return curve((Math.sqrt(0.1936 + 0.16 * f) - 0.44) / 0.08, 132, 112, 128);
}

// Where a mountain's base goes so the hill covers all of it: just under the lowest ground it spans.
function footing(x, halfWidth, W) {
  const edges = [-1, -0.5, 0, 0.5, 1].map((s) => hillEdge(Math.min(1, Math.max(0, (x + s * halfWidth) / W))));
  return Math.max(...edges) + 2;
}

// The far hill's highest point: anything in the sky lower than this is partly hidden by the hills.
const HILLTOP = 100;

/**
 * The artwork behind a landscape `W` wide. The pictures are 16:9, so in a wider box only a band
 * of the picture shows. A name printed on the picture is shown whole above the hills or kept out
 * of view, never cut through.
 */
function sky(c, W) {
  const H = (W * 9) / 16;
  if (H <= 220) return `<image href="${c.img}" width="${W}" height="220" preserveAspectRatio="xMidY${c.anchor} slice"/>`;
  const shown = 220 / H;
  let top = { Min: 0, Mid: (1 - shown) / 2, Max: 1 - shown }[c.anchor];
  if (c.lettering) {
    const [from, to] = c.lettering;
    const hidden = top >= to || top + shown <= from;
    const clear = top <= from && (to - top) * H <= HILLTOP;
    if (!hidden && !clear) top = to * H <= HILLTOP ? 0 : to;
  }
  return `<image href="${c.img}" y="${(-top * H).toFixed(1)}" width="${W}" height="${H.toFixed(1)}" preserveAspectRatio="none"/>`;
}

/**
 * A player's landscape. `W` is the width for a height of 220, so it can fill any shape of box.
 * `titled` keeps the birds below a heading laid over the sky.
 * `seen` remembers what was drawn last time, so only new things grow in.
 */
export function scene(player, side, seat, W, seen, titled) {
  const c = SKIES[seat];
  const items = [];
  const add = (key, x, y, shape, scale = 1) => items.push({ key, x, y, shape, scale });
  const inset = (f, pad) => pad + f * (W - pad * 2);

  [3, 2, 1].forEach((h) => {
    for (let i = 0; i < player.mountains[h - 1]; i++) {
      const x = inset(spread(i, 0.16 + h * 0.21), 24);
      add(`m${h}-${i}`, x, footing(x, HALF_WIDTH[h] * 1.05, W), mountain(h, i + h), 1.05);
    }
  });
  const land = [];
  const put = (key, x, y, shape, scale) => land.push({ key, x, y, shape, scale });
  for (let i = 0; i < player.fields; i++) put(`f${i}`, inset(spread(i, 0.3), 30), 146 + (i % 3) * 9, field(), 1);
  for (let i = 0; i < player.buildings; i++) put(`b${i}`, inset(spread(i, 0.72), 24), 150 + (i % 3) * 9, house(), 0.95);
  [1, 2, 3].forEach((h) => {
    for (let i = 0; i < player.trees[h - 1]; i++) put(`t${h}-${i}`, inset(spread(i, h * 0.27 - 0.2), 16), 140 + ((i * 2 + h) % 5) * 7, tree(h), 0.95);
  });
  land.sort((a, b) => a.y - b.y);

  const draw = ({ key, x, y, shape, scale }) =>
    `<g transform="translate(${x.toFixed(1)} ${y}) scale(${scale})"><g class="${seen && !seen.has(key) ? 'grow' : ''}">${shape}</g></g>`;

  // Water runs along the front: a river gets broader as it gets longer; islands sit in a lake.
  let water = '';
  const lake = side === 'B';
  if (lake || player.river > 0) {
    const y = lake ? 180 : 206 - Math.min(player.river, 9) * 3;
    water = `<path d="${wave(W, y, 5, 0)}V220H0Z" fill="#2583a6"/><path d="${wave(W, y + 11, 4, 1)}" fill="none" stroke="#8fd3dd" stroke-width="2" stroke-linecap="round" stroke-dasharray="26 34"/>`;
  }
  const isles = [];
  if (lake) {
    for (let i = 0; i < Math.max(1, player.islands); i++) {
      isles.push({ key: `i${i}`, x: inset(spread(i, 0.5), 26), y: 200 + (i % 3) * 6, scale: 1,
        shape: `<path d="M-19 0Q-9 -15 1 -12T19 0Q0 5 -19 0Z" fill="#e2c27c"/><path d="M-13 -5Q-6 -15 1 -12T14 -4Q0 -1 -13 -5Z" fill="#4c9f62"/>` });
    }
  }
  const birds = player.animals.map((_, i) => ({ key: `a${i}`, x: inset(spread(i, 0.36), 26), y: titled ? 76 + ((i * 17) % 30) : 34 + ((i * 17) % 44), shape: bird(c.bird), scale: 1.05 }));

  if (seen) {
    const now = [...items, ...land, ...isles, ...birds].map((o) => o.key);
    queueMicrotask(() => { seen.clear(); now.forEach((k) => seen.add(k)); });
  }

  // The game's own artwork is the sky; a veil of the ground colour blends it into the tiers.
  const veil = `veil-${c.name}-${W}`;
  return `<svg class="scene" viewBox="0 0 ${W} 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs><linearGradient id="${veil}" x2="0" y2="1"><stop stop-color="${c.near}" stop-opacity="0"/><stop offset=".6" stop-color="${c.near}" stop-opacity=".3"/><stop offset="1" stop-color="${c.near}" stop-opacity=".65"/></linearGradient></defs>
    ${sky(c, W)}
    <rect width="${W}" height="220" fill="url(#${veil})"/>
    <path d="M0 116Q${W * 0.14} 84 ${W * 0.3} 108T${W * 0.62} 100T${W} 106V220H0Z" fill="${c.far}"/>
    ${items.map(draw).join('')}
    <path d="M0 132Q${W * 0.22} 112 ${W * 0.48} 128T${W} 122V220H0Z" fill="${c.hill}"/>
    <path d="M0 166Q${W * 0.3} 150 ${W * 0.6} 168T${W} 160V220H0Z" fill="${c.near}"/>
    ${land.map(draw).join('')}${water}${isles.map(draw).join('')}${birds.map(draw).join('')}
  </svg>`;
}
