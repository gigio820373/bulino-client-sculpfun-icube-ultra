// Dalle forme del progetto alle spezzate (documento, mm).
import { apply, boxOfLines, emptyBox, addPt, transformBox } from './geometry.js';
import { flatten, parsePath } from './path.js';

const K = 0.5522847498;
const ell = (cx, cy, rx, ry) => [['M', cx + rx, cy], ['C', cx + rx, cy + K * ry, cx + K * rx, cy + ry, cx, cy + ry], ['C', cx - K * rx, cy + ry, cx - rx, cy + K * ry, cx - rx, cy], ['C', cx - rx, cy - K * ry, cx - K * rx, cy - ry, cx, cy - ry], ['C', cx + K * rx, cy - ry, cx + rx, cy - K * ry, cx + rx, cy], ['Z']];
export function rectCmds(w, h, r = 0) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  if (!r) return [['M', 0, 0], ['L', w, 0], ['L', w, h], ['L', 0, h], ['Z']];
  const k = r * (1 - K);
  return [['M', r, 0], ['L', w - r, 0], ['C', w - k, 0, w, k, w, r], ['L', w, h - r], ['C', w, h - k, w - k, h, w - r, h], ['L', r, h], ['C', k, h, 0, h - k, 0, h - r], ['L', 0, r], ['C', 0, k, k, 0, r, 0], ['Z']];
}
export function polygonCmds(sides, r, star = 0) {
  const n = Math.max(3, Math.min(60, Math.round(sides))), c = [], tot = star ? n * 2 : n;
  for (let i = 0; i < tot; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / tot, q = star && i % 2 ? r * star : r; c.push([i ? 'L' : 'M', r + q * Math.cos(a), r + q * Math.sin(a)]); }
  c.push(['Z']); return c;
}
const cache = new Map();
const parseCached = (d) => { let c = cache.get(d); if (!c) { c = parsePath(d); if (cache.size > 500) cache.clear(); cache.set(d, c); } return c; };

/** Comandi di tracciato locali dell'oggetto (vuoto per le immagini). Testi e codici conservano il tracciato in o.d. */
export function localCmds(o) {
  switch (o.type) {
    case 'rect': return rectCmds(o.w, o.h, o.r || 0);
    case 'ellipse': return ell(o.w / 2, o.h / 2, o.w / 2, o.h / 2);
    case 'line': return [['M', 0, 0], ['L', o.dx, o.dy]];
    case 'polygon': return polygonCmds(o.sides, o.radius, o.star || 0);
    case 'path': case 'text': case 'code': return o.d ? parseCached(o.d) : [];
    default: return [];
  }
}
export const objectLines = (o, tol = 0.02) => flatten(localCmds(o), o.m, tol);
const isBox = (o) => o.type === 'image' || o.type === 'gcode';
export function localBox(o) {
  if (isBox(o)) return { x0: 0, y0: 0, x1: o.w, y1: o.h };
  if (o._lb && o._lbk === lbKey(o)) return o._lb;
  const b = boxOfLines(flatten(localCmds(o), [1, 0, 0, 1, 0, 0], 0.02));
  Object.defineProperty(o, '_lb', { value: b, enumerable: false, configurable: true, writable: true });
  Object.defineProperty(o, '_lbk', { value: lbKey(o), enumerable: false, configurable: true, writable: true });
  return b;
}
const lbKey = (o) => o.type + '|' + o.w + '|' + o.h + '|' + o.r + '|' + o.dx + '|' + o.dy + '|' + o.sides + '|' + o.radius + '|' + o.star + '|' + (o.d || '').length + (o.d || '').slice(0, 60) + (o.d || '').slice(-60);
export function objectBox(o) {
  if (isBox(o)) return transformBox(localBox(o), o.m);
  const straight = !o.m[1] && !o.m[2];
  if (straight) { const b = localBox(o); return b.x1 >= b.x0 ? transformBox(b, o.m) : emptyBox(); }
  return boxOfLines(objectLines(o, 0.05));
}
export const imageQuad = (o) => [[0, 0], [o.w, 0], [o.w, o.h], [0, o.h]].map(([x, y]) => apply(o.m, x, y));
export { addPt };
