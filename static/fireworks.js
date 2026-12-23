// Fireworks over the winner's landscape: one short show, drawn on a canvas that stays the same
// element while the results page redraws around it.

const LENGTH = 5000; // the whole show, in ms
const RISE = 550;
const BURST = 1300;
const ROCKETS = 9;
// The colours of the game's tokens. Each spark has a pale rim, so it shows on every seat's sky.
const COLORS = ['#e0313f', '#f5a60a', '#1c86c4', '#2f9e55', '#8a45b5'];
const RIM = '#fffaf0';

const canvas = document.createElement('canvas');
canvas.className = 'fireworks';
canvas.setAttribute('aria-hidden', 'true');
const ctx = canvas.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)');

let playing = null; // who the current show is for
let frame = 0;

function launch(i) {
  return {
    at: (i * (LENGTH - RISE - BURST)) / (ROCKETS - 1),
    // Golden-ratio steps keep neighbouring bursts apart.
    x: 0.1 + 0.8 * ((0.3 + i * 0.618034) % 1),
    y: 0.18 + Math.random() * 0.24,
    size: 0.24 + Math.random() * 0.1,
    turn: Math.random() * Math.PI,
    colors: [COLORS[i % COLORS.length], COLORS[(i + 2) % COLORS.length]],
  };
}

function streak(x1, y1, x2, y2, width, color) {
  for (const [w, c] of [[width + 2.5, RIM], [width, color]]) {
    ctx.lineWidth = w;
    ctx.strokeStyle = c;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
}

function drawRocket(r, t, w, h) {
  const x = r.x * w;
  const y = r.y * h;
  if (t < RISE) {
    const height = (p) => h * 0.8 + (y - h * 0.8) * (1 - (1 - p) ** 2);
    const p = t / RISE;
    streak(x, height(Math.max(0, p - 0.12)), x, height(p), 2.5, r.colors[0]);
    return;
  }
  const p = (t - RISE) / BURST;
  // Sparks shoot out fast and slow down, then droop, shrink and fade.
  const reach = (q) => 1 - (1 - Math.max(0, q)) ** 3;
  const drop = p * p * h * 0.12;
  ctx.globalAlpha = Math.min(1, (1 - p) * 2.5);
  for (const [ring, count] of [[1, 16], [0.55, 9]]) {
    const radius = r.size * h * ring;
    for (let i = 0; i < count; i++) {
      const angle = r.turn + (i * 2 * Math.PI) / count;
      const from = radius * reach(p - 0.09);
      const to = radius * reach(p) + 1;
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
      streak(x + cos * from, y + sin * from + drop, x + cos * to, y + sin * to + drop, 4 * (1 - p * 0.6), r.colors[ring === 1 ? i % 2 : 0]);
    }
  }
  ctx.globalAlpha = 1;
}

function start() {
  const rockets = Array.from({ length: ROCKETS }, (_, i) => launch(i));
  let began;
  const tick = (now) => {
    began ??= now;
    const t = now - began;
    const { clientWidth: w, clientHeight: h } = canvas;
    const scale = Math.min(devicePixelRatio || 1, 2);
    // Setting the size also clears the canvas and resets its settings.
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    if (t >= LENGTH) return;
    ctx.scale(scale, scale);
    ctx.lineCap = 'round';
    for (const r of rockets) if (t >= r.at && t < r.at + RISE + BURST) drawRocket(r, t - r.at, w, h);
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
}

export function stopFireworks() {
  cancelAnimationFrame(frame);
  playing = null;
  canvas.width = 0;
  canvas.remove();
}

/** Puts the show in `hero`. It only starts over when `winners` changes, not on every redraw. */
export function celebrate(hero, winners) {
  hero.append(canvas);
  if (winners === playing) return;
  cancelAnimationFrame(frame);
  playing = winners;
  if (!calm.matches) start();
}
