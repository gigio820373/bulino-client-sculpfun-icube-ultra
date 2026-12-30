// Incastro delle sagome vere (non dei riquadri): griglia fine e quattro o otto orientamenti.
import { offset, turn, box, move, outerOnly } from './ops.js'; import { polyArea } from './geometry.js';
function mask(polys, res) { // celle toccate dalla sagoma, comprese quelle attraversate dal bordo
  const b = box(polys), w = Math.max(1, Math.ceil((b.x1 - b.x0) / res - 1e-6)), h = Math.max(1, Math.ceil((b.y1 - b.y0) / res - 1e-6)), m = new Uint8Array(w * h), P = move(polys, -b.x0, -b.y0), cx = (v) => Math.max(0, Math.min(w - 1, Math.floor(v / res))), cy = (v) => Math.max(0, Math.min(h - 1, Math.floor(v / res)));
  for (let j = 0; j < h; j++) { const y = (j + 0.5) * res, xs = []; for (const p of P) for (let i = 0, k = p.length - 1; i < p.length; k = i++) { const a = p[i], c = p[k]; if ((a[1] > y) !== (c[1] > y)) xs.push(a[0] + (y - a[1]) * (c[0] - a[0]) / (c[1] - a[1])); } xs.sort((a, c) => a - c); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = cx(xs[i]); x <= cx(xs[i + 1]); x++) m[j * w + x] = 1; }
  for (const p of P) for (let i = 0, k = p.length - 1; i < p.length; k = i++) { const a = p[k], c = p[i], n = Math.max(1, Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1]) / res * 4)); for (let t = 0; t <= n; t++) m[cy(a[1] + (c[1] - a[1]) * t / n) * w + cx(a[0] + (c[0] - a[0]) * t / n)] = 1; }
  const runs = []; for (let j = 0; j < h; j++) { let s = -1; for (let x = 0; x <= w; x++) { const v = x < w && m[j * w + x]; if (v && s < 0) s = x; else if (!v && s >= 0) { runs.push([j, s, x - 1]); s = -1; } } } return { w, h, runs, b };
}
/** units: [{id, polys}] -> placed [{id, angle, dx, dy}]: ruota attorno a (0,0) e poi sposta. */
export function nestShapes(units, W, H, { gap = 2, margin = 1, res = 0.5, angles = [0, 90, 180, 270] } = {}) {
  const gw = Math.floor((W - 2 * margin + gap) / res), gh = Math.floor((H - 2 * margin + gap) / res), occ = new Int32Array((gw + 1) * gh), used = new Uint8Array(gw * gh), placed = [], left = [], S = gw + 1;
  const items = units.map(u => ({ ...u, out: outerOnly(u.polys) })).map(u => ({ ...u, area: u.out.reduce((s, p) => s + Math.abs(polyArea(p)), 0) })).sort((a, b) => b.area - a.area);
  const sums = () => { for (let j = 0; j < gh; j++) { let s = 0; for (let x = 0; x < gw; x++) { s += used[j * gw + x]; occ[j * S + x + 1] = s; } } };
  for (const u of items) {
    if (!u.out.length) { left.push(u.id); continue; } const grown = gap ? offset(u.out, gap / 2) : u.out; let best = null;
    for (const a of angles) {
      const g = mask(turn(grown, a), res); if (g.w > gw || g.h > gh) continue;
      search: for (let y = 0; y <= gh - g.h; y++) { if (best && y + g.h >= best.score) break; for (let x = 0; x <= gw - g.w; x++) { let ok = true; for (const [j, s, e] of g.runs) { const o = (y + j) * S + x; if (occ[o + e + 1] - occ[o + s]) { ok = false; break; } } if (ok) { best = { score: y + g.h, a, g, x, y }; break search; } } }
    }
    if (!best) { left.push(u.id); continue; } for (const [j, s, e] of best.g.runs) for (let x = s; x <= e; x++) used[(best.y + j) * gw + best.x + x] = 1; sums(); const o = margin - gap / 2; placed.push({ id: u.id, angle: best.a, dx: o + best.x * res - best.g.b.x0, dy: o + best.y * res - best.g.b.y0 });
  } return { placed, left };
}
