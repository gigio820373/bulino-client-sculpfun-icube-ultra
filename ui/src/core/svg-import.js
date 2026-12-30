// Importazione SVG. Ritorna gli oggetti trovati e l'elenco di ciò che non è stato possibile importare.
import { mul, translate, scale, rotate, I, det } from './geometry.js';
import { cmdsToD, parsePath } from './path.js';

const UNIT = { '': 25.4 / 96, px: 25.4 / 96, mm: 1, cm: 10, in: 25.4, pt: 25.4 / 72, pc: 25.4 / 6, q: 0.25 };
export function lengthMm(v) { const m = /^\s*([-+]?[\d.]+(?:e[-+]?\d+)?)\s*([a-z]*)\s*$/i.exec(v || ''); if (!m || UNIT[m[2].toLowerCase()] === undefined) return null; return +m[1] * UNIT[m[2].toLowerCase()]; }
export function parseTransform(t) {
  let m = I; if (!t) return m; const re = /(matrix|translate|scale|rotate|skewX|skewY)\s*\(([^)]*)\)/g; let r;
  while ((r = re.exec(t))) {
    const a = r[2].trim().split(/[\s,]+/).map(Number); let n = I;
    if (r[1] === 'matrix') n = a; else if (r[1] === 'translate') n = translate(a[0], a[1] || 0); else if (r[1] === 'scale') n = scale(a[0], a[1] ?? a[0]);
    else if (r[1] === 'rotate') n = a.length > 2 ? mul(mul(translate(a[1], a[2]), rotate(a[0])), translate(-a[1], -a[2])) : rotate(a[0]);
    else if (r[1] === 'skewX') n = [1, 0, Math.tan(a[0] * Math.PI / 180), 1, 0, 0]; else n = [1, Math.tan(a[0] * Math.PI / 180), 0, 1, 0, 0];
    m = mul(m, n);
  } return m;
}
const f = (e, k, d = 0) => { const v = e.getAttribute(k); if (v === null || v === '') return d; const u = lengthMm(v); return /[a-z]/i.test(v.replace(/e[-+]?\d/i, '')) && u !== null ? u / UNIT.px : parseFloat(v) || d; };
const kids = (e) => { const r = []; for (let c = e.firstChild; c; c = c.nextSibling) if (c.nodeType === 1) r.push(c); return r; };
const tag = (e) => (e.localName || e.nodeName).toLowerCase().replace(/^.*:/, '');
const WHY = {
  text: 'testi: convertili in tracciati nel programma di origine, oppure riscrivili qui', image: 'immagini incorporate: importale come file separati', foreignobject: 'contenuto HTML incorporato', clippath: 'ritagli (clip): le forme sono state importate intere', mask: 'maschere: le forme sono state importate intere', filter: 'filtri ed effetti', pattern: 'motivi di riempimento', gradient: 'sfumature: importa la forma, non la sfumatura', marker: 'frecce e marcatori sulle linee', invalid: 'elementi con dati non validi', use: 'riferimenti a simboli mancanti'
};
function readCss(root) {
  const rules = []; const walk = (e) => { for (const c of kids(e)) { if (tag(c) === 'style') { const t = (c.textContent || '').replace(/\/\*[\s\S]*?\*\//g, ''); for (const m of t.matchAll(/([^{}]+)\{([^}]*)\}/g)) for (const s of m[1].split(',')) rules.push([s.trim(), m[2]]); } else walk(c); } }; walk(root); return rules;
}
const decl = (s) => { const o = {}; for (const p of String(s || '').split(';')) { const i = p.indexOf(':'); if (i > 0) o[p.slice(0, i).trim().toLowerCase()] = p.slice(i + 1).replace('!important', '').trim(); } return o; };

export function importSvg(doc) {
  const root = doc.documentElement; if (!root || tag(root) !== 'svg') throw new Error('Il file non contiene un disegno SVG valido.');
  const items = [], skipped = new Map(), css = readCss(root), byId = new Map(); const skip = (k) => skipped.set(k, (skipped.get(k) || 0) + 1);
  const index = (e) => { const i = e.getAttribute && e.getAttribute('id'); if (i) byId.set(i, e); kids(e).forEach(index); }; index(root);
  const vb = (root.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number), hasVb = vb.length === 4 && vb.every(isFinite) && vb[2] > 0 && vb[3] > 0;
  let w = lengthMm(root.getAttribute('width')), h = lengthMm(root.getAttribute('height')), assumed = false;
  if (w === null && h === null) assumed = true; if (hasVb) { if (w === null && h !== null) w = h * vb[2] / vb[3]; if (h === null && w !== null) h = w * vb[3] / vb[2]; if (w === null) { w = vb[2] * UNIT.px; h = vb[3] * UNIT.px; } }
  let base = scale(UNIT.px); if (hasVb) { const k = Math.min(w / vb[2], h / vb[3]); base = mul(translate((w - vb[2] * k) / 2, (h - vb[3] * k) / 2), mul(scale(k), translate(-vb[0], -vb[1]))); }
  const styleOf = (e, inh) => {
    const s = { ...inh }; const props = ['fill', 'stroke', 'display', 'visibility', 'clip-path', 'mask', 'filter', 'marker-start', 'marker-mid', 'marker-end']; for (const p of ['clip-path', 'mask', 'filter', 'display']) delete s[p];
    for (const p of props) { const v = e.getAttribute(p); if (v) s[p] = v; }
    const cls = (e.getAttribute('class') || '').split(/\s+/), id = e.getAttribute('id'), t = tag(e);
    for (const [sel, body] of css) if (sel === t || (sel[0] === '.' && cls.includes(sel.slice(1))) || (sel[0] === '#' && id === sel.slice(1)) || (sel.includes('.') && sel.split('.')[0] === t && cls.includes(sel.split('.')[1]))) Object.assign(s, decl(body));
    return Object.assign(s, decl(e.getAttribute('style')));
  };
  const geom = (e, t) => {
    if (t === 'path') return parsePath(e.getAttribute('d') || '');
    if (t === 'rect') { const x = f(e, 'x'), y = f(e, 'y'), W = f(e, 'width'), H = f(e, 'height'); if (!(W > 0 && H > 0)) return null; let rx = f(e, 'rx', -1), ry = f(e, 'ry', -1); if (rx < 0) rx = ry; if (ry < 0) ry = rx; rx = Math.min(Math.max(0, rx), W / 2); ry = Math.min(Math.max(0, ry), H / 2); return parsePath(rx && ry ? `M${x + rx} ${y}H${x + W - rx}A${rx} ${ry} 0 0 1 ${x + W} ${y + ry}V${y + H - ry}A${rx} ${ry} 0 0 1 ${x + W - rx} ${y + H}H${x + rx}A${rx} ${ry} 0 0 1 ${x} ${y + H - ry}V${y + ry}A${rx} ${ry} 0 0 1 ${x + rx} ${y}Z` : `M${x} ${y}h${W}v${H}h${-W}Z`); }
    if (t === 'circle' || t === 'ellipse') { const x = f(e, 'cx'), y = f(e, 'cy'), rx = t === 'circle' ? f(e, 'r') : f(e, 'rx'), ry = t === 'circle' ? rx : f(e, 'ry'); return rx > 0 && ry > 0 ? parsePath(`M${x + rx} ${y}A${rx} ${ry} 0 0 1 ${x - rx} ${y}A${rx} ${ry} 0 0 1 ${x + rx} ${y}Z`) : null; }
    if (t === 'line') return parsePath(`M${f(e, 'x1')} ${f(e, 'y1')}L${f(e, 'x2')} ${f(e, 'y2')}`);
    const n = (e.getAttribute('points') || '').trim().split(/[\s,]+/).map(Number); if (n.length < 4 || n.some(v => !isFinite(v))) return null; let d = ''; for (let i = 0; i + 1 < n.length; i += 2) d += (i ? 'L' : 'M') + n[i] + ' ' + n[i + 1]; return parsePath(d + (t === 'polygon' ? 'Z' : ''));
  };
  const walk = (e, m, inh, depth) => {
    if (depth > 60) return; const t = tag(e); if (['defs', 'style', 'title', 'desc', 'metadata', 'symbol', 'script', 'namedview', 'clippath', 'mask', 'marker', 'pattern', 'lineargradient', 'radialgradient', 'filter'].includes(t) && depth) return;
    const s = styleOf(e, inh); if (s.display === 'none') return; const M = mul(m, parseTransform(e.getAttribute('transform')));
    if (s['clip-path'] && s['clip-path'] !== 'none') skip('clippath'); if (s.mask && s.mask !== 'none') skip('mask'); if (s.filter && s.filter !== 'none') skip('filter');
    if (['path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon'].includes(t)) {
      if (s.visibility === 'hidden') return; let c; try { c = geom(e, t); } catch { skip('invalid'); return; } if (!c || c.length < 2) return; if (Math.abs(det(M)) < 1e-12) { skip('invalid'); return; }
      if (/url\(/.test(s.fill || '')) skip('gradient'); if (s['marker-start'] || s['marker-end'] || s['marker-mid']) skip('marker');
      const filled = (s.fill === undefined ? true : s.fill !== 'none') && t !== 'line', stroked = !!s.stroke && s.stroke !== 'none'; if (!filled && !stroked) return;
      items.push({ d: cmdsToD(c), m: M, filled, stroked, color: stroked ? s.stroke : s.fill || '#000000', name: e.getAttribute('id') || t }); return;
    }
    if (t === 'use') { const r = (e.getAttribute('href') || e.getAttribute('xlink:href') || '').replace('#', ''), q = byId.get(r); if (!q || depth > 20) { skip('use'); return; } const T = mul(M, translate(f(e, 'x'), f(e, 'y'))); if (tag(q) === 'symbol') { for (const c of kids(q)) walk(c, T, s, depth + 1); } else walk(q, T, s, depth + 1); return; }
    if (['text', 'image', 'foreignobject'].includes(t)) { skip(t); return; }
    for (const c of kids(e)) walk(c, M, s, depth + 1);
  };
  walk(root, base, {}, 0);
  return { items, w, h, skipped: [...skipped].map(([k, n]) => `${n} × ${WHY[k] || k}`), assumed };
}
