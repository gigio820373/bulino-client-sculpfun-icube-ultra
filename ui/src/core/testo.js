// Testi come tracciati: caratteri pieni (TTF/OTF) e caratteri a linea singola (font SVG).
import { parsePath, flatten } from './path.js'; import { I } from './geometry.js'; import { norm, box, bend, densify, move } from './ops.js';
/** Font SVG a tratto singolo -> { units, glyphs }. */
export function parseStrokeFont(svg) {
  const dec = (s) => s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&apos;/g, "'").replace(/&amp;/g, '&'), at = (t, k) => new RegExp(`\\s${k}="([^"]*)"`).exec(t)?.[1];
  const face = /<font-face[^>]*>/.exec(svg)?.[0] || '', def = +(at(/<font\s[^>]*>/.exec(svg)?.[0] || '', 'horiz-adv-x') || 500), glyphs = new Map(); for (const m of svg.matchAll(/<glyph\s[^>]*>/g)) { const u = at(m[0], 'unicode'); if (u !== undefined && [...dec(u)].length === 1) glyphs.set(dec(u), { d: at(m[0], 'd') || '', adv: +(at(m[0], 'horiz-adv-x') || def) }); } if (!glyphs.size) throw new Error('Carattere a linea singola non valido.'); return { stroke: true, units: +(at(face, 'units-per-em') || 1000), glyphs };
}
const plain = (c) => c.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export const missing = (f, text) => [...new Set([...text].filter(c => c.trim() && (f.stroke ? !f.glyphs.has(c) && !f.glyphs.has(plain(c)) : f.charToGlyphIndex(c) === 0)))];
/** Ritorna { polys, closed }: contorni chiusi uniti per i caratteri pieni, linee aperte per quelli a tratto. Angolo in alto a sinistra in (0,0). */
export function layoutText(f, { text, size, align = 'left', spacing = 0, leading = 1.2, arc = 0 }) {
  const lines = String(text).split('\n'), adv = (l) => f.stroke ? [...l].reduce((s, c) => s + ((f.glyphs.get(c) || f.glyphs.get(plain(c)))?.adv ?? f.units * 0.4) / f.units * size + spacing * size, 0) : f.getAdvanceWidth(l, size, { letterSpacing: spacing }), W = lines.map(adv), mw = Math.max(...W), x0 = (i) => align === 'center' ? (mw - W[i]) / 2 : align === 'right' ? mw - W[i] : 0; let polys = [];
  if (f.stroke) lines.forEach((l, i) => { let x = x0(i); const k = size / f.units, y = i * size * leading; for (const c of l) { const g = f.glyphs.get(c) || f.glyphs.get(plain(c)); if (g?.d) polys.push(...flatten(parsePath(g.d), [k, 0, 0, -k, x, y], 0.01).map(q => q.closed ? [...q.pts, q.pts[0]] : q.pts)); x += (g?.adv ?? f.units * 0.4) * k + spacing * size; } });
  else { let d = ''; lines.forEach((l, i) => { d += f.getPath(l, x0(i), i * size * leading, size, { letterSpacing: spacing }).toPathData(4); }); polys = d ? norm(flatten(parsePath(d), I, 0.004 + size * 0.0003).filter(p => p.pts.length > 2).map(p => p.pts), 'nonzero') : []; }
  if (!polys.length) throw new Error('Il testo non contiene caratteri visibili in questo carattere.'); if (arc) polys = bend(polys.map(p => densify(p, Math.max(0.15, size / 40), !f.stroke)), arc, 0); const b = box(polys); return { polys: move(polys, -b.x0, -b.y0), closed: !f.stroke };
}
