// Draws Harmonize's own artwork, used in place of the game's official art in the App Store
// version (see ios/README.md). Every picture is built here from shapes, in the same paper-cut
// style as the landscapes in static/scene.js. Writes one HTML page per picture into the folder
// given; dev/art/build.sh turns each into an image.
//
//   node dev/art/draw.mjs <folder>

import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const out = process.argv[2];
if (!out) throw new Error('usage: node dev/art/draw.mjs <folder>');
mkdirSync(out, { recursive: true });
const fonts = resolve(new URL('../../static/fonts', import.meta.url).pathname);

// A repeatable random sequence, so every build draws the same pictures.
function random(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n) => Math.round(n * 10) / 10;

// A smooth line through the points (Catmull-Rom as cubic Béziers).
function smooth(points) {
  let d = `M${f(points[0][0])} ${f(points[0][1])}`;
  for (let i = 0; i < points.length - 1; i++) {
    const [p0, p1, p2, p3] = [points[i - 1] ?? points[i], points[i], points[i + 1], points[i + 2] ?? points[i + 1]];
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
}

// The top edge of a rolling hill across the picture.
function ridge(rnd, { W, y, amp, n = 6, from = -60, to = W + 60 }) {
  const phase = rnd() * Math.PI * 2;
  return Array.from({ length: n + 1 }, (_, i) => {
    const x = from + ((to - from) * i) / n;
    return [x, y + Math.sin(phase + i * 1.3) * amp * 0.6 + (rnd() - 0.5) * amp];
  });
}

let clips = 0;
// A hill: a filled shape under `top`, with faint contour stripes cut into it like layered paper.
function hill(top, { fill, stripe, H, gap = 26, shadow = true }) {
  const d = `${smooth(top)}V${H + 40}H${top[0][0]}Z`;
  const id = `c${clips++}`;
  const lines = stripe
    ? Array.from({ length: 14 }, (_, k) => `<path d="${smooth(top.map(([x, y], i) => [x, y + (k + 1) * gap * (1 + (i % 3) * 0.08)]))}" stroke="${stripe}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".5"/>`).join('')
    : '';
  return `<clipPath id="${id}"><path d="${d}"/></clipPath>
    <path d="${d}" fill="${fill}" ${shadow ? 'filter="url(#paper)"' : ''}/>
    <g clip-path="url(#${id})">${lines}</g>`;
}

// Where `top` is at `x`, roughly, for standing things on a hill.
const groundAt = (top, x) => {
  for (let i = 0; i < top.length - 1; i++) {
    const [a, b] = [top[i], top[i + 1]];
    if (x >= a[0] && x <= b[0]) return a[1] + ((x - a[0]) / (b[0] - a[0])) * (b[1] - a[1]);
  }
  return top.at(-1)[1];
};

function cloud(x, y, s, fill) {
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})" filter="url(#paper)">
    <path d="M-120 20Q-130 -12 -96 -18Q-90 -58 -48 -54Q-30 -92 14 -80Q52 -100 74 -60Q118 -66 118 -24Q146 -10 128 20Z" fill="${fill}"/>
    <path d="M-100 20Q-60 4 -10 12Q40 2 108 20Z" fill="#00000010"/></g>`;
}

const bird = (x, y, s, fill) =>
  `<path transform="translate(${f(x)} ${f(y)}) scale(${s})" d="M-11 -5Q-5 -11 0 -3Q5 -11 11 -5Q5 -7 1 1Q0 3 -1 1Q-5 -7 -11 -5Z" fill="${fill}"/>`;

const defs = `<defs>
  <filter id="paper" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#3a2410" flood-opacity=".22"/></filter>
  <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18"/></filter>
  <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .25  0 0 0 0 .12  0 0 0 .5 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
</defs>`;

// Wraps a drawing in a page sized to the picture, with the display font loaded.
function page(name, w, h, body) {
  writeFileSync(join(out, `${name}.html`), `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: Grandstander; src: url('file://${fonts}/grandstander.woff2'); font-weight: 100 900; }
html, body { margin: 0; background: transparent; } svg { display: block; }
</style><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs}${body}</svg>`);
  console.log(`${name} ${w} ${h}`);
}

const W = 1920;
const H = 1080;
const grain = `<rect width="${W}" height="${H}" fill="#fff" filter="url(#grain)" opacity=".35"/>`;

/* ---------- savanna: also the opening picture ---------- */
{
  const rnd = random(11);
  const sun = [1390, 455];
  const rays = Array.from({ length: 18 }, (_, i) => {
    const a = (i / 18) * Math.PI * 2;
    const b = a + Math.PI / 30;
    const r = 1300;
    return `<path d="M${sun[0]} ${sun[1]}L${f(sun[0] + Math.cos(a) * r)} ${f(sun[1] + Math.sin(a) * r)}L${f(sun[0] + Math.cos(b) * r)} ${f(sun[1] + Math.sin(b) * r)}Z"/>`;
  }).join('');
  const far = ridge(rnd, { W, y: 640, amp: 70, n: 5 });
  const mid = ridge(rnd, { W, y: 745, amp: 80, n: 6 });
  const near = ridge(rnd, { W, y: 860, amp: 70, n: 5 });
  const front = ridge(rnd, { W, y: 975, amp: 60, n: 6 });
  const acacia = (x, top, s) => {
    const y = groundAt(top, x);
    return `<g transform="translate(${x} ${f(y + 6)}) scale(${s})" filter="url(#paper)">
      <path d="M-6 0L-4 -70L-26 -104L-20 -106L0 -80L14 -110L20 -108L6 -70L8 0Z" fill="#6b5330"/>
      <path d="M-92 -104Q-86 -132 -40 -134Q-10 -152 30 -142Q80 -146 96 -118Q100 -102 70 -100Q0 -94 -60 -98Q-90 -96 -92 -104Z" fill="#7d8a3c"/>
      <path d="M-70 -100Q0 -108 90 -112Q96 -104 70 -100Q0 -94 -60 -98Z" fill="#5f6d2c"/></g>`;
  };
  const daisy = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${Array.from({ length: 9 }, (_, i) => `<ellipse rx="5" ry="15" cy="-14" transform="rotate(${i * 40})" fill="#fffaf0"/>`).join('')}<circle r="8" fill="#f2a72e"/></g>`;
  const grass = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-14 0Q-16 -26 -24 -40Q-8 -26 -4 -6Q-2 -34 4 -52Q6 -26 4 -4Q10 -24 22 -34Q12 -14 12 0Z" fill="${c}"/>`;
  page('sky-0', W, H, `
    <linearGradient id="g0" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8e7ad"/><stop offset=".55" stop-color="#f4cf6c"/><stop offset="1" stop-color="#eeb94f"/></linearGradient>
    <rect width="${W}" height="${H}" fill="url(#g0)"/>
    <g fill="#fff6d6" opacity=".22">${rays}</g>
    <circle cx="${sun[0]}" cy="${sun[1]}" r="210" fill="#fbe7a6" opacity=".7"/>
    <circle cx="${sun[0]}" cy="${sun[1]}" r="160" fill="#fdf0c4" filter="url(#paper)"/>
    <circle cx="${sun[0]}" cy="${sun[1]}" r="112" fill="#fff8e0"/>
    ${cloud(330, 420, 1.15, '#fff5dc')}${cloud(870, 520, 0.7, '#fdf0cf')}${cloud(1760, 330, 0.95, '#fff5dc')}
    ${bird(560, 330, 2.2, '#6b3247')}${bird(625, 300, 1.6, '#6b3247')}${bird(1050, 380, 1.4, '#6b3247')}
    ${hill(far, { fill: '#e8be5f', stripe: '#f3d27f', H })}
    ${acacia(380, far, 0.9)}${acacia(1650, far, 0.75)}
    ${hill(mid, { fill: '#cfa548', stripe: '#dcb65a', H })}
    ${acacia(1180, mid, 1.25)}
    ${hill(near, { fill: '#b08f3e', stripe: '#bf9d4a', H })}
    ${hill(front, { fill: '#8d7a40', stripe: '#9b8849', H })}
    ${[[70, 1000, 1.6], [150, 1040, 1.2], [230, 990, 1], [1820, 1010, 1.5], [1720, 1050, 1.1]].map(([x, y, s]) => daisy(x, y, s)).join('')}
    ${[[40, 1080, 2.2, '#5f6d2c'], [300, 1080, 1.8, '#6e7b34'], [1880, 1080, 2.4, '#5f6d2c'], [1600, 1080, 1.6, '#6e7b34']].map(([x, y, s, c]) => grass(x, y, s, c)).join('')}
    ${grain}`);
}

/* ---------- pond: a misty green evening by the water ---------- */
{
  const rnd = random(23);
  const trees = ridge(rnd, { W, y: 520, amp: 60, n: 14 });
  const bank = ridge(rnd, { W, y: 720, amp: 40, n: 5 });
  const reed = (x, h, s, c) => `<g transform="translate(${x} ${H + 10}) scale(${s})" filter="url(#paper)">
    <path d="M-3 0Q-6 ${-h / 2} 0 ${-h}Q4 ${-h / 2} 3 0Z" fill="${c}"/>
    <rect x="-7" y="${-h + 20}" width="14" height="70" rx="7" fill="#6a3f2a"/>
    <path d="M0 0Q-30 ${-h * 0.4} -70 ${-h * 0.62}Q-26 ${-h * 0.36} 8 0Z" fill="${c}"/></g>`;
  const pad = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s} ${s * 0.38})" filter="url(#paper)"><path d="M0 0L60 -14A62 62 0 1 1 60 14Z" fill="#4f8f5c"/><path d="M0 0L60 -14A62 62 0 0 0 -60 0Z" fill="#5fa36a"/></g>`;
  const frond = (x, len, sway, c) => {
    const pts = Array.from({ length: 6 }, (_, i) => [x + Math.sin(i * 0.9) * sway, -20 + (i * len) / 5]);
    const leaves = pts.slice(1).map(([px, py], i) => `<path d="M${f(px)} ${f(py)}q${i % 2 ? 26 : -26} 10 ${i % 2 ? 14 : -14} 40q${i % 2 ? -10 : 10} -22 ${i % 2 ? -14 : 14} -40Z" fill="${c}"/>`).join('');
    return `<g filter="url(#paper)"><path d="${smooth(pts)}" stroke="${c}" stroke-width="6" fill="none"/>${leaves}</g>`;
  };
  const flies = Array.from({ length: 26 }, () => {
    const x = rnd() * W;
    const y = 300 + rnd() * 520;
    const r = 3 + rnd() * 4;
    return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 3)}" fill="#f2f7a8" opacity=".18"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#f6fbc8"/>`;
  }).join('');
  page('sky-1', W, H, `
    <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c5246"/><stop offset=".5" stop-color="#5e977d"/><stop offset=".72" stop-color="#a9cfae"/><stop offset="1" stop-color="#5e977d"/></linearGradient>
    <rect width="${W}" height="${H}" fill="url(#g1)"/>
    <circle cx="1180" cy="380" r="150" fill="#eef6dc" opacity=".35" filter="url(#soft)"/>
    <circle cx="1180" cy="380" r="96" fill="#eef6dc" filter="url(#paper)"/>
    ${cloud(520, 300, 0.9, '#8fbca3')}${cloud(1640, 230, 0.8, '#8fbca3')}
    ${hill(trees, { fill: '#3d6c5a', stripe: '#477a66', H, gap: 34 })}
    ${hill(bank, { fill: '#356152', stripe: '#3f6e5d', H })}
    <path d="M0 790Q480 770 960 785T1920 780V${H}H0Z" fill="#3f7f86" filter="url(#paper)"/>
    <g stroke="#a9e0e6" stroke-width="5" stroke-linecap="round" opacity=".7">${Array.from({ length: 12 }, (_, i) => `<path d="M${f(80 + rnd() * 1760)} ${f(820 + (i % 6) * 40)}h${f(40 + rnd() * 120)}"/>`).join('')}</g>
    ${pad(640, 900, 1.3)}${pad(820, 960, 0.9)}${pad(1260, 930, 1.1)}${pad(1440, 1010, 1.5)}
    <circle cx="828" cy="944" r="12" fill="#f3b6c8"/><circle cx="828" cy="944" r="6" fill="#ffe38a"/>
    ${frond(120, 520, 30, '#2f5a3e')}${frond(260, 380, 24, '#3a6b49')}${frond(1690, 440, 26, '#3a6b49')}${frond(1830, 560, 34, '#2f5a3e')}
    ${reed(90, 520, 1, '#2b5a3a')}${reed(200, 420, 0.9, '#376b47')}${reed(1760, 480, 1, '#2b5a3a')}${reed(1880, 380, 0.85, '#376b47')}
    ${flies}
    ${grain}`);
}

/* ---------- woodland: an autumn wood with falling leaves ---------- */
{
  const rnd = random(37);
  const trunk = (x, w, c, mark) => `<g filter="url(#paper)"><path d="M${x - w / 2} ${H + 20}L${x - w * 0.42} -20H${x + w * 0.42}L${x + w / 2} ${H + 20}Z" fill="${c}"/>
    ${mark ? Array.from({ length: 7 }, () => `<rect x="${f(x - w * 0.4 + rnd() * w * 0.4)}" y="${f(rnd() * H)}" width="${f(w * (0.2 + rnd() * 0.3))}" height="${f(5 + rnd() * 7)}" rx="4" fill="${mark}"/>`).join('') : ''}</g>`;
  const leaf = (x, y, s, r, c) => `<path transform="translate(${f(x)} ${f(y)}) rotate(${f(r)}) scale(${f(s)})" d="M0 -14Q12 -4 0 14Q-12 -4 0 -14Z" fill="${c}"/>`;
  const canopy = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" filter="url(#paper)"/>`;
  const leaves = Array.from({ length: 70 }, () => leaf(rnd() * W, rnd() * H, 1 + rnd() * 1.6, rnd() * 360, ['#e0662f', '#f0a04b', '#c8442e', '#f5c15a'][Math.floor(rnd() * 4)])).join('');
  const floor = ridge(rnd, { W, y: 880, amp: 50, n: 6 });
  page('sky-2', W, H, `
    <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f5e1c4"/><stop offset=".7" stop-color="#efc398"/><stop offset="1" stop-color="#e5a878"/></linearGradient>
    <rect width="${W}" height="${H}" fill="url(#g2)"/>
    <circle cx="960" cy="560" r="260" fill="#fff1d8" opacity=".6" filter="url(#soft)"/>
    ${[[140, 70, '#d8c3ad', '#b49e88'], [560, 54, '#cfb79f', '#ad957e'], [1010, 62, '#d8c3ad', '#b49e88'], [1420, 50, '#cfb79f', '#ad957e'], [1800, 66, '#d8c3ad', '#b49e88']].map(([x, w, c, m]) => trunk(x, w, c, m)).join('')}
    ${hill(ridge(rnd, { W, y: 760, amp: 70, n: 7 }), { fill: '#d0875a', stripe: '#d99568', H })}
    ${[[340, 108, '#8f5a3f'], [790, 124, '#7a4a33'], [1230, 96, '#8f5a3f'], [1640, 118, '#7a4a33']].map(([x, w, c]) => trunk(x, w, c, '#6a3f2b')).join('')}
    ${[[0, 40, 240, '#c8442e'], [260, -10, 210, '#e0662f'], [560, 60, 200, '#f0a04b'], [880, -20, 230, '#c8442e'], [1200, 50, 210, '#e0662f'], [1500, -10, 240, '#f0a04b'], [1820, 40, 220, '#c8442e']].map(([x, y, r, c]) => canopy(x, y, r, c)).join('')}
    ${[[140, 150, 130, '#e0662f'], [700, 170, 120, '#e88b45'], [1340, 170, 130, '#d45634'], [1700, 190, 110, '#e88b45']].map(([x, y, r, c]) => canopy(x, y, r, c)).join('')}
    ${hill(floor, { fill: '#a65b3b', stripe: '#b36a48', H })}
    ${leaves}
    ${grain}`);
}

/* ---------- canyon: rose-coloured mesas at dusk ---------- */
{
  const rnd = random(53);
  const mesa = (x0, x1, top, base, c, band) => {
    const lip = (x1 - x0) * 0.12;
    const d = `M${x0 - lip * 2} ${base}L${x0} ${top + 30}Q${x0 + 4} ${top} ${x0 + lip} ${top}H${x1 - lip}Q${x1 - 4} ${top} ${x1} ${top + 30}L${x1 + lip * 2} ${base}Z`;
    const id = `c${clips++}`;
    const strata = Array.from({ length: 6 }, (_, k) => `<rect x="${x0 - lip * 3}" y="${f(top + 40 + k * ((base - top) / 6))}" width="${x1 - x0 + lip * 6}" height="${f(6 + rnd() * 8)}" fill="${band}"/>`).join('');
    return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${c}" filter="url(#paper)"/><g clip-path="url(#${id})" opacity=".55">${strata}</g>`;
  };
  const wisp = (x, y, w, c) => `<rect x="${x}" y="${y}" width="${w}" height="26" rx="13" fill="${c}" filter="url(#paper)"/>`;
  const floor = ridge(rnd, { W, y: 860, amp: 50, n: 6 });
  page('sky-3', W, H, `
    <linearGradient id="g3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d3c6"/><stop offset=".45" stop-color="#f3b5a6"/><stop offset=".75" stop-color="#ee9f92"/><stop offset="1" stop-color="#e48a86"/></linearGradient>
    <rect width="${W}" height="${H}" fill="url(#g3)"/>
    <circle cx="700" cy="300" r="200" fill="#fff0dc" opacity=".55" filter="url(#soft)"/>
    <circle cx="700" cy="300" r="120" fill="#fff3e0" filter="url(#paper)"/>
    <g fill="#f3b5a6"><rect x="560" y="300" width="280" height="14" rx="7"/><rect x="590" y="340" width="220" height="12" rx="6"/><rect x="630" y="376" width="140" height="10" rx="5"/></g>
    ${wisp(180, 170, 420, '#fbe3da')}${wisp(1080, 120, 520, '#fbe3da')}${wisp(1340, 230, 300, '#f9d6cb')}${wisp(260, 250, 240, '#f9d6cb')}
    ${bird(1180, 300, 2, '#33202b')}${bird(1250, 270, 1.5, '#33202b')}
    ${mesa(-80, 420, 330, H, '#e3a5a3', '#d39391')}${mesa(1260, 1720, 290, H, '#e3a5a3', '#d39391')}
    ${mesa(300, 700, 470, H, '#cf8f92', '#bf7f83')}${mesa(1560, 2000, 430, H, '#cf8f92', '#bf7f83')}${mesa(900, 1240, 520, H, '#d79a9b', '#c78a8c')}
    ${hill(ridge(rnd, { W, y: 720, amp: 60, n: 6 }), { fill: '#b56f78', stripe: '#c07c84', H })}
    ${hill(floor, { fill: '#9a5a65', stripe: '#a5666f', H })}
    ${grain}`);
}

/* ---------- animal cards: small, shown beside each card's points ---------- */
{
  const animals = {
    fox: `<path d="M-30 -18L-22 -50L-6 -28H6L22 -50L30 -18L0 22Z" fill="#e0662f"/><path d="M-30 -18L0 22L-8 -4Z M30 -18L0 22L8 -4Z" fill="#fff4e4"/><path d="M-4 16h8l-4 6Z" fill="#33202b"/><circle cx="-10" cy="-8" r="3.5" fill="#33202b"/><circle cx="10" cy="-8" r="3.5" fill="#33202b"/>`,
    owl: `<path d="M-28 30Q-34 -20 -22 -40L-12 -28Q0 -34 12 -28L22 -40Q34 -20 28 30Z" fill="#8a5a3c"/><circle cx="-11" cy="-10" r="11" fill="#fff4e4"/><circle cx="11" cy="-10" r="11" fill="#fff4e4"/><circle cx="-11" cy="-10" r="5" fill="#33202b"/><circle cx="11" cy="-10" r="5" fill="#33202b"/><path d="M-4 2L4 2L0 10Z" fill="#f2a72e"/><path d="M-18 14Q0 24 18 14Q0 34 -18 14Z" fill="#b07a52"/>`,
    frog: `<ellipse cy="8" rx="34" ry="22" fill="#4c9f62"/><circle cx="-16" cy="-12" r="11" fill="#4c9f62"/><circle cx="16" cy="-12" r="11" fill="#4c9f62"/><circle cx="-16" cy="-13" r="6" fill="#fff4e4"/><circle cx="16" cy="-13" r="6" fill="#fff4e4"/><circle cx="-16" cy="-13" r="3" fill="#33202b"/><circle cx="16" cy="-13" r="3" fill="#33202b"/><path d="M-16 10Q0 20 16 10" stroke="#2b6a3e" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    fish: `<path d="M-34 0Q-8 -26 20 -6L36 -20V20L20 6Q-8 26 -34 0Z" fill="#2b8fb0"/><path d="M-34 0Q-8 -26 20 -6L14 0Z" fill="#59b3cf"/><circle cx="-20" cy="-3" r="3.5" fill="#33202b"/>`,
    rabbit: `<ellipse cy="12" rx="24" ry="20" fill="#e8dccb"/><ellipse cx="-10" cy="-22" rx="7" ry="24" fill="#e8dccb"/><ellipse cx="10" cy="-22" rx="7" ry="24" fill="#e8dccb"/><ellipse cx="-10" cy="-22" rx="3" ry="16" fill="#f3b6c8"/><ellipse cx="10" cy="-22" rx="3" ry="16" fill="#f3b6c8"/><circle cx="-8" cy="8" r="3" fill="#33202b"/><circle cx="8" cy="8" r="3" fill="#33202b"/><circle cy="16" r="3" fill="#f3b6c8"/>`,
    heron: `<path d="M-6 30L-2 0Q-20 -10 -8 -30Q4 -44 14 -36L40 -34L14 -28Q8 -14 10 0L6 30Z" fill="#7d93a3"/><path d="M-2 0Q-20 -10 -8 -30Q-4 -10 10 0Z" fill="#5d7383"/><circle cx="6" cy="-33" r="2.5" fill="#33202b"/>`,
  };
  const habitats = [
    ['fox', '#f6d68a', '#cfa548', '#8d7a40'],
    ['frog', '#bde0c4', '#4f8a74', '#2f5a3e'],
    ['owl', '#f3d9b8', '#d0875a', '#8f5a3f'],
    ['heron', '#cfe6ea', '#7bb3bd', '#3f7f86'],
    ['rabbit', '#f6d3c6', '#cf8f92', '#9a5a65'],
    ['fish', '#d6e8f0', '#59b3cf', '#2b6f8a'],
  ];
  const tokens = ['#3f9a5c', '#f5bd3a', '#2b8fb0', '#c93b4f', '#93a3ad', '#8a5a3c'];
  habitats.forEach(([animal, sky, hillColor, ground], n) => {
    const dots = [0, 1, 2].map((i) => `<circle cx="${42 + i * 28}" cy="214" r="11" fill="${tokens[(n + i * 2) % tokens.length]}" stroke="#00000026" stroke-width="2"/>`).join('');
    page(`card-${n}`, 140, 241, `
      <clipPath id="card"><rect width="140" height="241" rx="12"/></clipPath>
      <g clip-path="url(#card)">
        <rect width="140" height="241" fill="${sky}"/>
        <circle cx="104" cy="40" r="18" fill="#fff8e6" opacity=".9"/>
        <path d="M-10 150Q40 110 80 132T150 118V241H-10Z" fill="${hillColor}"/>
        <path d="M-10 178Q50 156 100 170T150 164V241H-10Z" fill="${ground}"/>
        <rect y="190" width="140" height="51" fill="#fbf3e2"/>
        <g transform="translate(70 118) scale(1.25)">${animals[animal]}</g>
        ${dots}
      </g>
      <rect x="1.5" y="1.5" width="137" height="238" rx="11" fill="none" stroke="#00000030" stroke-width="3"/>`);
  });
}

/* ---------- the bird shown when no animal cards are added yet ---------- */
page('animal-bird', 195, 379, `
  <g transform="translate(97 210)">
    <path d="M-20 60L-40 150L-8 150L4 70Z" fill="#3e3550"/>
    <path d="M-44 0Q-56 -70 -10 -96Q30 -112 48 -78Q60 -56 50 -30Q48 30 10 70Q-30 80 -44 0Z" fill="#4b2f5c"/>
    <path d="M-30 -10Q-10 -60 30 -40Q44 10 10 60Q-20 70 -30 -10Z" fill="#6b4a7a"/>
    <path d="M-36 -20Q-80 20 -50 90Q-20 60 -10 10Z" fill="#3e3550"/>
    <path d="M44 -76L86 -64L46 -56Z" fill="#f2a72e"/>
    <circle cx="26" cy="-72" r="9" fill="#fff4e4"/><circle cx="28" cy="-72" r="5" fill="#1f1428"/>
    <path d="M-60 92H90" stroke="#6a3f2a" stroke-width="14" stroke-linecap="round"/>
    <path d="M-6 84v12M14 82v14" stroke="#f2a72e" stroke-width="6" stroke-linecap="round"/>
  </g>`);
