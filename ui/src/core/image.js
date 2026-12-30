// Preparazione delle immagini. Livelli: 0 = nero (inciso), 255 = bianco (non inciso).
import { apply, invert, mul, rotate, emptyBox, addPt } from './geometry.js';
import { imageQuad } from './shapes.js';

export const DITHERS = {
  soglia: 'Soglia bianco e nero', floyd: 'Floyd–Steinberg', jarvis: 'Jarvis', stucki: 'Stucki', atkinson: 'Atkinson', ordinato: 'Ordinato (Bayer 8×8)', retino: 'Retino a punti', grigi: 'Scala di grigi (potenza variabile)', rilievo: 'Rilievo a strati (più passaggi dove è scuro)'
};
/** RGBA -> grigio (Rec. 709) + trasparenza, con tabelle delle somme per il ricampionamento. */
export function prepareSource({ width, height, data }) {
  const n = width * height, gray = new Uint8Array(n), alpha = new Uint8Array(n);
  for (let i = 0, p = 0; i < n; i++, p += 4) { gray[i] = Math.round(0.2126 * data[p] + 0.7152 * data[p + 1] + 0.0722 * data[p + 2]); alpha[i] = data[p + 3]; }
  const W = width + 1, sg = new Float64Array(W * (height + 1)), sa = new Float64Array(W * (height + 1));
  for (let y = 0; y < height; y++) {
    let rg = 0, ra = 0;
    for (let x = 0; x < width; x++) { const a = alpha[y * width + x]; rg += gray[y * width + x] * a; ra += a; const k = (y + 1) * W + x + 1; sg[k] = sg[k - W] + rg; sa[k] = sa[k - W] + ra; }
  }
  return { width, height, gray, alpha, sg, sa };
}
export function adjustLut({ brightness = 0, contrast = 0, gamma = 1, invert: inv = false, black = 0, white = 255 }) {
  const c = Math.max(-99, Math.min(99, contrast)) * 2.55, f = (259 * (c + 255)) / (255 * (259 - c)), lut = new Float32Array(256);
  for (let i = 0; i < 256; i++) {
    const q = Math.max(0, Math.min(255, (i - black) * 255 / Math.max(1, white - black)));
    let v = f * (q + brightness * 1.275 - 128) + 128;
    v = Math.max(0, Math.min(255, v)); v = 255 * Math.pow(v / 255, 1 / Math.max(0.05, gamma)); if (inv) v = 255 - v;
    lut[i] = v;
  }
  return lut;
}
const KERNELS = {
  floyd: [16, [[1, 0, 7], [-1, 1, 3], [0, 1, 5], [1, 1, 1]]],
  jarvis: [48, [[1, 0, 7], [2, 0, 5], [-2, 1, 3], [-1, 1, 5], [0, 1, 7], [1, 1, 5], [2, 1, 3], [-2, 2, 1], [-1, 2, 3], [0, 2, 5], [1, 2, 3], [2, 2, 1]]],
  stucki: [42, [[1, 0, 8], [2, 0, 4], [-2, 1, 2], [-1, 1, 4], [0, 1, 8], [1, 1, 4], [2, 1, 2], [-2, 2, 1], [-1, 2, 2], [0, 2, 4], [1, 2, 2], [2, 2, 1]]],
  atkinson: [8, [[1, 0, 1], [2, 0, 1], [-1, 1, 1], [0, 1, 1], [1, 1, 1], [0, 2, 1]]]
};
const BAYER = (() => { let m = [[0]]; for (let k = 0; k < 3; k++) { const n = m.length, r = Array.from({ length: n * 2 }, () => new Array(n * 2)); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = m[y][x] * 4; r[y][x] = v; r[y][x + n] = v + 2; r[y + n][x] = v + 3; r[y + n][x + n] = v + 1; } m = r; } return m; })();

// Il coseno del retino non ha valori distribuiti in modo uniforme: questa tabella li corregge, così i toni restano fedeli.
const SCREEN = (() => { const n = 128, h = new Float64Array(257); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) h[1 + Math.min(255, Math.floor(((Math.cos(2 * Math.PI * x / n) + Math.cos(2 * Math.PI * y / n)) / 4 + 0.5) * 256))]++; for (let i = 1; i < 257; i++) h[i] = h[i] / (n * n) + h[i - 1]; return h; })();

/** Griglia di grigi (Float32, 0..255) -> intensità di incisione Uint8 (0 = spento, 255 = pieno). */
/** Livelli automatici: punto di nero e di bianco che scartano l'1% estremo. */
export function autoLevels(src) { const h = new Float64Array(256); let n = 0; for (let i = 0; i < src.gray.length; i++) if (src.alpha[i] > 127) { h[src.gray[i]]++; n++; } let a = 0, b = 255, s = 0; while (a < 254 && (s += h[a]) < n * 0.01) a++; s = 0; while (b > a + 1 && (s += h[b]) < n * 0.01) b--; return b - a < 16 ? { black: 0, white: 255 } : { black: a, white: b }; }
function blur(g, w, h, r) { const t = new Float32Array(g.length), o = new Float32Array(g.length), k = 2 * r + 1; for (let y = 0; y < h; y++) { let s = 0; for (let i = -r; i <= r; i++) s += g[y * w + Math.max(0, Math.min(w - 1, i))]; for (let x = 0; x < w; x++) { t[y * w + x] = s / k; s += g[y * w + Math.min(w - 1, x + r + 1)] - g[y * w + Math.max(0, x - r)]; } } for (let x = 0; x < w; x++) { let s = 0; for (let i = -r; i <= r; i++) s += t[Math.max(0, Math.min(h - 1, i)) * w + x]; for (let y = 0; y < h; y++) { o[y * w + x] = s / k; s += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x]; } } return o; }
/** Nitidezza ed effetto schizzo, calcolati alla risoluzione di incisione. */
export function enhance(g, w, h, { sharpen = 0, edges = false }) { if (edges) { const b = blur(blur(g, w, h, 2), w, h, 2), o = new Float32Array(g.length); for (let i = 0; i < o.length; i++) o[i] = Math.max(0, Math.min(255, 255 * (g[i] + 1) / (b[i] + 1) * 1.02 - 12)); return o; } if (!sharpen) return g; const b = blur(g, w, h, 2), o = new Float32Array(g.length); for (let i = 0; i < o.length; i++) o[i] = g[i] >= 254.9 && b[i] >= 254.9 ? 255 : Math.max(0, Math.min(255, g[i] + (g[i] - b[i]) * sharpen / 50)); return o; }
const MASKS = { cerchio: (x, y) => (x * 2 - 1) ** 2 + (y * 2 - 1) ** 2 <= 1, arrotondato: (x, y, w, h) => { const r = 0.15 * Math.min(w, h), dx = Math.max(r - x * w, x * w - (w - r), 0), dy = Math.max(r - y * h, y * h - (h - r), 0); return dx * dx + dy * dy <= r * r; }, cuore: (x, y) => { const a = (x - 0.5) * 2.5, b = (0.46 - y) * 2.5; return (a * a + b * b - 1) ** 3 - a * a * b ** 3 <= 0; }, esagono: (x, y) => Math.abs(x - 0.5) <= 0.5 - Math.abs(y - 0.5) * 0.5 };
export const MASK_NAMES = { nessuna: 'Nessuna', cerchio: 'Cerchio', arrotondato: 'Angoli tondi', cuore: 'Cuore', esagono: 'Esagono' };
export function dither(grid, w, h, method, threshold = 128) {
  const out = new Uint8Array(w * h);
  if (method === 'grigi' || method === 'rilievo') { for (let i = 0; i < out.length; i++) out[i] = 255 - Math.round(Math.max(0, Math.min(255, grid[i]))); return out; }
  if (method === 'ordinato') { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) out[y * w + x] = grid[y * w + x] + (128 - threshold) < (BAYER[y & 7][x & 7] + 0.5) * 4 ? 255 : 0; return out; }
  if (method === 'retino') {
    const c = 6;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const u = (x + y) * Math.SQRT1_2, v = (x - y) * Math.SQRT1_2;
      const q = Math.min(255.999, ((Math.cos(2 * Math.PI * u / c) + Math.cos(2 * Math.PI * v / c)) / 4 + 0.5) * 256), k = Math.floor(q), t = SCREEN[k] + (SCREEN[k + 1] - SCREEN[k]) * (q - k);
      out[y * w + x] = 255 - grid[y * w + x] - (128 - threshold) > t * 255 + 0.001 ? 255 : 0;
    } return out;
  }
  if (method === 'soglia' || !KERNELS[method]) { for (let i = 0; i < out.length; i++) out[i] = grid[i] < threshold ? 255 : 0; return out; }
  const [div, ker] = KERNELS[method], g = Float32Array.from(grid);
  for (let y = 0; y < h; y++) {
    const rev = y & 1;
    for (let k = 0; k < w; k++) {
      const x = rev ? w - 1 - k : k, i = y * w + x, v = g[i], on = v < threshold, e = v - (on ? 0 : 255);
      out[i] = on ? 255 : 0; if (grid[i] >= 254.5) { out[i] = 0; continue; } // il bianco puro resta pulito
      for (const [dx, dy, q] of ker) { const X = x + (rev ? -dx : dx), Y = y + dy; if (X >= 0 && X < w && Y < h) g[Y * w + X] += e * q / div; }
    }
  }
  return out;
}

/**
 * Porta l'immagine (con posizione, rotazione, specchi e ritaglio) su una griglia allineata alle linee del laser.
 * pitch = passo tra i punti lungo la linea, interval = distanza tra le linee, angle = angolo delle linee nel documento.
 */
export function rasterize(src, o, { angle = 0, interval = 0.1, pitch = interval, maxCells = 24e6 } = {}) {
  const R = rotate(-angle), q = imageQuad(o).map(([x, y]) => apply(R, x, y)), b = emptyBox(); for (const p of q) addPt(b, ...p);
  const w = Math.max(1, Math.round((b.x1 - b.x0) / pitch)), h = Math.max(1, Math.round((b.y1 - b.y0) / interval));
  if (w * h > maxCells) throw new Error('Immagine troppo densa: aumenta la distanza tra le linee o riduci le dimensioni.');
  const toLocal = invert(mul(R, o.m)); if (!toLocal) throw new Error('L’immagine ha dimensione zero.');
  const im = { brightness: 0, contrast: 0, gamma: 1, invert: false, crop: { x: 0, y: 0, w: 1, h: 1 }, ...o.img }, c = im.crop, lut = adjustLut(im);
  const cw = c.w * src.width, ch = c.h * src.height, cx = c.x * src.width, cy = c.y * src.height, kx = cw / o.w, ky = ch / o.h;
  const fx = Math.max(1, (Math.abs(toLocal[0]) * pitch + Math.abs(toLocal[2]) * interval) * kx) / 2, fy = Math.max(1, (Math.abs(toLocal[1]) * pitch + Math.abs(toLocal[3]) * interval) * ky) / 2;
  const inMask = MASKS[im.mask]; let grid = new Float32Array(w * h).fill(255); const W = src.width + 1, sg = src.sg, sa = src.sa;
  const xmin = Math.max(0, Math.floor(cx)), xmax = Math.min(src.width, Math.ceil(cx + cw)), ymin = Math.max(0, Math.floor(cy)), ymax = Math.min(src.height, Math.ceil(cy + ch));
  for (let j = 0; j < h; j++) {
    const v = b.y0 + (j + 0.5) * interval;
    for (let i = 0; i < w; i++) {
      const u = b.x0 + (i + 0.5) * pitch, lx = toLocal[0] * u + toLocal[2] * v + toLocal[4], ly = toLocal[1] * u + toLocal[3] * v + toLocal[5];
      if (lx < 0 || ly < 0 || lx > o.w || ly > o.h || (inMask && !inMask(lx / o.w, ly / o.h, o.w * Math.hypot(o.m[0], o.m[1]), o.h * Math.hypot(o.m[2], o.m[3])))) continue;
      const px = cx + lx * kx, py = cy + ly * ky;
      let x0 = Math.max(xmin, Math.round(px - fx)), x1 = Math.min(xmax, Math.round(px + fx)), y0 = Math.max(ymin, Math.round(py - fy)), y1 = Math.min(ymax, Math.round(py + fy));
      if (x1 <= x0) { x0 = Math.max(xmin, Math.min(xmax - 1, Math.floor(px))); x1 = x0 + 1; } if (y1 <= y0) { y0 = Math.max(ymin, Math.min(ymax - 1, Math.floor(py))); y1 = y0 + 1; }
      const A = sa[y1 * W + x1] - sa[y0 * W + x1] - sa[y1 * W + x0] + sa[y0 * W + x0];
      if (A <= 0) continue;
      const g = (sg[y1 * W + x1] - sg[y0 * W + x1] - sg[y1 * W + x0] + sg[y0 * W + x0]) / A, al = A / ((x1 - x0) * (y1 - y0) * 255);
      grid[j * w + i] = 255 + (lut[Math.max(0, Math.min(255, Math.round(g)))] - 255) * al;
    }
  }
  if (im.sharpen || im.edges) grid = enhance(grid, w, h, im);
  return { grid, w, h, u0: b.x0, v0: b.y0, pitch, interval, angle };
}
