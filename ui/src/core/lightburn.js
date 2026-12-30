// Legge i progetti (.lbrn, .lbrn2) e le librerie di materiali (.clb) di LightBurn.
// Il formato non è documentato dal produttore: la lettura è stata verificata su file reali, confrontando il risultato con la miniatura contenuta nel file.
import { mul, apply, boxOfLines, det } from './geometry.js'; import { flatten, cmdsToD, parsePath } from './path.js'; import { localCmds } from './shapes.js'; import { newLayer, newObject, IMG_DEFAULTS, uid } from './project.js';
const kids = (e) => { const r = []; for (let n = e.firstChild; n; n = n.nextSibling) if (n.nodeType === 1) r.push(n); return r; }, tag = (e) => e.localName || e.nodeName, child = (e, t) => kids(e).find(k => tag(k) === t), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const vals = (e) => { const o = {}; for (const k of kids(e)) if (k.hasAttribute('Value')) o[tag(k)] = k.getAttribute('Value'); return o; };
const DITHER = { threshold: 'soglia', ordered: 'ordinato', dithered: 'floyd', atkinson: 'atkinson', stucki: 'stucki', jarvis: 'jarvis', newsprint: 'retino', halftone: 'retino', sketch: 'soglia', grayscale: 'grigi' };

/** Impostazioni di taglio di LightBurn -> valori di Bulino. La velocità passa da mm/s a mm/min. */
export function leggiTaglio(e, maxFeed = 10000) {
  const v = vals(e), n = (k, d) => { const x = parseFloat(v[k]); return isFinite(x) ? x : d; }, on = (k) => v[k] === '1' || v[k] === 'True', type = e.getAttribute('type') || 'Cut', speed0 = n('speed', 100) * 60, speed = clamp(Math.round(speed0), 1, maxFeed), passes = clamp(Math.round(n('numPasses', 1)), 1, 100), power = clamp(n('maxPower', 20), 0, 100);
  const mode = /^image/i.test(type) ? 'immagine' : /^offset/i.test(type) ? 'concentrico' : /^scan/i.test(type) ? 'riempi' : speed <= 900 || passes > 1 ? 'taglio' : 'linea', fill = mode !== 'taglio' && mode !== 'linea';
  const l = { mode, speed, power, passes, minPower: mode === 'immagine' ? clamp(n('minPower', 0), 0, power) : 0 };
  if (fill) Object.assign(l, { interval: clamp(n('interval', 0.1), 0.02, 10), angle: clamp(n('angle', 0), -360, 360), bidirectional: v.bidir === undefined || on('bidir'), crossHatch: on('crossHatch'), overscan: v.overscan === undefined || !on('overscan') ? (mode === 'concentrico' ? 0 : 2.5) : clamp(n('overscanPercent', 2.5) / 100 * speed / 60, 0.5, 15) });
  if (mode === 'riempi') { l.outline = /cut/i.test(type); l.ramp = clamp(n('rampLength', 0), 0, 10); l.fillBy = { mergeAll: 'tutto', individual: 'pezzo' }[v.scanOpt] || 'auto'; }
  if (mode === 'immagine') l.dither = DITHER[(v.ditherMode || '').toLowerCase()] || 'floyd';
  if (!fill) { l.kerf = clamp(n('kerf', 0) * 2, -2, 2); if (on('perforate')) { l.dashOn = clamp(n('perfLen', 0), 0, 100); l.dashOff = clamp(n('perfSkip', 0), 0, 100); } if (mode === 'taglio' && on('tabsEnabled')) { l.tabsN = clamp(Math.round(n('tabCount', 1)), 1, 50); l.tabsW = clamp(n('tabSize', 0.5), 0.1, 10); } if (mode === 'taglio') l.overcut = clamp(n('overcut', 0), 0, 20); }
  return { l, index: Math.round(n('index', 0)), name: v.name || '', output: v.doOutput === undefined || on('doOutput'), tool: /^tool/i.test(type), limited: speed0 > maxFeed + 1, priority: n('priority', 0) };
}
/** Vertici compatti di .lbrn2: "V x y c0x.. c0y.. c1x.. c1y..". Le maniglie senza coordinata y sono segnaposto. */
export function leggiVertici(t) { const out = [], re = /V\s*(-?[\d.eE+-]+)\s+(-?[\d.eE+-]+)([^V]*)/g; let m; while ((m = re.exec(t))) { const c = {}, q = /c([01])([xy])\s*(-?[\d.]+(?:[eE][+-]?\d+)?)/g; let k; while ((k = q.exec(m[3]))) c[k[1] + k[2]] = +k[3]; out.push({ x: +m[1], y: +m[2], o: '0y' in c ? [c['0x'], c['0y']] : null, i: '1y' in c ? [c['1x'], c['1y']] : null }); } return out; }
function tracciato(V, prims) {
  const c = []; let last = -1, start = -1; const curve = (a, b) => V[a].o || V[b].i;
  const seg = (a, b, bez) => { if (!V[a] || !V[b]) return; if (a !== last) { c.push(['M', V[a].x, V[a].y]); start = a; } if (bez && curve(a, b)) { const p = V[a].o || [V[a].x, V[a].y], q = V[b].i || [V[b].x, V[b].y]; c.push(['C', ...p, ...q, V[b].x, V[b].y]); } else if (b !== start) c.push(['L', V[b].x, V[b].y]); if (b === start) { c.push(['Z']); last = -1; } else last = b; };
  if (typeof prims === 'string') { const closed = /closed/i.test(prims), n = V.length; for (let i = 0; i < n - 1; i++) seg(i, i + 1, true); if (closed && n > 2) seg(n - 1, 0, true); } else for (const [t, a, b] of prims) seg(a, b, t === 'B'); return c;
}
export function leggiLightBurn(doc, { maxFeed = 10000 } = {}) {
  const root = doc.documentElement; if (!root || tag(root) !== 'LightBurnProject') throw new Error('Questo non è un progetto di LightBurn.');
  const vert = new Map(), prim = new Map(), blob = new Map(), sets = new Map(), objs = [], texts = [], skipped = new Map(), notes = [], skip = (t) => skipped.set(t, (skipped.get(t) || 0) + 1);
  const W0 = [1, 0, 0, -1, 0, 0]; // LightBurn: Y verso l'alto; documento: Y verso il basso
  for (const e of kids(root)) if (/^CutSetting/.test(tag(e))) { const s = leggiTaglio(e, maxFeed); s.sub = kids(e).filter(k => /^SubLayer/i.test(tag(k))).map(k => leggiTaglio(k, maxFeed)); sets.set(s.index, s); }
  const xf = (e) => { const x = child(e, 'XForm'), v = x ? x.textContent.trim().split(/\s+/).map(Number) : []; return v.length === 6 && v.every(isFinite) ? v : [1, 0, 0, 1, 0, 0]; }, A = (e, k, d = 0) => { const v = parseFloat(e.getAttribute(k)); return isFinite(v) ? v : d; };
  const pathOf = (e) => {
    const vl = child(e, 'VertList'), pl = child(e, 'PrimList'); let V, P;
    if (vl || pl || e.hasAttribute('VertID')) { const vi = e.getAttribute('VertID'), pi = e.getAttribute('PrimID'); V = vl ? leggiVertici(vl.textContent) : vert.get(vi); if (vl && vi) vert.set(vi, V); if (pl) { const t = pl.textContent.trim(); P = /^(line|bezier|poly)/i.test(t) ? t : [...t.matchAll(/([LB])\s*(\d+)\s+(\d+)/g)].map(m => [m[1], +m[2], +m[3]]); if (pi) prim.set(pi, P); } else P = prim.get(pi) ?? 'LineClosed'; }
    else { V = []; P = []; for (const k of kids(e)) if (tag(k) === 'V') V.push({ x: A(k, 'vx'), y: A(k, 'vy'), o: k.hasAttribute('c0y') ? [A(k, 'c0x'), A(k, 'c0y')] : null, i: k.hasAttribute('c1y') ? [A(k, 'c1x'), A(k, 'c1y')] : null }); else if (tag(k) === 'P') P.push([k.getAttribute('T') || 'L', +k.getAttribute('p0'), +k.getAttribute('p1')]); }
    return V?.length ? tracciato(V, P) : [];
  };
  const walk = (e, m, group, idx, depth) => {
    if (depth > 40) return; const t = e.getAttribute('Type') || '', M = mul(m, xf(e)), ci = e.hasAttribute('CutIndex') ? Math.round(A(e, 'CutIndex')) : idx, base = { group, locked: false, ci }; if (Math.abs(det(M)) < 1e-12 && t !== 'Group') return skip('forme di dimensione nulla');
    const path = (c, name) => { if (c.length > 1) objs.push({ ...base, type: 'path', d: cmdsToD(c), m: M, name }); };
    if (t === 'Group') { const g = group || uid('g'), c = child(e, 'Children'); for (const k of kids(c || e)) if (tag(k) === 'Shape') walk(k, M, g, ci, depth + 1); return; }
    if (t === 'Rect') { const w = A(e, 'W'), h = A(e, 'H'); if (w > 0 && h > 0) { const cr = A(e, 'Cr'); objs.push({ ...base, type: 'rect', w, h, r: clamp(Math.abs(cr), 0, Math.min(w, h) / 2), m: mul(M, [1, 0, 0, 1, -w / 2, -h / 2]), name: 'Rettangolo' }); if (cr < 0) notes.push('gli angoli rientranti di alcuni rettangoli sono diventati angoli tondi'); } return; }
    if (t === 'Ellipse') { const rx = A(e, 'Rx'), ry = A(e, 'Ry', rx); if (rx > 0 && ry > 0) objs.push({ ...base, type: 'ellipse', w: 2 * rx, h: 2 * ry, m: mul(M, [1, 0, 0, 1, -rx, -ry]), name: Math.abs(rx - ry) < 1e-3 ? 'Cerchio' : 'Ellisse' }); return; }
    if (t === 'Polygon') { const n = clamp(Math.round(A(e, 'N', 6)), 3, 200), rx = A(e, 'Rx', 10), ry = A(e, 'Ry', rx), c = []; for (let i = 0; i < n; i++) { const a = 2 * Math.PI * i / n; c.push([i ? 'L' : 'M', rx * Math.cos(a), ry * Math.sin(a)]); } c.push(['Z']); return path(c, 'Poligono'); }
    if (t === 'Path') return path(pathOf(e), 'Tracciato');
    if (t === 'Text') { const b = child(e, 'BackupPath'), str = e.getAttribute('Str') || 'Testo'; if (b) { /* la posizione valida è quella del testo: quella della copia può essere vecchia */ const c = pathOf(b); if (c.length > 1) { objs.push({ ...base, type: 'path', d: cmdsToD(c), m: M, name: str.slice(0, 24) }); return; } } texts.push({ ...base, text: str.replace(/\\n/g, '\n'), h: A(e, 'H', 10), ah: A(e, 'Ah', 1), av: A(e, 'Av', 1), fontName: (e.getAttribute('Font') || '').split(',')[0], m: M }); return; }
    if (t === 'Bitmap') { // nel file le righe dell'immagine partono dal basso
      const w = A(e, 'W'), h = A(e, 'H'), id = e.getAttribute('SourceHash'); let d = e.getAttribute('Data') || ''; if (d) { d = d.replace(/\s+/g, ''); if (id) blob.set(id, d); } else d = blob.get(id); if (!d || !(w > 0 && h > 0)) return skip('immagini collegate ma non contenute nel file'); const mime = d.startsWith('/9j') ? 'jpeg' : d.startsWith('iVBOR') ? 'png' : d.startsWith('Qk') ? 'bmp' : null; if (!mime) return skip('immagini in un formato non leggibile'); objs.push({ ...base, type: 'image', src: `data:image/${mime};base64,${d}`, w, h, m: mul(M, [1, 0, 0, 1, -w / 2, -h / 2]), img: { ...structuredClone(IMG_DEFAULTS), gamma: clamp(A(e, 'Gamma', 1) || 1, 0.2, 4), contrast: clamp(A(e, 'Contrast'), -99, 99), brightness: clamp(A(e, 'Brightness'), -100, 100), invert: e.getAttribute('Negative') === '1' }, name: (e.getAttribute('File') || 'Immagine').split(/[\\/]/).pop().slice(0, 40) }); return; }
    skip(`elementi “${t || 'sconosciuti'}”`);
  };
  for (const e of kids(root)) if (tag(e) === 'Shape') walk(e, W0, null, 0, 0);
  const used = [...new Set([...objs, ...texts].map(o => o.ci))], order = [...sets.values()].sort((a, b) => a.tool - b.tool || a.priority - b.priority || a.index - b.index).map(s => s.index), layers = [], map = new Map(); let tools = 0, lim = 0, cuts = 0;
  for (const i of [...order.filter(x => used.includes(x)), ...used.filter(x => !sets.has(x))]) { const s = sets.get(i), hasImg = objs.some(o => o.ci === i && o.type === 'image'), l = newLayer(s && !s.tool ? s.l.mode : hasImg ? 'immagine' : 'linea', layers.length, { ...(s && !s.tool ? s.l : {}), name: s?.tool ? `Guida ${s.name}` : s?.name && !/^C\d\d$/.test(s.name) ? s.name : `Livello LightBurn ${String(i).padStart(2, '0')}` }); if (!s || s.tool || !s.output) { l.enabled = false; if (s?.tool) tools++; } if (s?.limited) lim++; if (l.mode === 'taglio') cuts++; if (s?.sub?.length) l.extra = s.sub.slice(0, 5).map(q => ({ ...q.l })); layers.push(l); map.set(i, l); }
  const make = ({ ci, group, type, m, ...o }) => newObject(type, map.get(ci).id, { ...o, group, m }), objects = objs.map(make);
  if (tools) notes.push('i livelli guida (T1, T2) sono spenti: non verranno lavorati'); if (lim) notes.push(`${lim} livelli superavano la velocità massima della iCube Ultra e sono stati limitati`); if (cuts) notes.push('le linee lente o con più passaggi sono diventate livelli di taglio');
  notes.push('potenze e velocità erano pensate per la macchina di origine: provale su uno scarto prima di usarle'); for (const [k, n] of skipped) notes.push(`${n} ${k} non importati`);
  return { layers, objects, texts: texts.map(t => ({ ...t, layerId: map.get(t.ci).id })), notes: [...new Set(notes)], notesText: (child(root, 'Notes')?.getAttribute('Notes') || '').slice(0, 2000) };
}
/** Riquadro in documento di ciò che è stato letto. */
export const riquadro = (objs) => boxOfLines(objs.flatMap(o => o.type === 'image' ? [{ pts: [[0, 0], [o.w, 0], [o.w, o.h], [0, o.h]].map(p => apply(o.m, ...p)) }] : flatten(o.type === 'path' ? parsePath(o.d) : localCmds(o), o.m, 0.05)));
export function leggiLibreria(doc, { moduleW, maxFeed = 10000 } = {}) {
  const root = doc.documentElement; if (!root || tag(root) !== 'LightBurnLibrary') throw new Error('Questa non è una libreria di materiali di LightBurn.'); const out = []; let lim = 0;
  for (const m of kids(root)) if (tag(m) === 'Material') for (const e of kids(m)) if (tag(e) === 'Entry') { const th = parseFloat(e.getAttribute('Thickness')), desc = [e.getAttribute('NoThickTitle'), e.getAttribute('Desc')].filter(Boolean).join(', '); for (const c of kids(e)) if (/^CutSetting/.test(tag(c))) { const s = leggiTaglio(c, maxFeed); if (s.tool) continue; if (s.limited) lim++; out.push({ id: uid('m'), name: m.getAttribute('name') || m.getAttribute('Name') || 'Materiale', category: 'Altro', description: desc, op: s.l.mode === 'taglio' ? 'taglio' : 'incisione', moduleW, moduleType: 'Importato da LightBurn', thickness: th > 0 ? th : null, power: Math.max(0.1, s.l.power), speed: s.l.speed, passes: s.l.passes, interval: s.l.interval || 0.1, warning: 'Valori di un’altra macchina o di un’altra configurazione: provali su uno scarto.', source: 'Libreria di LightBurn', notes: '', tests: [], favorite: false, builtin: false }); } }
  if (!out.length) throw new Error('La libreria non contiene materiali leggibili.'); return { materials: out, limited: lim };
}
