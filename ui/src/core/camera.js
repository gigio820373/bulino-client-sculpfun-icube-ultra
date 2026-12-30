// Fotocamera: impara dove cade ogni millimetro del piano, correggendo prospettiva e lente grandangolare.
import { newProject, newLayer, newObject } from './project.js'; import { translate } from './geometry.js'; import { getProfile } from './profiles.js';

/** Punti della griglia di calibrazione, in mm del documento (Y verso il basso). Ordine: per righe dall'alto. */
export function griglia(W = 150, H = getProfile().h, passo = 20, margine = 15) {
  const asse = (L) => { const n = Math.floor((L - 2 * margine) / passo + 1e-6) + 1, o = (L - (n - 1) * passo) / 2; return Array.from({ length: n }, (_, i) => o + i * passo); }, X = asse(W), Y = asse(H), p = []; for (const y of Y) for (const x of X) p.push([x, y]);
  return { nx: X.length, ny: Y.length, passo, punti: p, angoli: [0, X.length - 1, p.length - 1, p.length - X.length] };
}
export function progettoGriglia({ moduleW = 12, power = 60, speed = 6000, d = 3 } = {}) {
  const l = newLayer('riempi', 0, { name: 'Punti per la fotocamera', power, speed, fillBy: 'pezzo' }), G = griglia(); return newProject({ name: 'Calibrazione fotocamera', moduleW, layers: [l], objects: G.punti.map(([x, y], i) => newObject('ellipse', l.id, { w: d, h: d, name: `Punto ${i + 1}`, m: translate(x - d / 2, y - d / 2) })), notes: 'camera' });
}
/* ---------- modello: piano -> foto ---------- */
// p = [h0..h7, k1, k2, k3, cx, cy]; coordinate foto divise per metà del lato lungo e centrate.
export function proietta(p, x, y) {
  const X = x / 75 - 1, Y = y / 75 - 1, z = p[6] * X + p[7] * Y + 1, u = (p[0] * X + p[1] * Y + p[2]) / z, v = (p[3] * X + p[4] * Y + p[5]) / z, r2 = u * u + v * v, k = (1 + p[8] * r2 + p[9] * r2 * r2) / (1 + p[10] * r2); return [u * k + p[11], v * k + p[12]];
}
function risolvi(A, b) { const n = b.length; for (let c = 0; c < n; c++) { let m = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[m][c])) m = r; if (Math.abs(A[m][c]) < 1e-14) return null; [A[c], A[m]] = [A[m], A[c]];[b[c], b[m]] = [b[m], b[c]]; for (let r = c + 1; r < n; r++) { const k = A[r][c] / A[c][c]; for (let j = c; j < n; j++) A[r][j] -= k * A[c][j]; b[r] -= k * b[c]; } } for (let c = n - 1; c >= 0; c--) { for (let j = c + 1; j < n; j++) b[c] -= A[c][j] * b[j]; b[c] /= A[c][c]; } return b; }
/** Minimi quadrati di Levenberg-Marquardt sui parametri indicati da "liberi". */
export function adatta(p0, coppie, liberi) {
  let p = p0.slice(); const err = (q) => { const e = []; for (const [[x, y], [u, v]] of coppie) { const [a, b] = proietta(q, x, y); e.push(a - u, b - v); } return e; }, costo = (e) => e.reduce((s, v) => s + v * v, 0); let e = err(p), c = costo(e), lam = 1e-3;
  for (let it = 0; it < 80; it++) {
    const J = liberi.map(i => { const q = p.slice(), h = 1e-6; q[i] += h; const f = err(q); return f.map((v, k) => (v - e[k]) / h); }), n = liberi.length, A = Array.from({ length: n }, () => new Array(n).fill(0)), g = new Array(n).fill(0);
    for (let i = 0; i < n; i++) { for (let j = i; j < n; j++) { let s = 0; for (let k = 0; k < e.length; k++) s += J[i][k] * J[j][k]; A[i][j] = A[j][i] = s; } for (let k = 0; k < e.length; k++) g[i] -= J[i][k] * e[k]; }
    let ok = false; for (let t = 0; t < 12; t++) { const M = A.map((r, i) => r.map((v, j) => i === j ? v * (1 + lam) + 1e-12 : v)), d = risolvi(M, g.slice()); if (d && d.every(isFinite)) { const q = p.slice(); liberi.forEach((i, k) => { q[i] += d[k]; }); const f = err(q), cc = costo(f); if (cc < c) { ok = c - cc > 1e-14; p = q; e = f; c = cc; lam = Math.max(1e-9, lam / 5); break; } } lam *= 4; } if (!ok) break;
  } return { p, rms: Math.sqrt(c / coppie.length) };
}
const TUTTI = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], PIANO = [0, 1, 2, 3, 4, 5, 6, 7];
/* ---------- ricerca dei punti ---------- */
export const grigio = (im) => { const g = new Float32Array(im.width * im.height), d = im.data; for (let i = 0; i < g.length; i++) g[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]; return g; };
/** Macchie scure e tonde: soglia rispetto alla luminosità media attorno, così le ombre non disturbano. */
export function macchie(g, w, h) {
  const I = new Float64Array((w + 1) * (h + 1)); for (let y = 0; y < h; y++) { let s = 0; for (let x = 0; x < w; x++) { s += g[y * w + x]; I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + s; } }
  const R = Math.round(Math.max(w, h) / 22), b = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const x0 = Math.max(0, x - R), x1 = Math.min(w, x + R + 1), y0 = Math.max(0, y - R), y1 = Math.min(h, y + R + 1), m = (I[y1 * (w + 1) + x1] - I[y0 * (w + 1) + x1] - I[y1 * (w + 1) + x0] + I[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0)); if (g[y * w + x] < m * 0.82 - 4) b[y * w + x] = 1; }
  const out = [], st = []; for (let i = 0; i < b.length; i++) { if (b[i] !== 1) continue; b[i] = 2; st.push(i); let n = 0, sx = 0, sy = 0, sw = 0, x0 = w, x1 = 0, y0 = h, y1 = 0, xx = 0, yy = 0, xy = 0; while (st.length) { const j = st.pop(), x = j % w, y = (j - x) / w, q = 255 - g[j]; n++; sx += x * q; sy += y * q; sw += q; xx += x * x; yy += y * y; xy += x * y; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; for (const k of [x > 0 ? j - 1 : -1, x < w - 1 ? j + 1 : -1, y > 0 ? j - w : -1, y < h - 1 ? j + w : -1]) if (k >= 0 && b[k] === 1) { b[k] = 2; st.push(k); } }
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1; if (n < 12 || Math.max(bw, bh) > w / 9 || x0 === 0 || y0 === 0 || x1 === w - 1 || y1 === h - 1) continue; const f = n / (bw * bh); if (f < 0.55 || f > 0.95 || Math.max(bw, bh) / Math.min(bw, bh) > 2.6) continue; out.push({ x: sx / sw + 0.5, y: sy / sw + 0.5, n, d: Math.sqrt(4 * n / Math.PI) }); }
  return out;
}
/**
 * im: foto; ang: i quattro punti d'angolo indicati a mano (px) nell'ordine alto-sx, alto-dx, basso-dx, basso-sx.
 * Ritorna { p, w, h, H, n, tot, errore (mm), massimo (mm), trovati }.
 */
export function calibra(im, ang, G = griglia(), H = getProfile().h) {
  const w = im.width, h = im.height, S = Math.max(w, h) / 2, nz = (q) => [(q[0] - w / 2) / S, (q[1] - h / 2) / S], B = macchie(grigio(im), w, h).map(m => ({ ...m, q: nz([m.x, m.y]) })); if (B.length < G.punti.length * 0.5) throw new Error('Vedo troppo pochi punti: servono luce uniforme e punti ben scuri su fondo chiaro.');
  const lato = (Math.hypot(ang[1][0] - ang[0][0], ang[1][1] - ang[0][1]) / (G.nx - 1) + Math.hypot(ang[3][0] - ang[0][0], ang[3][1] - ang[0][1]) / (G.ny - 1)) / 2 / S, vicina = (q, lim, usate) => { let b = null, d = lim; for (const m of B) if (!usate?.has(m)) { const e = Math.hypot(m.q[0] - q[0], m.q[1] - q[1]); if (e < d) { d = e; b = m; } } return b; };
  const map = new Map(), usate = new Set(), lega = (i, m) => { map.set(i, m); usate.add(m); }; G.angoli.forEach((gi, k) => { const m = vicina(nz(ang[k]), lato * 0.6, usate); if (!m) throw new Error(`Vicino al cerchio ${k + 1} non trovo un punto: avvicinalo al centro del punto inciso.`); lega(gi, m); });
  let p = adatta([1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0], [...map].map(([i, m]) => [G.punti[i], m.q]), PIANO).p;
  // si parte dagli angoli e ci si allarga: a ogni giro il modello è più preciso e può cercare più lontano
  for (let giro = 0; giro < 14 && map.size < G.punti.length; giro++) {
    const cand = []; G.punti.forEach((g, i) => { if (map.has(i)) return; const vic = [i - 1, i + 1, i - G.nx, i + G.nx].filter(j => map.has(j) && Math.abs(G.punti[j][0] - g[0]) + Math.abs(G.punti[j][1] - g[1]) < G.passo * 1.01); if (!vic.length) return; const at = proietta(p, ...g); let dx = 0, dy = 0; for (const j of vic) { const z = proietta(p, ...G.punti[j]), m = map.get(j).q; dx += m[0] - z[0]; dy += m[1] - z[1]; } const q = [at[0] + dx / vic.length, at[1] + dy / vic.length], m = vicina(q, lato * 0.42, usate); if (m) cand.push([Math.hypot(m.q[0] - q[0], m.q[1] - q[1]), i, m]); });
    if (!cand.length) break; cand.sort((a, b) => a[0] - b[0]); for (const [, i, m] of cand) if (!usate.has(m) && !map.has(i)) lega(i, m);
    const c = [...map].map(([i, m]) => [G.punti[i], m.q]); p = adatta(p, c, c.length < 10 ? [...PIANO, 8] : c.length < 18 ? [...PIANO, 8, 9] : TUTTI).p;
  }
  let c = [...map]; const mm = (q) => { const e = c.map(([i, m]) => { const a = proietta(q, ...G.punti[i]), b = proietta(q, G.punti[i][0] + 1, G.punti[i][1]), s = Math.hypot(b[0] - a[0], b[1] - a[1]); return Math.hypot(a[0] - m.q[0], a[1] - m.q[1]) / s; }); return e; };
  let e = mm(p); const med = e.slice().sort((a, b) => a - b)[e.length >> 1]; const buoni = c.filter((_, i) => e[i] < Math.max(0.4, med * 5)); if (buoni.length < c.length && buoni.length >= 16) { c = buoni; p = adatta(p, c.map(([i, m]) => [G.punti[i], m.q]), TUTTI).p; e = mm(p); }
  if (c.length < Math.max(16, G.punti.length * 0.6)) throw new Error(`Ho riconosciuto solo ${c.length} punti su ${G.punti.length}: rifai la foto con più luce e controlla i quattro cerchi.`);
  const errore = Math.sqrt(e.reduce((s, v) => s + v * v, 0) / e.length); if (errore > 1.5) throw new Error('I punti non corrispondono alla griglia: controlla l’ordine dei quattro cerchi (1 in alto a sinistra, poi in senso orario).');
  return { p, w, h, H, n: c.length, tot: G.punti.length, errore, massimo: Math.max(...e), trovati: c.map(([, m]) => [m.x, m.y]) };
}
/** Vista dall'alto del piano: k pixel per mm. Funziona anche se la foto ha un'altra risoluzione con le stesse proporzioni. */
export function dallAlto(im, C, W, H, k) {
  if (Math.abs(im.width / im.height - C.w / C.h) > 0.01) throw new Error('La fotocamera usa un formato diverso da quello calibrato: ripeti la calibrazione.');
  const w = Math.round(W * k), h = Math.round(H * k), o = new Uint8ClampedArray(w * h * 4), S = Math.max(im.width, im.height) / 2, cx = im.width / 2, cy = im.height / 2, D = im.data, iw = im.width, dy = C.H - H;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const [u, v] = proietta(C.p, (x + 0.5) / k, (y + 0.5) / k + dy), a = u * S + cx - 0.5, b = v * S + cy - 0.5, i = Math.floor(a), j = Math.floor(b), d = (y * w + x) * 4; if (i < 0 || j < 0 || i >= iw - 1 || j >= im.height - 1) continue; const s = a - i, t = b - j, q = (j * iw + i) * 4, r = q + iw * 4; for (let c = 0; c < 3; c++) o[d + c] = (D[q + c] * (1 - s) + D[q + 4 + c] * s) * (1 - t) + (D[r + c] * (1 - s) + D[r + 4 + c] * s) * t; o[d + 3] = 255; }
  return { width: w, height: h, data: o };
}
/* ---------- oggetto sul piano ---------- */
/** Trova l'oggetto più grande che si stacca dallo sfondo. Misure in pixel: centro, lati e angolo (gradi, in senso orario) del rettangolo minimo. */
export function trovaOggetto(im) {
  const f = Math.max(1, Math.floor(Math.max(im.width, im.height) / 500)), w = Math.floor(im.width / f), h = Math.floor(im.height / f), px = new Float32Array(w * h * 3); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let r = 0, g = 0, b = 0; for (let j = 0; j < f; j++) for (let i = 0; i < f; i++) { const q = ((y * f + j) * im.width + x * f + i) * 4; r += im.data[q]; g += im.data[q + 1]; b += im.data[q + 2]; } const n = f * f, k = (y * w + x) * 3; px[k] = r / n; px[k + 1] = g / n; px[k + 2] = b / n; }
  // lo sfondo è il colore più comune lungo il bordo
  const bordo = [[], [], []], m = Math.max(2, Math.round(Math.min(w, h) * 0.03)); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (x < m || y < m || x >= w - m || y >= h - m) for (let c = 0; c < 3; c++) bordo[c].push(px[(y * w + x) * 3 + c]); const bg = bordo.map(v => v.sort((a, b) => a - b)[v.length >> 1]);
  const D = new Uint8Array(w * h), H = new Float64Array(256); for (let i = 0; i < D.length; i++) { D[i] = Math.min(255, Math.hypot(px[i * 3] - bg[0], px[i * 3 + 1] - bg[1], px[i * 3 + 2] - bg[2])); H[D[i]]++; }
  let tot = 0, best = 0, T = 30, wB = 0, sB = 0; for (let i = 0; i < 256; i++) tot += i * H[i]; for (let t = 0; t < 256; t++) { wB += H[t]; if (!wB) continue; const wF = D.length - wB; if (!wF) break; sB += t * H[t]; const v = wB * wF * (sB / wB - (tot - sB) / wF) ** 2; if (v > best) { best = v; T = t; } } T = Math.max(18, T);
  const vis = new Uint8Array(w * h), st = []; let G = null; for (let i = 0; i < D.length; i++) { if (vis[i] || D[i] <= T) continue; const P = []; vis[i] = 1; st.push(i); while (st.length) { const j = st.pop(), x = j % w; P.push(j); for (const k of [x > 0 ? j - 1 : -1, x < w - 1 ? j + 1 : -1, j - w, j + w]) if (k >= 0 && k < D.length && !vis[k] && D[k] > T) { vis[k] = 1; st.push(k); } } if (!G || P.length > G.length) G = P; }
  if (!G || G.length < w * h * 0.004) throw new Error('Non trovo un oggetto che si stacchi dallo sfondo: appoggialo su un fondo di colore diverso.'); if (G.length > w * h * 0.9) throw new Error('L’oggetto copre quasi tutto il piano: non riesco a distinguerlo dallo sfondo.');
  const P = G.map(j => [j % w, Math.floor(j / w)]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), mez = (l) => { const s = []; for (const q of l) { while (s.length > 1 && cr(s.at(-2), s.at(-1), q) <= 0) s.pop(); s.push(q); } s.pop(); return s; }, hull = [...mez(P), ...mez(P.slice().reverse())]; let R = null;
  for (let i = 0; i < hull.length; i++) { const a = hull[i], b = hull[(i + 1) % hull.length], t = Math.atan2(b[1] - a[1], b[0] - a[0]), c = Math.cos(t), s = Math.sin(t); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const [x, y] of hull) { const u = x * c + y * s, v = -x * s + y * c; if (u < u0) u0 = u; if (u > u1) u1 = u; if (v < v0) v0 = v; if (v > v1) v1 = v; } const A = (u1 - u0) * (v1 - v0); if (!R || A < R.A - 1e-6) R = { A, t, u0, u1, v0, v1, c, s }; }
  let L = R.u1 - R.u0 + 1, l = R.v1 - R.v0 + 1, ang = R.t * 180 / Math.PI; const u = (R.u0 + R.u1) / 2, v = (R.v0 + R.v1) / 2, x = u * R.c - v * R.s, y = u * R.s + v * R.c; while (ang > 45) { ang -= 90;[L, l] = [l, L]; } while (ang <= -45) { ang += 90;[L, l] = [l, L]; }
  const area = G.length, tondo = Math.abs(L / l - 1) < 0.08 && area / (L * l) > 0.7 && area / (L * l) < 0.86; return { x: (x + 0.5) * f, y: (y + 0.5) * f, w: L * f, h: l * f, angolo: tondo ? 0 : ang, tondo };
}
