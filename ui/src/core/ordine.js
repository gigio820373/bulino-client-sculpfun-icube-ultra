// Ordine dei contorni, linee doppie, ingressi del taglio, riempimenti a contorni e divisione in pezzi.
import { polyArea, pointInPoly, boxOfLines } from './geometry.js'; import { offset, simplify } from './ops.js';
const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2, dist = (a, b) => Math.sqrt(d2(a, b)), bx = (pts) => boxOfLines([{ pts }]), hit = (a, b, t = 0) => a.x0 <= b.x1 + t && b.x0 <= a.x1 + t && a.y0 <= b.y1 + t && b.y0 <= a.y1 + t;

/** Aggiunge a ogni contorno la profondità (quanti altri lo contengono) e il contorno che lo contiene. */
export function annida(lines) {
  const it = lines.map((l, i) => ({ l, i, b: bx(l.pts), area: l.closed ? Math.abs(polyArea(l.pts)) : 0, depth: 0, up: null })); if (it.length > 4000) return it;
  const shut = it.filter(a => a.l.closed);
  for (const a of it) { const p = a.l.pts[0], q = a.l.pts[a.l.pts.length >> 1]; for (const b of shut) if (a !== b && b.area > a.area && p[0] >= b.b.x0 && p[0] <= b.b.x1 && p[1] >= b.b.y0 && p[1] <= b.b.y1 && pointInPoly(b.l.pts, p[0], p[1]) && (a.l.closed || pointInPoly(b.l.pts, q[0], q[1]))) { a.depth++; if (!a.up || b.area < a.up.area) a.up = b; } } return it;
}
/** Percorso breve tra contorni: il più vicino, poi scambi (2-opt) finché conviene. Ritorna [{it, s}] con s = punto d'inizio (chiusi) o verso (aperti). */
function breve(items, from, limit = 250) {
  const pool = items.slice(), seq = []; let p = from; const cand = (a) => { const n = a.l.pts.length; if (!a.l.closed) return [0, n - 1]; const st = Math.max(1, Math.floor(n / 24)), r = []; for (let k = 0; k < n; k += st) r.push(k); return r; };
  for (const a of pool) a.c ||= cand(a);
  while (pool.length) { let bi = 0, bd = Infinity, bs = 0; for (let i = 0; i < pool.length; i++) { const a = pool[i], b = a.b; const ex = Math.max(b.x0 - p[0], 0, p[0] - b.x1), ey = Math.max(b.y0 - p[1], 0, p[1] - b.y1); if (ex * ex + ey * ey >= bd) continue; for (const k of a.c) { const q = d2(a.l.pts[k], p); if (q < bd) { bd = q; bi = i; bs = k; } } } const a = pool.splice(bi, 1)[0]; seq.push({ it: a, s: bs }); p = fine(seq.at(-1)); }
  const n = seq.length; if (n < 4 || n > 1500) return seq; const t0 = Date.now(); let better = true;
  while (better && Date.now() - t0 < limit) {
    better = false; const A = [from, ...seq.map(inizio)], Z = [from, ...seq.map(fine)];
    for (let i = 1; i < n && !better; i++) for (let j = i + 1; j <= n; j++) { const old = dist(Z[i - 1], A[i]) + (j < n ? dist(Z[j], A[j + 1]) : 0), neu = dist(Z[i - 1], Z[j]) + (j < n ? dist(A[i], A[j + 1]) : 0); if (neu < old - 1e-6) { const r = seq.slice(i - 1, j).reverse().map(gira); seq.splice(i - 1, r.length, ...r); better = true; break; } }
    if (!better) { let g = 0; for (let i = 0; i < n; i++) { const e = seq[i]; if (!e.it.l.closed) continue; const a = i ? fine(seq[i - 1]) : from, z = i + 1 < n ? inizio(seq[i + 1]) : null; let bs = e.s, bd = dist(a, e.it.l.pts[bs]) + (z ? dist(e.it.l.pts[bs], z) : 0); for (const k of e.it.c) { const q = dist(a, e.it.l.pts[k]) + (z ? dist(e.it.l.pts[k], z) : 0); if (q < bd - 1e-6) { g += bd - q; bd = q; bs = k; } } e.s = bs; } if (g > 0.5) better = true; }
  } return seq;
}
const inizio = (e) => e.it.l.pts[e.s], fine = (e) => e.it.l.closed ? e.it.l.pts[e.s] : e.s ? e.it.l.pts[0] : e.it.l.pts.at(-1), gira = (e) => e.it.l.closed ? e : { it: e.it, s: e.s ? 0 : e.it.l.pts.length - 1 };
/** A ordine deciso, sceglie i punti d'inizio che rendono minima la strada totale (programmazione dinamica: è il minimo esatto tra i candidati). */
function rifinisci(seq, from) { let C = [0], P = [from]; const back = []; for (const e of seq) { const l = e.it.l, n = l.pts.length, c = e.it.c || (l.closed ? [0] : [0, n - 1]), nc = new Array(c.length), b = new Int32Array(c.length); for (let i = 0; i < c.length; i++) { const a = l.pts[c[i]]; let m = Infinity; for (let j = 0; j < P.length; j++) { const v = C[j] + dist(P[j], a); if (v < m) { m = v; b[i] = j; } } nc[i] = m; } back.push(b); C = nc; P = c.map(k => l.closed ? l.pts[k] : k ? l.pts[0] : l.pts[n - 1]); } let k = C.indexOf(Math.min(...C)); for (let i = seq.length - 1; i >= 0; i--) { const e = seq[i]; e.s = (e.it.c || (e.it.l.closed ? [0] : [0, e.it.l.pts.length - 1]))[k]; k = back[i][k]; } return seq; }
const stendi = (e) => { const l = e.it.l; let p; if (l.closed) { p = [...l.pts.slice(e.s), ...l.pts.slice(0, e.s)]; p.push(p[0]); } else p = e.s ? l.pts.slice().reverse() : l.pts; const r = p.slice(); r.closed = l.closed; r.depth = e.it.depth; return r; };
/**
 * Ordine di lavorazione. innerFirst: prima i contorni interni. perPiece: finisce un pezzo (fori e bordo) prima di passare al successivo,
 * così la testa viaggia meno e un pezzo già staccato non viene più toccato.
 */
export function orderPaths(lines, innerFirst, from = [0, 0], { perPiece = true } = {}) {
  const all = annida(lines), out = []; let p = from; const run = (L) => { for (const e of breve(L, p)) { out.push(e); p = fine(e); } }, esci = () => rifinisci(out, from).map(stendi);
  if (!innerFirst || all.length > 4000) { run(all); return esci(); }
  const byDepth = (L) => { for (const d of [...new Set(L.map(a => a.depth))].sort((a, b) => b - a)) run(L.filter(a => a.depth === d)); };
  if (!perPiece) { byDepth(all); return esci(); }
  const root = (a) => { while (a.up) a = a.up; return a; }, kids = new Map(); for (const a of all) if (a.up) { const r = root(a); if (!kids.has(r)) kids.set(r, []); kids.get(r).push(a); }
  for (const e of breve(all.filter(a => !a.up), p)) { const k = kids.get(e.it); if (k) byDepth(k); if (k && e.it.l.closed) run([e.it]); else { out.push(e); p = fine(e); } } return esci();
}
/** Toglie i tratti già percorsi (bordi in comune, oggetti sovrapposti), anche solo in parte. Ritorna i tratti rimasti e i millimetri risparmiati. */
export function togliDoppi(paths, tol = 0.02) {
  const cell = 2, G = new Map(), tot = paths.reduce((s, p) => s + p.length, 0); if (tot > 200000) return { paths, saved: 0 }; let saved = 0; const out = [];
  const each = (a, b, f) => { const L = dist(a, b), n = Math.max(1, Math.ceil(L / cell * 2)); let last = null; for (let i = 0; i <= n; i++) { const k = Math.round((a[0] + (b[0] - a[0]) * i / n) / cell) * 65536 + Math.round((a[1] + (b[1] - a[1]) * i / n) / cell); if (k !== last) f(last = k); } };
  const ld = (a, u, p) => Math.abs((p[0] - a[0]) * u[1] - (p[1] - a[1]) * u[0]);
  for (const p of paths) {
    let cur = [p[0]], cut = false; const parts = [], mine = [];
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], L = dist(a, b); if (L < 1e-9) continue; const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], seen = new Set(), iv = [];
      each(a, b, (k0) => { for (const k of [k0, k0 + 1, k0 - 1, k0 + 65536, k0 - 65536]) for (const s of G.get(k) || []) { if (seen.has(s)) continue; seen.add(s); if (Math.abs(s.u[0] * u[0] + s.u[1] * u[1]) < 0.999) continue; if (L >= s.L ? ld(a, u, s.a) > tol || ld(a, u, s.b) > tol : ld(s.a, s.u, a) > tol || ld(s.a, s.u, b) > tol) continue; const t0 = (s.a[0] - a[0]) * u[0] + (s.a[1] - a[1]) * u[1], t1 = (s.b[0] - a[0]) * u[0] + (s.b[1] - a[1]) * u[1], lo = Math.max(0, Math.min(t0, t1)), hi = Math.min(L, Math.max(t0, t1)); if (hi - lo > tol) iv.push([lo, hi]); } });
      mine.push({ a, b, u, L }); const at = (t) => [a[0] + u[0] * t, a[1] + u[1] * t]; let t = 0;
      if (iv.length) { iv.sort((x, y) => x[0] - y[0]); for (const [lo, hi] of iv) { if (hi <= t) continue; if (lo > t + tol) cur.push(at(lo)); if (cur.length > 1) parts.push(cur); saved += hi - Math.max(lo, t); t = hi; cur = [at(t)]; cut = true; } } if (L - t > (t ? tol : 0)) cur.push(b); else cur = [b];
    }
    for (const s of mine) each(s.a, s.b, (k) => { let g = G.get(k); if (!g) G.set(k, g = []); g.push(s); });
    if (!cut) { out.push(p); continue; } if (cur.length > 1) parts.push(cur); if (p.closed && parts.length > 1) { const f = parts[0], z = parts.at(-1); if (dist(f[0], p[0]) < 1e-9 && dist(z.at(-1), p[0]) < 1e-9) { parts.pop(); parts[0] = [...z, ...f.slice(1)]; } } for (const q of parts) { q.closed = false; q.depth = p.depth; out.push(q); }
  } return { paths: out, saved };
}
/** Fa entrare il taglio dallo scarto: il punto di attacco, più bruciato, non resta sul pezzo. */
export function ingresso(pts, len, { others = [], area = null } = {}) {
  if (!pts.closed || !(len > 0)) return pts; const P = pts.slice(0, -1), n = P.length, inner = (pts.depth || 0) % 2 === 1, cand = P.map((a, i) => [dist(a, P[(i + 1) % n]), i]).sort((a, b) => b[0] - a[0]).slice(0, 12);
  for (const [L, i] of cand) for (const sg of [1, -1]) { const a = P[i], b = P[(i + 1) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], w = [-u[1] * sg, u[0] * sg], q = (t) => [m[0] + (w[0] - u[0]) * len * Math.SQRT1_2 * t, m[1] + (w[1] - u[1]) * len * Math.SQRT1_2 * t];
    if (![0.05, 0.35, 0.7, 1].every(t => { const [x, y] = q(t); return pointInPoly(P, x, y) === inner && (!area || (x >= area.x0 && x <= area.x1 && y >= area.y0 && y <= area.y1)) && !others.some(o => o !== pts && (inner ? o.depth === pts.depth + 1 : (o.depth || 0) % 2 === 0) && o.closed && pointInPoly(o, x, y) !== pointInPoly(o, m[0], m[1])); })) continue;
    const r = [m, ...P.slice(i + 1), ...P.slice(0, i + 1), m]; r.closed = true; r.depth = pts.depth; r.lead = q(1); return r; } return pts;
}
/** Contorni via via più piccoli, a distanza costante, dal bordo verso il centro. */
export function concentrici(polys, interval, max = 4000) { const out = []; let P = offset(polys, -interval / 2); while (P.length) { for (const p of P) { const q = simplify(p, 0.008, true); if (q.length > 2) out.push({ pts: q, closed: true }); } if (out.length > max) throw new Error('Il riempimento a contorni è troppo fitto: aumenta la distanza tra le linee.'); P = offset(P, -interval); } return out; }
/** Gruppi di contorni chiusi separati tra loro: ognuno si può riempire per conto proprio. */
export function isole(lines) { const it = lines.filter(l => l.closed).map(l => ({ l, b: bx(l.pts), g: -1 })), G = []; if (it.length > 3000) return [it.map(a => a.l)]; for (const a of it) { const q = G.filter(g => hit(g.b, a.b, 0.05)); if (!q.length) { G.push({ b: { ...a.b }, L: [a.l] }); continue; } const g = q[0]; g.L.push(a.l); const grow = (b) => { g.b.x0 = Math.min(g.b.x0, b.x0); g.b.y0 = Math.min(g.b.y0, b.y0); g.b.x1 = Math.max(g.b.x1, b.x1); g.b.y1 = Math.max(g.b.y1, b.y1); }; grow(a.b); for (const o of q.slice(1)) { g.L.push(...o.L); grow(o.b); G.splice(G.indexOf(o), 1); } } for (let again = true; again;) { again = false; for (let i = 0; i < G.length && !again; i++) for (let j = i + 1; j < G.length; j++) if (hit(G[i].b, G[j].b, 0.05)) { const o = G.splice(j, 1)[0]; G[i].L.push(...o.L); G[i].b = { x0: Math.min(G[i].b.x0, o.b.x0), y0: Math.min(G[i].b.y0, o.b.y0), x1: Math.max(G[i].b.x1, o.b.x1), y1: Math.max(G[i].b.y1, o.b.y1) }; again = true; break; } }
  const r = []; let p = [0, 1e9]; const c = (g) => [(g.b.x0 + g.b.x1) / 2, (g.b.y0 + g.b.y1) / 2]; while (G.length) { let k = 0; for (let i = 1; i < G.length; i++) if (d2(c(G[i]), p) < d2(c(G[k]), p)) k = i; const g = G.splice(k, 1)[0]; p = c(g); r.push(g.L); } return r; }
