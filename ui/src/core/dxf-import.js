// Importazione DXF (testo). Curve convertite in archi Bézier o spezzate fini; ciò che non è supportato viene elencato.
import DxfParser from 'dxf-parser';
import { arcToCubics, cmdsToD } from './path.js';
import { mul, translate, scale, rotate, I } from './geometry.js';
const UNITS = { 0: 1, 1: 25.4, 2: 304.8, 4: 1, 5: 10, 6: 1000, 8: 25.4e-6, 9: 0.0254, 10: 914.4, 13: 0.001, 14: 100 };
const arc = (cx, cy, r, a0, a1) => { while (a1 <= a0 + 1e-9) a1 += 2 * Math.PI; const n = Math.max(1, Math.ceil((a1 - a0) / 3)), c = [['M', cx + r * Math.cos(a0), cy + r * Math.sin(a0)]]; let x = c[0][1], y = c[0][2]; for (let i = 1; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, u = cx + r * Math.cos(a), v = cy + r * Math.sin(a); c.push(...arcToCubics(x, y, r, r, 0, 0, 1, u, v)); x = u; y = v; } return c; };
function poly(vs, closed) {
  const c = [['M', vs[0].x, vs[0].y]], n = vs.length;
  for (let i = 0; i < (closed ? n : n - 1); i++) { const a = vs[i], b = vs[(i + 1) % n], k = a.bulge || 0; if (!k) c.push(['L', b.x, b.y]); else { const ch = Math.hypot(b.x - a.x, b.y - a.y), r = ch * (1 + k * k) / (4 * Math.abs(k)); c.push(...arcToCubics(a.x, a.y, r, r, 0, Math.abs(k) > 1 ? 1 : 0, k > 0 ? 1 : 0, b.x, b.y)); } }
  if (closed) c.push(['Z']); return c;
}
function spline(e) {
  const p = e.degreeOfSplineCurve || 3, P = e.controlPoints || [], U = e.knotValues || []; if (P.length < 2 || U.length < P.length + p + 1) { const F = e.fitPoints || P; return F.length > 1 ? poly(F, !!e.closed) : null; }
  const wts = e.weights && e.weights.length === P.length ? e.weights : null, n = P.length, a = U[p], b = U[n], N = Math.min(2000, Math.max(32, n * 16)), c = [];
  for (let s = 0; s <= N; s++) {
    const t = s === N ? b - (b - a) * 1e-9 : a + (b - a) * s / N; let k = p; while (k < n - 1 && t >= U[k + 1]) k++;
    const d = []; for (let j = 0; j <= p; j++) { const q = P[j + k - p], w = wts ? wts[j + k - p] : 1; d.push([q.x * w, q.y * w, w]); }
    for (let r = 1; r <= p; r++) for (let j = p; j >= r; j--) { const i = j + k - p, den = U[i + p - r + 1] - U[i], al = den ? (t - U[i]) / den : 0; d[j] = d[j].map((v, z) => (1 - al) * d[j - 1][z] + al * v); }
    c.push([s ? 'L' : 'M', d[p][0] / d[p][2], d[p][1] / d[p][2]]);
  } if (e.closed) c.push(['Z']); return c;
}
export function importDxf(text) {
  if (/^AutoCAD Binary DXF/.test(text)) throw new Error('È un DXF binario: esportalo come DXF ASCII.');
  let dxf; try { dxf = new DxfParser().parseSync(text); } catch { throw new Error('Il file DXF non è leggibile.'); } if (!dxf) throw new Error('Il file DXF è vuoto.');
  const u = dxf.header?.$INSUNITS ?? 0, k = UNITS[u] ?? 1, items = [], skipped = new Map(), base = scale(k, -k);
  const one = (e, m, depth) => {
    let c = null;
    switch (e.type) {
      case 'LINE': c = [['M', e.vertices[0].x, e.vertices[0].y], ['L', e.vertices[1].x, e.vertices[1].y]]; break;
      case 'LWPOLYLINE': case 'POLYLINE': if (e.vertices?.length > 1 && !e.is3dPolygonMesh && !e.isPolyfaceMesh) c = poly(e.vertices, !!e.shape); break;
      case 'CIRCLE': c = [...arc(e.center.x, e.center.y, e.radius, 0, 2 * Math.PI), ['Z']]; break;
      case 'ARC': c = arc(e.center.x, e.center.y, e.radius, e.startAngle, e.endAngle); break;
      case 'ELLIPSE': { const R = Math.hypot(e.majorAxisEndPoint.x, e.majorAxisEndPoint.y), t = Math.atan2(e.majorAxisEndPoint.y, e.majorAxisEndPoint.x); let a1 = e.endAngle ?? 2 * Math.PI; const a0 = e.startAngle ?? 0, full = Math.abs(a1 - a0 - 2 * Math.PI) < 1e-6 || a1 === a0; const q = arc(0, 0, 1, a0, full ? a0 + 2 * Math.PI : a1); if (full) q.push(['Z']); items.push({ d: cmdsToD(q), m: mul(m, mul(translate(e.center.x, e.center.y), mul(rotate(t * 180 / Math.PI), scale(R, R * e.axisRatio)))), layer: e.layer || '0', name: 'ellisse' }); return; }
      case 'SPLINE': c = spline(e); break;
      case 'INSERT': { const b = dxf.blocks?.[e.name]; if (b?.entities && depth < 12) { const T = mul(m, mul(translate(e.position.x, e.position.y), mul(rotate(e.rotation || 0), mul(scale(e.xScale || 1, e.yScale || 1), translate(-(b.position?.x || 0), -(b.position?.y || 0)))))); for (const q of b.entities) one(q, T, depth + 1); return; } break; }
      default:
    }
    if (!c) { skipped.set(e.type, (skipped.get(e.type) || 0) + 1); return; }
    items.push({ d: cmdsToD(c), m, layer: e.layer || '0', name: e.type.toLowerCase() });
  };
  for (const e of dxf.entities || []) one(e, base, 0);
  const names = { TEXT: 'testi', MTEXT: 'testi multilinea', DIMENSION: 'quote', HATCH: 'tratteggi', '3DFACE': 'facce 3D', POINT: 'punti', SOLID: 'riempimenti pieni', IMAGE: 'immagini', ATTDEF: 'attributi' };
  return { items, skipped: [...skipped].map(([t, n]) => `${n} × ${names[t] || t}`), unitless: u === 0, joined: joinOpen };
}
/** Unisce linee e archi consecutivi in contorni unici, così si possono riempire e tagliare in continuo. */
export function joinOpen(lines, tol = 0.02) {
  const closed = lines.filter(l => l.closed), pool = lines.filter(l => !l.closed).map(l => ({ ...l, pts: l.pts.slice() })), out = []; const near = (a, b) => Math.abs(a[0] - b[0]) < tol && Math.abs(a[1] - b[1]) < tol;
  while (pool.length) {
    const c = pool.pop(); let grew = true;
    while (grew) { grew = false; for (let i = 0; i < pool.length; i++) { const p = pool[i].pts, e = c.pts[c.pts.length - 1], s = c.pts[0]; let q = null; if (near(p[0], e)) q = p; else if (near(p[p.length - 1], e)) q = p.slice().reverse(); if (q) { c.pts.push(...q.slice(1)); pool.splice(i, 1); grew = true; break; } if (near(p[p.length - 1], s)) q = p; else if (near(p[0], s)) q = p.slice().reverse(); if (q) { c.pts.unshift(...q.slice(0, -1)); pool.splice(i, 1); grew = true; break; } } }
    if (c.pts.length > 3 && near(c.pts[0], c.pts[c.pts.length - 1])) { c.pts.pop(); c.closed = true; } out.push(c);
  } return [...closed, ...out];
}
export { I };
import { flatten, parsePath } from './path.js';
/** Un tracciato per ogni layer del DXF, con i segmenti consecutivi già uniti. */
export function mergeByLayer(items) {
  const by = new Map(); for (const i of items) { if (!by.has(i.layer)) by.set(i.layer, []); by.get(i.layer).push(...flatten(parsePath(i.d), i.m, 0.01)); }
  return [...by].map(([layer, lines]) => { const j = joinOpen(lines); return { layer, count: j.length, d: j.map(l => l.pts.map((p, i) => (i ? 'L' : 'M') + +p[0].toFixed(4) + ' ' + +p[1].toFixed(4)).join('') + (l.closed ? 'Z' : '')).join('') }; });
}
