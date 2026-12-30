// Dal progetto al percorso del laser, in coordinate macchina (mm, Y verso l'alto).
import ClipperLib from 'clipper-lib';
import { apply, rotate, boxOfLines, isEmpty, union, emptyBox, pointInPoly, polyArea, translate, mul } from './geometry.js';
import { objectLines, objectBox } from './shapes.js';
import { segments, offset } from './ops.js'; import { orderPaths, togliDoppi, ingresso, concentrici, isole } from './ordine.js'; import { estimate } from './gcode.js'; import { unpackMoves } from './gcode-import.js';
import { rasterize, dither } from './image.js'; 

/** Elenco compatto di movimenti: s = frazione di potenza 0..1, f = velocità mm/min (0 = spostamento rapido a laser spento). */
export class Moves {
  constructor(cap = 4096) { this.n = 0; this.x = new Float64Array(cap); this.y = new Float64Array(cap); this.s = new Float32Array(cap); this.f = new Float32Array(cap); this.g = new Uint16Array(cap); }
  push(x, y, s, f, g = 0) {
    if (this.n === this.x.length) for (const k of ['x', 'y', 's', 'f', 'g']) { const a = new this[k].constructor(this.n * 2); a.set(this[k]); this[k] = a; }
    const i = this.n++; this.x[i] = x; this.y[i] = y; this.s[i] = s; this.f[i] = f; this.g[i] = g;
  }
}
const SC = 10000;
/** Scarto tra andata e ritorno alla velocità data, dalla tabella [[velocità, mm]] misurata dall'utente. */
export function scanAt(T, v) { if (!T?.length) return 0; const t = T.slice().sort((a, b) => a[0] - b[0]); if (v <= t[0][0]) return t[0][1] * v / t[0][0]; for (let i = 1; i < t.length; i++) if (v <= t[i][0]) return t[i - 1][1] + (t[i][1] - t[i - 1][1]) * (v - t[i - 1][0]) / (t[i][0] - t[i - 1][0]); return t.at(-1)[1]; }
export function offsetKerf(lines, kerf) {
  const closed = lines.filter(l => l.closed), open = lines.filter(l => !l.closed);
  if (!kerf || !closed.length) return lines;
  let paths = closed.map(l => l.pts.map(p => ({ X: Math.round(p[0] * SC), Y: Math.round(p[1] * SC) })));
  paths = ClipperLib.Clipper.SimplifyPolygons(paths, ClipperLib.PolyFillType.pftEvenOdd);
  const co = new ClipperLib.ClipperOffset(2, 0.01 * SC), sol = new ClipperLib.Paths();
  co.AddPaths(paths, ClipperLib.JoinType.jtRound, ClipperLib.EndType.etClosedPolygon); co.Execute(sol, kerf / 2 * SC);
  return [...sol.map(p => ({ closed: true, pts: p.map(q => [q.X / SC, q.Y / SC]) })), ...open];
}

/** Linee di riempimento con regola pari-dispari. Ritorna righe [{v, spans:[[u0,u1]...]}] nel sistema ruotato. */
export function hatch(lines, angle, interval) {
  const R = rotate(-angle), rows = new Map();
  for (const l of lines) {
    if (!l.closed) continue;
    const P = l.pts.map(p => apply(R, p[0], p[1]));
    for (let i = 0; i < P.length; i++) {
      let a = P[i], b = P[(i + 1) % P.length]; if (a[1] === b[1]) continue; if (a[1] > b[1]) [a, b] = [b, a];
      for (let k = Math.ceil(a[1] / interval - 0.5); (k + 0.5) * interval < b[1]; k++) {
        const v = (k + 0.5) * interval; if (v < a[1]) continue;
        const u = a[0] + (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]); let r = rows.get(k); if (!r) rows.set(k, r = []); r.push(u);
      }
    }
  }
  const out = [];
  for (const k of [...rows.keys()].sort((a, b) => a - b)) {
    const u = rows.get(k).sort((a, b) => a - b), spans = [];
    for (let i = 0; i + 1 < u.length; i += 2) if (u[i + 1] - u[i] > 0.005) { const p = spans[spans.length - 1]; if (p && u[i] - p[1] < 0.005) p[1] = u[i + 1]; else spans.push([u[i], u[i + 1], 1]); }
    if (spans.length) out.push({ v: (k + 0.5) * interval, spans });
  }
  return out;
}
export function rasterRows(r, bits) {
  const out = [];
  for (let j = 0; j < r.h; j++) {
    const spans = []; let i = 0;
    while (i < r.w) { const v = bits[j * r.w + i]; if (!v) { i++; continue; } let e = i + 1; while (e < r.w && bits[j * r.w + e] === v) e++; spans.push([r.u0 + i * r.pitch, r.u0 + e * r.pitch, v / 255]); i = e; }
    if (spans.length) out.push({ v: r.v0 + (j + 0.5) * r.interval, spans });
  }
  return out;
}
/** Accorcia la corsa extra (overscan) per restare nell'area [0..w]×[0..h] documento. */
function clipRun(ax, ay, dx, dy, len, area) {
  if (!area) return len; let t = len;
  if (dx > 1e-9) t = Math.min(t, (area.x1 - ax) / dx); if (dx < -1e-9) t = Math.min(t, (area.x0 - ax) / dx);
  if (dy > 1e-9) t = Math.min(t, (area.y1 - ay) / dy); if (dy < -1e-9) t = Math.min(t, (area.y0 - ay) / dy);
  return Math.max(0, t);
}
function emitRows(rows, angle, L, ctx, pow) {
  const c = rotate(angle), ux = c[0], uy = c[1]; let fwd = true;
  const at = (u, v) => apply(c, u, v), gapMax = Math.max(10, L.overscan * 3);
  for (const row of rows) {
    const parts = []; let cur = null;
    for (const s of row.spans) { if (cur && s[0] - cur[cur.length - 1][1] <= gapMax) cur.push(s); else parts.push(cur = [s]); }
    if (!fwd) parts.reverse();
    for (const part of parts) {
      const d = fwd ? 1 : -1, q = L.bidirectional && ctx.scan ? -d * ctx.scan / 2 : 0, S = (fwd ? part : part.slice().reverse().map(s => [s[1], s[0], s[2]])).map(s => q ? [s[0] + q, s[1] + q, s[2]] : s);
      const [ax, ay] = at(S[0][0], row.v), [bx, by] = at(S[S.length - 1][1], row.v);
      const o0 = clipRun(ax, ay, -d * ux, -d * uy, L.overscan, ctx.area), o1 = clipRun(bx, by, d * ux, d * uy, L.overscan, ctx.area);
      if (o0 < L.overscan - 1e-6 || o1 < L.overscan - 1e-6) ctx.clipped = true;
      ctx.rapid(...at(S[0][0] - d * o0, row.v));
      if (o0 > 0) ctx.feed(ax, ay, 0);
      let p = S[0][0];
      for (const s of S) { if (Math.abs(s[0] - p) > 1e-6) ctx.feed(...at(s[0], row.v), 0); ctx.feed(...at(s[1], row.v), pow(s[2])); p = s[1]; }
      if (o1 > 0) ctx.feed(...at(p + d * o1, row.v), 0);
    }
    if (L.bidirectional) fwd = !fwd;
  }
}
export { orderPaths };
/** Riempimento con pendenza: vicino ai bordi la potenza sale a gradini, seguendo la distanza vera dal bordo in ogni direzione. */
export function rampa(lines, angle, interval, ramp) {
  const K = Math.max(2, Math.min(10, Math.ceil(ramp / 0.15))), P = lines.filter(l => l.closed).map(l => l.pts), rows = new Map();
  for (let j = 0; j <= K; j++) for (const r of hatch(j ? offset(P, -ramp * j / K).map(pts => ({ pts, closed: true })) : lines, angle, interval)) { const k = Math.round(r.v / interval * 2); let e = rows.get(k); if (!e) rows.set(k, e = { v: r.v, ev: [] }); for (const s of r.spans) e.ev.push([s[0], 1], [s[1], -1]); }
  return [...rows.values()].sort((a, b) => a.v - b.v).map(({ v, ev }) => { ev.sort((a, b) => a[0] - b[0] || b[1] - a[1]); const spans = []; let d = 0, p = null; for (const [u, x] of ev) { if (d > 0 && u - p > 1e-4) spans.push([p, u, Math.min(1, d / (K + 1))]); d += x; p = u; } return { v, spans }; });
}
export function copyOffsets(p, box) {
  const c = p.copies || { nx: 1, ny: 1, gapX: 0, gapY: 0 }, w = box.x1 - box.x0, h = box.y1 - box.y0, r = [];
  for (let j = 0; j < c.ny; j++) for (let i = 0; i < c.nx; i++) r.push([i * (w + c.gapX), j * (h + c.gapY)]);
  return r;
}
/** Riquadro di ciò che verrà lavorato (livelli attivi), senza copie, in coordinate documento. */
export function workBox(p) {
  const on = new Set(p.layers.filter(l => l.enabled).map(l => l.id)); let b = emptyBox();
  for (const o of p.objects) if (on.has(o.layerId)) { const q = objectBox(o); if (!isEmpty(q)) b = union(b, q); }
  return b;
}
export function jobBox(p) {
  const b = workBox(p); if (isEmpty(b)) return b;
  return copyOffsets(p, b).reduce((r, [dx, dy]) => union(r, { x0: b.x0 + dx, y0: b.y0 + dy, x1: b.x1 + dx, y1: b.y1 + dy }), emptyBox());
}
/**
 * p: progetto; H: altezza area; images: Map(src -> sorgente preparata); shift: spostamento macchina [dx,dy];
 * area: limiti documento per accorciare l'overscan (null se la posizione reale non è nota).
 */
export function buildToolpath(p, { H, images = new Map(), shift = [0, 0], area = null, maxFeed = 10000, maxMoves = 6e6, scan = [], est = {}, modulo = null, rotK = 1 } = {}) {
  let M = new Moves(); const notes = [], groups = [], box = workBox(p);
  if (isEmpty(box)) return { moves: M, groups, notes: ['Non c’è nulla da lavorare: aggiungi un oggetto a un livello attivo.'], box, clipped: false };
  let gid = 0, F = 0, clippedAny = false, saved = 0;
  const base = H - jobBox(p).y1 + shift[1]; // con i rulli le misure in Y partono dal bordo basso del disegno
  const X = (x) => x + shift[0], Y = rotK === 1 ? (y) => H - y + shift[1] : (y) => base + (H - y + shift[1] - base) * rotK, invY = (Y) => rotK === 1 ? Y : base + (Y - base) / rotK;
  const A = area && { x0: area.x0 - shift[0], x1: area.x1 - shift[0], y0: area.y0 + shift[1], y1: area.y1 + shift[1] };
  const ctx = {
    area: A, clipped: false, scan: 0,
    rapid: (x, y) => { if (ctx.scan && A) { x = Math.max(A.x0, Math.min(A.x1, x)); y = Math.max(A.y0, Math.min(A.y1, y)); } M.push(X(x), Y(y), 0, 0, gid); },
    feed: (x, y, s) => { if (ctx.scan && A) { x = Math.max(A.x0, Math.min(A.x1, x)); y = Math.max(A.y0, Math.min(A.y1, y)); } M.push(X(x), Y(y), s, F, gid); if (M.n > maxMoves) throw new Error('Il lavoro è troppo complesso: aumenta la distanza tra le linee o riduci le copie.'); }
  };
  /** Prova più modi di riempire e tiene quello che la macchina finisce prima. */
  const migliore = (modi) => { if (modi.length < 2) return modi[0](); const main = M, from = main.n ? [main.x[main.n - 1], main.y[main.n - 1]] : [0, 0]; let best = null; for (const f of modi) { M = new Moves(); const c = ctx.clipped; ctx.clipped = false; f(); const t = estimate(M, { ...est, from }).total; if (!best || t < best.t) best = { t, M, c: ctx.clipped || c }; ctx.clipped = c; } const B = best.M; M = main; ctx.clipped = best.c; for (let i = 0; i < B.n; i++) M.push(B.x[i], B.y[i], B.s[i], B.f[i], B.g[i]); };
  for (const [ox, oy] of copyOffsets(p, box)) for (const L0 of p.layers) {
    if (!L0.enabled || (modulo !== null && (L0.modulo || p.moduleW) !== modulo)) continue;
    const byKey = new Map();
    for (const o of p.objects) if (o.layerId === L0.id) { const k = o.override ? JSON.stringify(o.override) : ''; if (!byKey.has(k)) byKey.set(k, []); byKey.get(k).push(o); }
    for (const list of byKey.values()) {
      const L = { ...L0, ...(list[0].override || {}) }, T = translate(ox, oy);
      const objs = ox || oy ? list.map(o => ({ ...o, m: mul(T, o.m) })) : list;
      const ops = [L, ...(L.mode === 'immagine' ? [] : (L0.extra || []).map(e => ({ ...L, ...e, outline: false, constant: false, extraOp: true })))];
      for (const L of ops) {
      F = L.speed; const pw = L.power / 100, mn = Math.min(L.minPower, L.power) / 100; ctx.scan = scanAt(scan, L.speed);
      gid = groups.length; groups.push({ op: ops.indexOf(L), layerId: L0.id, name: L.extraOp ? `${L0.name} (${ops.indexOf(L) + 1}ª)` : L0.name, mode: L.mode, speed: L.speed, power: L.power, passes: L.passes, m3: L.mode === 'taglio' && !!L.constant, aria: !!L0.aria, modulo: L0.modulo || p.moduleW });
      const imgs = objs.filter(o => o.type === 'image'), vec = objs.filter(o => o.type !== 'image' && o.type !== 'gcode');
      if (!L.extraOp) for (const o of objs) if (o.type === 'gcode') { // percorso importato: velocità e potenza sono quelle del file
        const d = unpackMoves(o.data), first = M.n; let top = 0; for (let i = 0; i < d.length; i += 4) { const [x, y] = apply(o.m, d[i], d[i + 1]); if (d[i + 3] === 0) { if (i + 4 < d.length) ctx.rapid(x, y); } else { F = Math.min(d[i + 3], maxFeed); top = Math.max(top, F); if (M.n === first) ctx.rapid(x, y); else ctx.feed(x, y, d[i + 2]); } } const g = groups[gid]; g.gcode = true; g.speed = top; g.power = 100 * d.reduce((a, v, k) => k % 4 === 2 && v > a ? v : a, 0); g.passes = 1; F = L.speed;
      }
      if (objs.every(o => o.type === 'gcode')) { if (L.extraOp) groups.pop(); continue; }
      if (L.mode === 'immagine') {
        if (vec.length) notes.push(`“${L0.name}”: ${vec.length} oggetti vettoriali ignorati, perché il livello è in modalità Immagine.`);
        for (const o of imgs) {
          const src = images.get(o.src); if (!src) { notes.push('Un’immagine non è ancora pronta.'); continue; }
          for (let k = 0; k < L.passes; k++) for (const a of L.crossHatch ? [L.angle, L.angle + 90] : [L.angle]) {
            const r = rasterize(src, o, { angle: a, interval: L.interval }), im = o.img || {}, bits = dither(r.grid, r.w, r.h, L.dither, im.threshold ?? 128);
            if (L.dither === 'rilievo') { const lim = 255 * (k + 0.5) / L.passes; for (let i = 0; i < bits.length; i++) bits[i] = bits[i] > lim ? 255 : 0; }
            emitRows(rasterRows(r, bits), a, L, ctx, L.dither === 'grigi' ? (v) => mn + (pw - mn) * v : () => pw);
          }
        }
        continue;
      }
      if (imgs.length) notes.push(`“${L0.name}”: ${imgs.length} immagini ignorate, perché il livello non è in modalità Immagine.`);
      let lines = vec.flatMap(o => objectLines(o));
      const fill = L.mode === 'riempi' || L.mode === 'concentrico'; if (fill) { const open = lines.filter(l => !l.closed).length; if (open) notes.push(`“${L0.name}”: ${open} contorni aperti non possono essere riempiti.`); }
      if (L.mode === 'riempi') {
        const passata = (Q) => () => { for (const q of Q) for (let k = 0; k < L.passes; k++) for (const a of L.crossHatch ? [L.angle, L.angle + 90] : [L.angle]) emitRows(L.ramp > 0 ? rampa(q, a, L.interval, L.ramp) : hatch(q, a, L.interval), a, L, ctx, (v) => L.ramp > 0 ? mn + (pw - mn) * v : pw); };
        const sep = L.fillBy === 'tutto' ? [] : isole(lines); migliore(sep.length < 2 ? [passata([lines])] : L.fillBy === 'pezzo' ? [passata(sep)] : [passata([lines]), passata(sep)]);
      }
      if (L.mode === 'concentrico') { const C = concentrici(lines.filter(l => l.closed).map(l => l.pts), L.interval), ord = orderPaths(C, false, [M.n ? M.x[M.n - 1] - shift[0] : 0, M.n ? H - (invY(M.y[M.n - 1]) - shift[1]) : H]); for (let k = 0; k < L.passes; k++) for (const pts of ord) { ctx.rapid(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.feed(pts[i][0], pts[i][1], pw); } }
      if (!fill || L.outline) {
        if (L.mode === 'taglio' && L.kerf) lines = offsetKerf(lines, L.kerf);
        const from = M.n ? [M.x[M.n - 1] - shift[0], H - (invY(M.y[M.n - 1]) - shift[1])] : [0, H], cut = L.mode === 'taglio';
        let ord = orderPaths(lines, L.innerFirst !== false, from, { perPiece: L.perPiece !== false });
        if (L.noDup !== false) { const r = togliDoppi(ord); if (r.saved > 0.5) { ord = r.paths; saved += r.saved; } }
        if (cut && L.leadIn > 0) { let no = 0; ord = ord.map(q => { const r = ingresso(q, L.leadIn, { others: ord, area: A }); if (q.closed && !r.lead) no++; return r; }); if (no) notes.push(`“${L0.name}”: ${no} contorni non hanno spazio per l’ingresso dallo scarto e partono dal bordo.`); }
        for (let k = 0; k < L.passes; k++) for (const pts of ord) {
          const closed = pts.length > 3 && Math.hypot(pts[0][0] - pts.at(-1)[0], pts[0][1] - pts.at(-1)[1]) < 1e-6; if (pts.lead) { ctx.rapid(...pts.lead); ctx.feed(pts[0][0], pts[0][1], pw); } else ctx.rapid(pts[0][0], pts[0][1]);
          for (const s of segments(pts, { closed, tabs: cut ? { n: L.tabsN, w: L.tabsW } : null, dash: L.dashOn > 0 && L.dashOff > 0 && !fill ? [L.dashOn, L.dashOff] : null, overcut: cut ? L.overcut : 0 })) for (let i = 1; i < s.pts.length; i++) ctx.feed(s.pts[i][0], s.pts[i][1], s.on ? pw : 0);
        }
      }
      if (ctx.clipped) { clippedAny = true; ctx.clipped = false; }
      }
    }
  }
  if (saved > 0.5) notes.push(`Saltati ${saved.toLocaleString('it-IT', { maximumFractionDigits: 0 })} mm di linee doppie, che sarebbero state bruciate due volte.`);
  if (clippedAny) notes.push('La corsa extra ai lati (overscan) è stata accorciata per non uscire dall’area.');
  return { moves: M, groups, notes: [...new Set(notes)], box, clipped: clippedAny };
}
export function movesBox(M) { let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, burn = 0; for (let i = 0; i < M.n; i++) { const x = M.x[i], y = M.y[i]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (M.s[i] > 0) burn++; } return { x0, y0, x1, y1, burn }; }
export { boxOfLines };
