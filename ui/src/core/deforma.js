// Deformazioni e disposizione lungo un tracciato. Lavora su spezzate in mm.
import { boxOfLines, polyLength, polyArea } from './geometry.js'; import { densify } from './ops.js';
export const STILI = { arco: 'Arco', rigonfia: 'Rigonfiamento', onda: 'Onda', bandiera: 'Bandiera', trapezio: 'Trapezio', prospettiva: 'Prospettiva', inclina: 'Inclinazione', torsione: 'Torsione', cilindro: 'Oggetto tondo (compensa la curva)' };
/** lines: [{pts, closed}]; forza −100..100; diametro solo per il cilindro. */
export function deforma(lines, stile, { forza = 40, diametro = 60, asse = 'v' } = {}) {
  const b = boxOfLines(lines), w = b.x1 - b.x0 || 1, h = b.y1 - b.y0 || 1, cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2, k = forza / 100, step = Math.max(0.1, Math.min(0.6, Math.max(w, h) / 200)); let f;
  if (stile === 'arco') f = (u, v) => [u, v - k * h * 1.2 * (1 - (2 * u - 1) ** 2) / 1]; else if (stile === 'rigonfia') f = (u, v) => [u, 0.5 * h + (v - 0.5 * h) * (1 + k * 1.2 * (1 - (2 * u - 1) ** 2))];
  else if (stile === 'onda') f = (u, v) => [u, v + k * h * 0.6 * Math.sin(2 * Math.PI * u)]; else if (stile === 'bandiera') f = (u, v) => [u, v + k * h * 0.45 * Math.sin(3 * Math.PI * u) * (0.4 + 0.6 * u)];
  else if (stile === 'trapezio') f = (u, v) => [0.5 + (u - 0.5) * (1 - Math.abs(k) * 0.85 * (k > 0 ? 1 - v / h : v / h)), v]; else if (stile === 'prospettiva') f = (u, v) => { const z = 1 + Math.abs(k) * 1.6 * (k > 0 ? u : 1 - u); return [u, h / 2 + (v - h / 2) / z]; };
  else if (stile === 'inclina') f = (u, v) => [u + k * (0.5 - v / h) * h / w, v]; else if (stile !== 'torsione' && stile !== 'cilindro') throw new Error('Deformazione sconosciuta.');
  let g = f && ((x, y) => { const [u, v] = f((x - b.x0) / w, y - b.y0); return [b.x0 + u * w, b.y0 + v]; });
  if (stile === 'torsione') { const R = Math.hypot(w, h) / 2; g = (x, y) => { const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy), a = k * Math.PI * (1 - r / R); return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)]; }; }
  if (stile === 'cilindro') { const r = diametro / 2, s = asse === 'v' ? w : h; if (s / r > Math.PI * 0.9) throw new Error('Il disegno è troppo largo per questo diametro.'); g = (x, y) => asse === 'v' ? [cx + r * Math.sin((x - cx) / r), y] : [x, cy + r * Math.sin((y - cy) / r)]; }
  return lines.map(l => ({ closed: l.closed, pts: densify(l.pts, step, l.closed).map(p => g(p[0], p[1])) }));
}
/** Quanto si allontana la superficie dal fuoco ai bordi del disegno, in mm. */
export const sfuoco = (larghezza, diametro) => { const r = diametro / 2, a = larghezza / 2 / r; return a >= Math.PI / 2 ? r : r * (1 - Math.cos(a)); };
const lunghezze = (pts) => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return L; };
/** Punto e direzione a una distanza s dall'inizio del tracciato. */
export function punto(pts, L, s) { const T = L.at(-1); s = Math.max(0, Math.min(T, s)); let a = 0, b = L.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (L[m] <= s) a = m; else b = m; } const d = L[b] - L[a] || 1, t = (s - L[a]) / d; return { x: pts[a][0] + (pts[b][0] - pts[a][0]) * t, y: pts[a][1] + (pts[b][1] - pts[a][1]) * t, u: [(pts[b][0] - pts[a][0]) / d, (pts[b][1] - pts[a][1]) / d] }; }
/** Appoggia un disegno (per esempio un testo) su un tracciato. base = quota y della linea di base; sposta = distanza dalla linea; inizio 0..1. */
export function lungo(lines, guida, { base, dove = 'centro', dist = 0, inverti = false } = {}) {
  let G = guida.pts.slice(); if (guida.closed) { // verso orario e partenza dal basso: il testo al centro finisce in alto, diritto
    if (polyArea(G) < 0) G.reverse(); let k = 0; for (let i = 1; i < G.length; i++) if (G[i][1] > G[k][1]) k = i; G = [...G.slice(k), ...G.slice(0, k + 1)]; } if (inverti) G.reverse(); const L = lunghezze(G), T = L.at(-1), b = boxOfLines(lines), w = b.x1 - b.x0; if (w > T + 1e-6) throw new Error(`Il testo è lungo ${w.toFixed(0)} mm, il tracciato solo ${T.toFixed(0)}: riduci il testo.`); const s0 = dove === 'inizio' ? 0 : dove === 'fine' ? T - w : (T - w) / 2, by = base ?? b.y1;
  // la direzione viene mediata su un breve tratto, così gli spigoli non spezzano le lettere
  const at = (s) => { const p = punto(G, L, s), m = Math.min(1.5, T / 20), q = punto(G, L, s - m), r = punto(G, L, s + m); let u = [r.x - q.x, r.y - q.y]; const l = Math.hypot(...u); return { ...p, u: l > 1e-9 ? [u[0] / l, u[1] / l] : p.u }; };
  return lines.map(l => ({ closed: l.closed, pts: densify(l.pts, 0.3, l.closed).map(([x, y]) => { const q = at(s0 + x - b.x0), h = by - y + dist; return [q.x + q.u[1] * h, q.y - q.u[0] * h]; }) }));
}
/** Posizioni equidistanti lungo un tracciato, con l'angolo della tangente. */
export function posti(guida, n) { const G = guida.closed ? [...guida.pts, guida.pts[0]] : guida.pts, L = lunghezze(G), T = polyLength(G), out = []; for (let i = 0; i < n; i++) { const q = punto(G, L, guida.closed ? T * i / n : n < 2 ? T / 2 : T * i / (n - 1)); out.push({ x: q.x, y: q.y, a: Math.atan2(q.u[1], q.u[0]) * 180 / Math.PI }); } return out; }
/**
 * Stampa e taglia: porta due punti del disegno (a1, a2) sui due punti misurati (b1, b2), nelle stesse coordinate.
 * Senza scala il centro dei due riferimenti coincide e l'errore si divide a metà. Ritorna { m, scala, angolo, errore }.
 */
export function registra(a1, a2, b1, b2, { scala = false } = {}) {
  const u = [a2[0] - a1[0], a2[1] - a1[1]], v = [b2[0] - b1[0], b2[1] - b1[1]], lu = Math.hypot(...u), lv = Math.hypot(...v); if (lu < 5 || lv < 5) throw new Error('I due riferimenti sono troppo vicini: mettili ad almeno 5 mm.'); const k = lv / lu, t = Math.atan2(v[1], v[0]) - Math.atan2(u[1], u[0]), s = scala ? k : 1, c = Math.cos(t) * s, n = Math.sin(t) * s, ca = [(a1[0] + a2[0]) / 2, (a1[1] + a2[1]) / 2], cb = [(b1[0] + b2[0]) / 2, (b1[1] + b2[1]) / 2];
  return { m: [c, n, -n, c, cb[0] - c * ca[0] + n * ca[1], cb[1] - n * ca[0] - c * ca[1]], scala: k, angolo: t * 180 / Math.PI, errore: Math.abs(lv - lu * s) / 2 };
}
