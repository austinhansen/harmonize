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

// The animals that hop onto the landing picture, one for each player: a fox, a rabbit, a
// hedgehog and a duck. Each stands on (0,0) facing right, about 56 units tall.
const CRITTERS = [
  // fox
  `<path d="M-9 -19C-8.4 -14 -7.8 -8 -8.2 -3C-8.6 -1 -7.5 0 -5.8 0H-3.8C-3.8 -1 -4.8 -2 -5.4 -3C-5.1 -9 -4.8 -15 -4.4 -19Z" fill="#a9501a"/><path d="M-8.05 -8C-8 -6 -8.1 -4 -8.2 -3C-8.6 -1 -7.5 0 -5.8 0H-3.8C-3.8 -1 -4.8 -2 -5.4 -3C-5.25 -5 -5.15 -7 -5.05 -8Z" fill="#2b1a14"/><path d="M21 -20C21.6 -14 22.2 -8 21.8 -3C21.4 -1 22.5 0 24.2 0H26.2C26.2 -1 25.2 -2 24.6 -3C24.9 -9 25.2 -15 25.6 -20Z" fill="#a9501a"/><path d="M21.95 -10C22 -6 21.9 -4 21.8 -3C21.4 -1 22.5 0 24.2 0H26.2C26.2 -1 25.2 -2 24.6 -3C24.75 -5 24.85 -7 24.95 -10Z" fill="#2b1a14"/>
   <path d="M-22 -28C-32 -32 -45 -30 -53 -22C-58 -17 -57 -10 -52 -8C-46 -14 -37 -19 -24 -21Z" fill="#c95f1d"/>
   <path d="M-22 -28C-32 -31.5 -44 -29 -51 -22.5C-44 -25 -35 -25.5 -23 -24Z" fill="#ea9446"/>
   <path d="M-53 -22C-58 -17 -57 -10 -52 -8C-50 -11 -48 -13.5 -45.5 -15.5C-47.5 -18 -50 -20.5 -53 -22Z" fill="#fbf3e4"/>
   <path d="M-24 -28C-20 -33 -6 -34 6 -33C12 -33 16 -36 20 -42C22 -48 28 -52 35 -51C40 -50 43 -47 47 -44L52 -41.5C52.5 -40 51.5 -39 50 -39L41 -38C36 -36 32 -32 30 -27C28 -22 24 -19 20 -18C10 -16 0 -17 -8 -17C-16 -17 -22 -19 -26 -23C-27 -25 -26 -27 -24 -28Z" fill="#e0772b"/>
   <path d="M-22 -30C-14 -33 -4 -33.5 6 -33C12 -33 15.5 -35.5 18.5 -40C14 -36.5 10 -35 4 -35C-6 -35 -15 -33 -22 -30Z" fill="#ec9049"/>
   <path d="M-25.5 -21.5C-16 -20 2 -20.5 22 -18.6C12 -16.3 0 -17 -8 -17C-16 -17 -22 -19 -25.5 -21.5Z" fill="#c2601f"/>
   <path d="M-25 -26C-28 -17 -22 -12 -19 -10C-18 -7 -18.6 -4.5 -19 -3C-19.6 -1 -18.5 0 -16.8 0H-13.4C-13.4 -1 -14.4 -2 -15 -3C-14.8 -7 -13.8 -11 -12.6 -14C-11 -19 -14 -26 -20 -28.5Z" fill="#d46c24"/>
   <path d="M-18.5 -8C-18.3 -6 -18.6 -4.5 -19 -3C-19.6 -1 -18.5 0 -16.8 0H-13.4C-13.4 -1 -14.4 -2 -15 -3C-14.9 -4.7 -14.6 -6.4 -14.2 -8Z" fill="#2b1a14"/>
   <path d="M12.5 -22C11.5 -18 13.2 -15.5 13.6 -13L18.3 -13C18.8 -16 20.6 -19 20.5 -22Z" fill="#e0772b"/><path d="M13.5 -14C14.1 -14 14.7 -8 14.3 -3C13.9 -1 15 0 16.7 0H18.9C18.9 -1 17.9 -2 17.3 -3C17.6 -9 17.9 -15 18.3 -14Z" fill="#e0772b"/><path d="M14.45 -10C14.5 -6 14.4 -4 14.3 -3C13.9 -1 15 0 16.7 0H18.9C18.9 -1 17.9 -2 17.3 -3C17.45 -5 17.55 -7 17.65 -10Z" fill="#2b1a14"/>
   <path d="M50 -39L41 -38C37 -36.3 33 -32.5 31 -28C30 -25.5 29 -23.5 27 -21.5C25.5 -23.5 25 -26 25.6 -28.5L23.5 -29.5L26.2 -31C27.5 -35 32 -38 37 -39.5C42 -40.5 47 -40 50 -39Z" fill="#fbf3e4"/>
   <path d="M24 -47L24.5 -61.5L30.5 -50Z" fill="#b5541a"/>
   <path d="M28.5 -50L31.5 -63.5L38.5 -50.5Z" fill="#e0772b"/>
   <path d="M30.6 -51.6L32 -60L36 -51.4Z" fill="#5a2a12"/>
   <path d="M30.9 -61L31.5 -63.5L33.6 -60.4Z" fill="#2b1a14"/>
   <circle cx="51.6" cy="-40.6" r="1.9" fill="#1f1410"/>
   <path d="M37 -46.2Q39.6 -48.4 42.2 -45.8Q39.6 -44.9 37 -46.2Z" fill="#1f1410"/><circle cx="40.2" cy="-46.6" r=".45" fill="#fff"/>`,
  // rabbit
  `<path d="M12 0C11 -4 12 -9 14 -12H18C17 -8 16 -4 17 0Z" fill="#8a7160"/>
   <path d="M-20 -8C-24 -20 -14 -31 0 -31C12 -31 20 -24 20 -14C20 -6 14 -2 6 -1H-12C-17 -2 -19 -4 -20 -8Z" fill="#bca48e"/>
   <path d="M-6 -30C4 -32 14 -28 18 -20C10 -25 2 -27 -6 -30Z" fill="#d3bfab"/>
   <path d="M-20 -8C-14 -10 -2 -8 8 -4C6 -2 2 -1 -4 -1H-12C-17 -2 -19 -4 -20 -8Z" fill="#9f8672"/>
   <path d="M-19 -11C-21 -21 -11 -26 -3 -22C4 -18 5 -9 -1 -4C-9 -2 -16 -4 -19 -11Z" fill="#b29a84"/>
   <path d="M-17 -12C-17 -19 -11 -22 -5 -20C-10 -19 -14 -16 -17 -12Z" fill="#cdb8a3"/>
   <path d="M-18 -3C-19 -1 -15 0 -8 0H3C5 -2 1 -4 -5 -4Z" fill="#8a7160"/>
   <path d="M11 0C10 -5 12 -11 15 -14H19C17 -9 16 -4 18 0Z" fill="#a68d78"/>
   <circle cx="-21" cy="-16" r="5.5" fill="#fbf3e4"/><path d="M-24 -13A5.5 5.5 0 0 0 -16 -14A6 6 0 0 1 -24 -13Z" fill="#e3d6c3"/>
   <path d="M10 -26C9 -35 15 -40 22 -39C28 -38 31 -33 30 -27C29 -21 24 -18 18 -19C13 -20 10 -22 10 -26Z" fill="#bca48e"/>
   <path d="M13 -34C9 -44 9 -54 13 -56C17 -56 18 -46 17 -35Z" fill="#bca48e"/>
   <path d="M14 -36C12 -44 12.5 -51 14 -52.5C15.5 -51 16 -44 15.5 -36Z" fill="#e8b8aa"/>
   <path d="M19 -36C20 -46 24 -54 28 -53C31 -51 27 -43 23 -35Z" fill="#a08773"/>
   <path d="M20 -21C24 -19 28 -20 30 -24C27 -22 23 -21 20 -21Z" fill="#a08773"/>
   <circle cx="23" cy="-30" r="2" fill="#1f1410"/><circle cx="23.6" cy="-30.7" r=".6" fill="#fff"/>
   <ellipse cx="30" cy="-26.5" rx="1.4" ry="1.1" fill="#c9807b"/>
   <path d="M29 -24L36 -25M29 -23L35 -21" stroke="#e9dccb" stroke-width=".6" stroke-linecap="round"/>`,
  // hedgehog
  `<path d="M-11 0V-6H-7V0ZM10 0V-6H14V0Z" fill="#4a3426"/>
   <path d="M-27 -5C-30 -12 -28 -20 -23 -24L-25 -29L-19 -28L-19 -34L-13 -30L-11 -37L-6 -32L-3 -38L1 -32L5 -37L8 -31L12 -35L13 -29L18 -31L17 -25L22 -25L19 -19C22 -13 21 -7 17 -4C6 -1 -16 -1 -27 -5Z" fill="#553a28"/>
   <path d="M-24 -9L-27 -15L-21 -14L-22 -21L-16 -18L-15 -26L-10 -21L-7 -29L-3 -22L1 -29L4 -22L9 -27L10 -20L15 -23L14 -16L18 -15C16 -9 12 -6 6 -5C-6 -3 -17 -4 -24 -9Z" fill="#74543b"/>
   <path d="M-20 -11L-22 -15L-17 -14L-17 -19L-12 -16L-10 -22L-6 -17L-3 -23L0 -17L4 -21L5 -15L10 -18L10 -12C6 -8 -2 -6 -10 -7C-15 -7 -18 -9 -20 -11Z" fill="#8e6c4f"/>
   <path d="M-19 -16L-15 -21M-11 -19L-7 -25M-2 -19L2 -25M6 -17L9 -22M-15 -10L-11 -14M-6 -10L-2 -15M3 -10L6 -14M12 -12L14 -16" stroke="#d2b08a" stroke-width="1.2" stroke-linecap="round"/>
   <path d="M12 -5C11 -13 16 -19 22 -17C28 -15 33 -11 37 -8Q35 -4 28 -4Z" fill="#e6cda8"/>
   <path d="M14 -5C17 -8 23 -8 28 -4Z" fill="#cfb38c"/>
   <circle cx="37.5" cy="-8" r="2.2" fill="#1f1410"/>
   <circle cx="25" cy="-12" r="1.8" fill="#1f1410"/><circle cx="25.5" cy="-12.6" r=".5" fill="#fff"/>
   <ellipse cx="20.5" cy="-17" rx="2.6" ry="2" fill="#b89a74"/><ellipse cx="20.7" cy="-17.2" rx="1.2" ry=".9" fill="#8e7152"/>`,
  // duck
  `<path d="M-1 -4L1 -1H-2L-2 0H7V-1H3L2 -4ZM9 -4L11 -1H8L8 0H17V-1H13L12 -4Z" fill="#e8962e"/>
   <path d="M-27 -25C-22 -22 -18 -20 -14 -19C-6 -25 10 -25 18 -21C25 -16 23 -8 14 -5C4 -2 -10 -3 -18 -8C-23 -12 -25 -18 -27 -25Z" fill="#faf6e9"/>
   <path d="M-18 -8C-10 -3 4 -2 14 -5C19 -7 22 -11 22 -14C14 -9 0 -8 -18 -8Z" fill="#e6e1cf"/>
   <path d="M-27 -25C-29 -28 -28 -31 -25 -31C-25 -28 -24 -26 -22 -24Z" fill="#2f3a2f"/>
   <path d="M-24 -22C-16 -28 0 -27 10 -23C15 -21 17 -18 14 -15C4 -11 -8 -12 -17 -15C-21 -17 -23 -19 -24 -22Z" fill="#c9ccbc"/>
   <path d="M-20 -21C-12 -25 0 -25 8 -22C0 -22 -10 -21 -20 -21Z" fill="#dfe1d3"/>
   <path d="M-10 -15C-4 -17 4 -17 10 -16C5 -13.5 -4 -13 -10 -15Z" fill="#3c6aa8"/>
   <path d="M-10 -15C-4 -16 4 -16 10 -16" stroke="#faf6e9" stroke-width=".9" fill="none"/>
   <path d="M11 -20C9 -29 13 -39 22 -39C29 -39 31 -32 28 -27L20 -19Z" fill="#2f7d5a"/>
   <path d="M15 -31C16 -36 19 -38 23 -38C19 -36 17 -34 15 -31Z" fill="#4a9c73"/>
   <path d="M28 -33L38 -31.5Q37 -28 28 -28.5Z" fill="#f0a72c"/><path d="M28 -30.2L37.6 -30" stroke="#c97f18" stroke-width=".8"/>
   <path d="M11 -20.5Q16 -18 20.5 -20.5" stroke="#faf6e9" stroke-width="2.2" stroke-linecap="round" fill="none"/>
   <path d="M13 -19C17 -17 21 -16 22 -13C18 -15 15 -16 13 -19Z" fill="#8a4a2e"/>
   <circle cx="23.5" cy="-33" r="1.8" fill="#15140f"/><circle cx="24" cy="-33.6" r=".5" fill="#fff"/>`,
];

export const critter = (seat, facingLeft) =>
  `<svg viewBox="-58 -62 116 64" aria-hidden="true"><g${facingLeft ? ' transform="scale(-1 1)"' : ''}>${CRITTERS[seat]}</g></svg>`;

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
 * `seen` remembers what was drawn last time, so only new things grow in.
 */
export function scene(player, side, seat, W, seen) {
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
  const birds = player.animals.map((_, i) => ({ key: `a${i}`, x: inset(spread(i, 0.36), 26), y: 34 + ((i * 17) % 44), shape: bird(c.bird), scale: 1.05 }));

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
