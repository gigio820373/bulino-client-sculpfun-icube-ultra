// Tracciati SVG: lettura della stringa "d" e conversione in spezzate con tolleranza in mm.
import { apply } from './geometry.js';

const ARGC = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };

/** Restituisce comandi assoluti normalizzati: M, L, C, Z. Errore se la stringa non è valida. */
export function parsePath(d) {
  const out = []; let i = 0; const n = d.length;
  const ws = () => { while (i < n && /[\s,]/.test(d[i])) i++; };
  const num = () => { ws(); const m = /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/.exec(d.slice(i, i + 40)); if (!m) throw new Error(`Tracciato non valido alla posizione ${i}`); i += m[0].length; return +m[0]; };
  const flag = () => { ws(); const c = d[i++]; if (c !== '0' && c !== '1') throw new Error('Arco non valido nel tracciato'); return +c; };
  let cx = 0, cy = 0, sx = 0, sy = 0, px = 0, py = 0, prev = '', cmd = '';
  while (true) {
    ws(); if (i >= n) break;
    if (/[a-zA-Z]/.test(d[i])) { cmd = d[i++]; if (ARGC[cmd.toUpperCase()] === undefined) throw new Error(`Comando di tracciato sconosciuto: ${cmd}`); }
    else if (!cmd || cmd === 'z' || cmd === 'Z') throw new Error('Tracciato non valido');
    if (!out.length && cmd.toUpperCase() !== 'M') throw new Error('Il tracciato deve iniziare con M');
    const U = cmd.toUpperCase(), rel = cmd !== U, ox = rel ? cx : 0, oy = rel ? cy : 0;
    if (U === 'M') { cx = num() + ox; cy = num() + oy; sx = cx; sy = cy; out.push(['M', cx, cy]); cmd = rel ? 'l' : 'L'; }
    else if (U === 'L') { cx = num() + ox; cy = num() + oy; out.push(['L', cx, cy]); }
    else if (U === 'H') { cx = num() + ox; out.push(['L', cx, cy]); }
    else if (U === 'V') { cy = num() + oy; out.push(['L', cx, cy]); }
    else if (U === 'C' || U === 'S') {
      let x1, y1;
      if (U === 'C') { x1 = num() + ox; y1 = num() + oy; } else { x1 = 'CS'.includes(prev) && prev ? 2 * cx - px : cx; y1 = 'CS'.includes(prev) && prev ? 2 * cy - py : cy; }
      const x2 = num() + ox, y2 = num() + oy, x = num() + ox, y = num() + oy;
      out.push(['C', x1, y1, x2, y2, x, y]); px = x2; py = y2; cx = x; cy = y;
    } else if (U === 'Q' || U === 'T') {
      let qx, qy;
      if (U === 'Q') { qx = num() + ox; qy = num() + oy; } else { const q = prev === 'Q' || prev === 'T'; qx = q ? 2 * cx - px : cx; qy = q ? 2 * cy - py : cy; }
      const x = num() + ox, y = num() + oy;
      out.push(['C', cx + 2 / 3 * (qx - cx), cy + 2 / 3 * (qy - cy), x + 2 / 3 * (qx - x), y + 2 / 3 * (qy - y), x, y]); px = qx; py = qy; cx = x; cy = y;
    } else if (U === 'A') {
      const rx = num(), ry = num(), rot = num(), la = flag(), sw = flag(), x = num() + ox, y = num() + oy;
      for (const c of arcToCubics(cx, cy, rx, ry, rot, la, sw, x, y)) out.push(c);
      cx = x; cy = y;
    } else { out.push(['Z']); cx = sx; cy = sy; }
    prev = U;
  }
  return out;
}

export function arcToCubics(x0, y0, rx, ry, rot, la, sw, x, y) {
  rx = Math.abs(rx); ry = Math.abs(ry);
  if (!rx || !ry || (x0 === x && y0 === y)) return [['L', x, y]];
  const f = rot * Math.PI / 180, c = Math.cos(f), s = Math.sin(f), dx = (x0 - x) / 2, dy = (y0 - y) / 2;
  const xp = c * dx + s * dy, yp = -s * dx + c * dy;
  const l = xp * xp / (rx * rx) + yp * yp / (ry * ry);
  if (l > 1) { rx *= Math.sqrt(l); ry *= Math.sqrt(l); }
  const k = (la === sw ? -1 : 1) * Math.sqrt(Math.max(0, (rx * rx * ry * ry - rx * rx * yp * yp - ry * ry * xp * xp) / (rx * rx * yp * yp + ry * ry * xp * xp)));
  const cxp = k * rx * yp / ry, cyp = -k * ry * xp / rx, cx = c * cxp - s * cyp + (x0 + x) / 2, cy = s * cxp + c * cyp + (y0 + y) / 2;
  const a0 = Math.atan2((yp - cyp) / ry, (xp - cxp) / rx); let da = Math.atan2((-yp - cyp) / ry, (-xp - cxp) / rx) - a0;
  if (sw && da < 0) da += 2 * Math.PI; if (!sw && da > 0) da -= 2 * Math.PI;
  const n = Math.max(1, Math.ceil(Math.abs(da) / (Math.PI / 2) - 1e-9)), st = da / n, t = 4 / 3 * Math.tan(st / 4), r = [];
  const P = (u, v) => [cx + c * rx * u - s * ry * v, cy + s * rx * u + c * ry * v];
  for (let i = 0; i < n; i++) {
    const a = a0 + i * st, b = a + st, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
    r.push(['C', ...P(ca - t * sa, sa + t * ca), ...P(cb + t * sb, sb - t * cb), ...(i === n - 1 ? [x, y] : P(cb, sb))]);
  }
  return r;
}

/** Comandi assoluti -> [{pts:[[x,y]...], closed}] applicando la matrice m. tol = scostamento massimo in mm. */
export function flatten(cmds, m, tol = 0.02) {
  const out = []; let cur = null, sx = 0, sy = 0, lx = 0, ly = 0;
  const start = (x, y) => { cur = { pts: [[x, y]], closed: false }; out.push(cur); };
  for (const c of cmds) {
    if (c[0] === 'M') { [lx, ly] = apply(m, c[1], c[2]); sx = lx; sy = ly; cur = null; }
    else if (c[0] === 'L') { if (!cur) start(lx, ly); [lx, ly] = apply(m, c[1], c[2]); cur.pts.push([lx, ly]); }
    else if (c[0] === 'C') {
      if (!cur) start(lx, ly);
      const [x1, y1] = apply(m, c[1], c[2]), [x2, y2] = apply(m, c[3], c[4]), [x, y] = apply(m, c[5], c[6]);
      const dd = Math.max(Math.hypot(lx - 2 * x1 + x2, ly - 2 * y1 + y2), Math.hypot(x1 - 2 * x2 + x, y1 - 2 * y2 + y));
      const n = Math.min(400, Math.max(1, Math.ceil(Math.sqrt(0.75 * dd / tol))));
      for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t, a = u * u * u, b = 3 * u * u * t, e = 3 * u * t * t, f = t * t * t; cur.pts.push([a * lx + b * x1 + e * x2 + f * x, a * ly + b * y1 + e * y2 + f * y]); }
      lx = x; ly = y;
    } else { if (cur) { const p = cur.pts, q = p[p.length - 1]; if (p.length > 1 && Math.hypot(q[0] - p[0][0], q[1] - p[0][1]) < 1e-6) p.pop(); cur.closed = p.length > 2; } lx = sx; ly = sy; cur = null; }
  }
  for (const l of out) { // un contorno che torna al punto di partenza è chiuso anche senza Z
    const p = l.pts, q = p[p.length - 1];
    if (!l.closed && p.length > 3 && Math.hypot(q[0] - p[0][0], q[1] - p[0][1]) < 1e-6) { p.pop(); l.closed = true; }
  }
  return out.filter(l => l.pts.length > 1);
}
export const cmdsToD = (cmds) => cmds.map(c => c[0] + c.slice(1).map(v => +v.toFixed(5)).join(' ')).join('');
