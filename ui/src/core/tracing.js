// Da immagine a tracciati: vettorializzazione e foto artistiche a linee. grid: 0 nero … 255 bianco.
import { simplify } from './ops.js'; import { polyArea } from './geometry.js';
/** Contorni a livello costante (marching squares con interpolazione). Coordinate in mm dall'angolo in alto a sinistra. */
export function contours(r, level = 128, { minArea = 0.3, tol = 0.04 } = {}) {
  const W = r.w + 2, H = r.h + 2, px = r.pitch, py = r.interval, g = (x, y) => x < 1 || y < 1 || x > r.w || y > r.h ? 255 : r.grid[(y - 1) * r.w + x - 1], next = new Map(), pt = new Map();
  const H_ = (x, y) => (y * W + x) * 2, V_ = (x, y) => (y * W + x) * 2 + 1, at = (id) => { let p = pt.get(id); if (p) return p; const v = id & 1, k = id >> 1, x = k % W, y = (k - x) / W, a = g(x, y), b = v ? g(x, y + 1) : g(x + 1, y), t = a === b ? 0.5 : Math.max(0.001, Math.min(0.999, (level - a) / (b - a))); p = v ? [(x - 0.5) * px, (y + t - 0.5) * py] : [(x + t - 0.5) * px, (y - 0.5) * py]; pt.set(id, p); return p; };
  const link = (a, b) => { let l = next.get(a); if (l) l.push(b); else next.set(a, [b]); };
  for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) {
    const a = g(x, y) < level, b = g(x + 1, y) < level, c = g(x + 1, y + 1) < level, d = g(x, y + 1) < level, k = a * 8 + b * 4 + c * 2 + d * 1; if (!k || k === 15) continue; const N = H_(x, y), S = H_(x, y + 1), O = V_(x, y), E = V_(x + 1, y);
    // il lato scuro resta sempre a destra del verso di percorrenza
    switch (k) { case 8: link(N, O); break; case 4: link(E, N); break; case 2: link(S, E); break; case 1: link(O, S); break; case 12: link(E, O); break; case 6: link(S, N); break; case 3: link(O, E); break; case 9: link(N, S); break; case 14: link(S, O); break; case 13: link(E, S); break; case 11: link(N, E); break; case 7: link(O, N); break; case 10: link(N, O); link(S, E); break; default: link(E, N); link(O, S); }
  }
  const out = []; for (const s of [...next.keys()]) { let l = next.get(s); if (!l?.length) continue; const p = []; let c = s; while (true) { l = next.get(c); if (!l?.length) break; p.push(at(c)); c = l.pop(); if (c === s) break; } if (p.length > 3 && Math.abs(polyArea(p)) >= minArea) out.push(simplify(p, tol, true)); } return out.filter(p => p.length > 2);
}
const sampler = (r) => { const ww = r.w * r.pitch, hh = r.h * r.interval; return { w: ww, h: hh, dark: (x, y) => { const i = Math.floor(x / r.pitch), j = Math.floor(y / r.interval); return i < 0 || j < 0 || i >= r.w || j >= r.h ? 0 : 1 - r.grid[j * r.w + i] / 255; } }; };
export const ART = { onde: 'Onde orizzontali', spirale: 'Spirale unica', cerchi: 'Cerchietti', tratti: 'Tratti incrociati' };
/** Disegna i toni con linee vere: si incide in modalità Contorno, molto più in fretta di una foto. */
export function photoArt(r, kind, { step = 1.2, wave = 0.7 } = {}) {
  const s = sampler(r), out = [], A = step * 0.46;
  if (kind === 'onde') { let fwd = true; for (let y = step / 2; y + A <= s.h; y += step) { const p = []; let ph = 0; for (let x = 0; x <= s.w; x += 0.1) { const d = s.dark(x, y); ph += 0.1 * 2 * Math.PI / (wave * (1.8 - d)); p.push([x, y + Math.sin(ph) * A * d]); } out.push(simplify(fwd ? p : p.reverse(), 0.015)); fwd = !fwd; } }
  else if (kind === 'spirale') { const cx = s.w / 2, cy = s.h / 2, R = Math.min(s.w, s.h) / 2 - A, p = []; let t = 0, ph = 0; while (true) { const q = step * t / (2 * Math.PI); if (q > R) break; const d = s.dark(cx + q * Math.cos(t), cy + q * Math.sin(t)); ph += 0.1 * 2 * Math.PI / (wave * (1.8 - d)); const e = q + Math.sin(ph) * A * d; p.push([cx + e * Math.cos(t), cy + e * Math.sin(t)]); t += 0.1 / Math.max(0.3, q); } out.push(simplify(p, 0.015)); }
  else if (kind === 'cerchi') { let o = 0; for (let y = step / 2; y < s.h; y += step * 0.866, o ^= 1) for (let x = step / 2 + (o ? step / 2 : 0); x < s.w; x += step) { const q = Math.sqrt(s.dark(x, y)) * step * 0.48; if (q < 0.12) continue; const n = Math.max(8, Math.ceil(q * 16)); out.push(Array.from({ length: n + 1 }, (_, i) => [x + q * Math.cos(2 * Math.PI * i / n), y + q * Math.sin(2 * Math.PI * i / n)])); } }
  else for (const [ang, lim] of [[45, 0.2], [-45, 0.45], [0, 0.68], [90, 0.86]]) { const a = ang * Math.PI / 180, c = Math.cos(a), q = Math.sin(a), D = Math.hypot(s.w, s.h) / 2, cx = s.w / 2, cy = s.h / 2; let k = 0; for (let v = -D; v <= D; v += step * 0.75, k++) { let run = null; const row = []; for (let u = -D; u <= D; u += 0.15) { const x = cx + u * c - v * q, y = cy + u * q + v * c; if (x >= 0 && y >= 0 && x <= s.w && y <= s.h && s.dark(x, y) > lim) (run ||= []).push([x, y]); else if (run) { if (run.length > 3) row.push([run[0], run.at(-1)]); run = null; } } if (run?.length > 3) row.push([run[0], run.at(-1)]); out.push(...(k & 1 ? row.map(z => z.reverse()).reverse() : row)); } }
  return out;
}
