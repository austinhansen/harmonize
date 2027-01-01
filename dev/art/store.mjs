// Lays the four animals over the savanna picture (made by draw.mjs into the folder given) for
// the App Store's header and search-results images. Writes header.html and search.html there;
// store.sh photographs them. Positions are in the picture's own 1920×1080 units.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { critter } from '../../static/scene.js';

const dir = process.argv[2];
const sky = readFileSync(join(dir, 'sky-0.html'), 'utf8');

// Each animal: seat, centre x, facing left, in a row standing on `ground` at `scale` px per unit.
const layouts = {
  // 3840×1646 at 2×: the picture's lower 823 rows. Apple keeps x 548–1372, y 503–834 in view.
  header: { ground: 824, scale: 1.75, spots: [[2, 640, false], [0, 860, false], [1, 1100, true], [3, 1300, true]] },
  // 3840×2560 from a 2.37× render, cropped to x 150–1770. Apple keeps x 503–1418, y 323–757.
  search: { ground: 752, scale: 2.05, spots: [[2, 580, false], [0, 820, false], [1, 1060, true], [3, 1330, true]] },
};
for (const [name, { ground, scale, spots }] of Object.entries(layouts)) {
  const animals = spots.map(([seat, x, left]) => {
    const w = 116 * scale, h = 64 * scale;
    return `<div style="position:absolute;left:${x - w / 2}px;top:${ground - h * (62 / 64)}px;width:${w}px;height:${h}px;filter:drop-shadow(0 2px 0 rgb(60 35 10 / .35))">${critter(seat, left).replace('<svg ', '<svg width="100%" height="100%" ')}</div>`;
  }).join('');
  writeFileSync(join(dir, `${name}.html`), sky.replace('</svg>', `</svg><div style="position:absolute;inset:0">${animals}</div>`).replace('<style>', '<style>body{position:relative}'));
}
