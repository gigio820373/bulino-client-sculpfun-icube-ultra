// Operazioni sulle forme: unione, sottrazione, contorni paralleli, ponticelli, tratteggio, semplificazione, piega ad arco.
import ClipperLib from 'clipper-lib';
import { polyArea, polyLength, boxOfLines } from './geometry.js';
const C = 10000, F = ClipperLib.PolyFillType, T = ClipperLib.ClipType, toC = (P) => P.map(p => p.map(q => ({ X: Math.round(q[0] * C), Y: Math.round(q[1] * C) }))), fromC = (P) => P.map(p => p.map(q => [q.X / C, q.Y / C]));
/** Contorni chiusi (array di punti) dalle spezzate. */
export const closedOf = (lines) => lines.filter(l => l.closed && l.pts.length > 2).map(l => l.pts);
export const linesOf = (polys, closed = true) => polys.map(pts => ({ pts, closed }));
export const dOf = (polys, closed = true, dg = 3) => polys.map(p => p.map((q, i) => (i ? 'L' : 'M') + +q[0].toFixed(dg) + ' ' + +q[1].toFixed(dg)).join('') + (closed ? 'Z' : '')).join('');
export const norm = (polys, rule = 'evenodd') => fromC(ClipperLib.Clipper.SimplifyPolygons(toC(polys), rule === 'evenodd' ? F.pftEvenOdd : F.pftNonZero));
function bool(a, b, type) { const c = new ClipperLib.Clipper(), s = new ClipperLib.Paths(), A = ClipperLib.Clipper.SimplifyPolygons(toC(a), F.pftEvenOdd), B = ClipperLib.Clipper.SimplifyPolygons(toC(b), F.pftEvenOdd); if (A.length) c.AddPaths(A, ClipperLib.PolyType.ptSubject, true); if (B.length) c.AddPaths(B, ClipperLib.PolyType.ptClip, true); c.Execute(type, s, F.pftNonZero, F.pftNonZero); return fromC(s).filter(p => p.length > 2); }
export const unite = (a, b = []) => bool(a, b, T.ctUnion), subtract = (a, b) => b.length ? bool(a, b, T.ctDifference) : norm(a), intersect = (a, b) => bool(a, b, T.ctIntersection);
/** Unisce più forme, ognuna con la propria regola pari-dispari (i buchi interni restano). */
export const uniteAll = (list) => list.reduce((r, p) => r.length ? unite(r, p) : norm(p), []);
export function offset(polys, d, round = true) { const o = new ClipperLib.ClipperOffset(3, 0.01 * C), s = new ClipperLib.Paths(); o.AddPaths(ClipperLib.Clipper.SimplifyPolygons(toC(polys), F.pftEvenOdd), round ? ClipperLib.JoinType.jtRound : ClipperLib.JoinType.jtMiter, ClipperLib.EndType.etClosedPolygon); o.Execute(s, d * C); return fromC(s).filter(p => p.length > 2); }
/** Ingrossa linee aperte fino a farne nastri larghi w. */
export function thicken(polys, w) { const o = new ClipperLib.ClipperOffset(2, 0.01 * C), s = new ClipperLib.Paths(); o.AddPaths(toC(polys), ClipperLib.JoinType.jtRound, ClipperLib.EndType.etOpenRound); o.Execute(s, w / 2 * C); return fromC(s); }
export const outerOnly = (polys) => norm(polys).filter(p => polyArea(p) > 0), holesOnly = (polys) => norm(polys).filter(p => polyArea(p) < 0);
export const circle = (x, y, r, n = Math.max(24, Math.ceil(2 * Math.PI * Math.sqrt(r) * 6))) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(2 * Math.PI * i / n), y + r * Math.sin(2 * Math.PI * i / n)]);
export const rect = (x, y, w, h, r = 0) => { r = Math.max(0, Math.min(r, w / 2, h / 2)); if (!r) return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; const o = [], n = 10; for (const [cx, cy, a] of [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]]) for (let i = 0; i <= n; i++) { const t = (a + 90 * i / n) * Math.PI / 180; o.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); } return o; };
export const move = (polys, dx, dy) => polys.map(p => p.map(q => [q[0] + dx, q[1] + dy])), mirrorX = (polys) => { const b = boxOfLines(linesOf(polys)); return polys.map(p => p.map(q => [b.x0 + b.x1 - q[0], q[1]]).reverse()); }, turn = (polys, deg, cx = 0, cy = 0) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return polys.map(p => p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c])); }, box = (polys) => boxOfLines(linesOf(polys));

/** Douglas–Peucker, per tracciati aperti o chiusi. */
export function simplify(pts, tol, closed = false) {
  if (pts.length < 4) return pts; if (closed) { let k = 0, d = -1; for (let i = 1; i < pts.length; i++) { const q = (pts[i][0] - pts[0][0]) ** 2 + (pts[i][1] - pts[0][1]) ** 2; if (q > d) { d = q; k = i; } } return [...simplify(pts.slice(0, k + 1), tol), ...simplify([...pts.slice(k), pts[0]], tol).slice(1, -1)]; }
  const keep = new Uint8Array(pts.length), st = [[0, pts.length - 1]]; keep[0] = keep[pts.length - 1] = 1;
  while (st.length) { const [a, b] = st.pop(), [ax, ay] = pts[a], dx = pts[b][0] - ax, dy = pts[b][1] - ay, L = dx * dx + dy * dy; let m = 0, k = -1; for (let i = a + 1; i < b; i++) { const px = pts[i][0] - ax, py = pts[i][1] - ay, t = L ? Math.max(0, Math.min(1, (px * dx + py * dy) / L)) : 0, q = (px - t * dx) ** 2 + (py - t * dy) ** 2; if (q > m) { m = q; k = i; } } if (m > tol * tol) { keep[k] = 1; st.push([a, k], [k, b]); } }
  return pts.filter((_, i) => keep[i]);
}
/** Piega ad arco: la larghezza w del disegno copre "deg" gradi. Positivo = arco verso l'alto. base = quota della linea di base. */
export function bend(polys, deg, base) { if (Math.abs(deg) < 1) return polys; const b = box(polys), w = b.x1 - b.x0, A = deg * Math.PI / 180, R = w / A, cx = (b.x0 + b.x1) / 2; return polys.map(p => p.map(q => { const a = (q[0] - cx) / R, r = R + (base - q[1]); return [cx + r * Math.sin(a), base + R - r * Math.cos(a)]; })); }
/** Aggiunge punti intermedi, così le curve restano tali dopo una deformazione. */
export const densify = (pts, step, closed) => { const o = [], n = pts.length; for (let i = 0; i < (closed ? n : n - 1); i++) { const a = pts[i], b = pts[(i + 1) % n], k = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let j = 0; j < k; j++) o.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]); } if (!closed) o.push(pts[n - 1]); return o; };

/**
 * Divide un percorso in tratti accesi e spenti. pts ha già il punto finale (uguale al primo se chiuso).
 * tabs {n,w}: n ponticelli larghi w, distribuiti; dash [acceso, spento]; overcut: ripassa l'inizio di un contorno chiuso.
 */
export function segments(pts, { closed, tabs, dash, overcut = 0 }) {
  const L = polyLength(pts); if (closed && overcut > 0 && !tabs?.n && !dash) { const o = pts.slice(); let left = Math.min(overcut, L); for (let i = 1; i < pts.length && left > 0; i++) { const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l <= left) { o.push(b); left -= l; } else { o.push([a[0] + (b[0] - a[0]) * left / l, a[1] + (b[1] - a[1]) * left / l]); left = 0; } } return [{ on: true, pts: o }]; }
  const cuts = []; if (tabs?.n > 0 && closed && L > tabs.n * tabs.w * 2) for (let i = 0; i < tabs.n; i++) { const c = L * (i + 0.5) / tabs.n; cuts.push([c - tabs.w / 2, c + tabs.w / 2]); } else if (dash && dash[0] > 0 && dash[1] > 0) { const n = Math.max(1, Math.round((L + (closed ? 0 : dash[1])) / (dash[0] + dash[1]))), k = L / (n * (dash[0] + dash[1]) - (closed ? 0 : dash[1])); for (let i = 0; i < n; i++) { const a = k * (i * (dash[0] + dash[1]) + dash[0]), b = Math.min(L, a + k * dash[1]); if (b - a > 1e-6 && a < L - 1e-6) cuts.push([a, b]); } }
  if (!cuts.length) return [{ on: true, pts }];
  const marks = cuts.flat(), out = [{ on: true, pts: [pts[0]] }]; let s = 0, m = 0;
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); while (m < marks.length && marks[m] <= s + l + 1e-9 && l > 0) { const t = Math.max(0, Math.min(1, (marks[m] - s) / l)), p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; out[out.length - 1].pts.push(p); out.push({ on: m % 2 === 1, pts: [p] }); m++; } out[out.length - 1].pts.push(b); s += l; }
  return out.filter(q => polyLength(q.pts) > 1e-6);
}
/** Pseudocasuale ripetibile: lo stesso numero dà sempre lo stesso disegno. */
export const rng = (seed) => { let a = (seed * 2654435761) >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
