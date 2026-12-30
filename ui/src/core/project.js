// Modello del progetto: creazione, controllo, salvataggio.
import { I } from './geometry.js';
import { DEFAULT_PROFILE, getProfile, normalizza } from './profiles.js';

export const FORMAT = 'bulino-progetto', VERSION = 1;
export const COLORS = ['#2f49e0', '#d1383d', '#1f8a5b', '#b7791f', '#8b3fc4', '#0f8a9d', '#c2417c', '#5b6472'];
export const MODES = { linea: 'Contorno', riempi: 'Riempimento', concentrico: 'Riempimento a contorni', taglio: 'Taglio', immagine: 'Immagine' };
let seq = 0;
export const uid = (p = 'o') => p + Date.now().toString(36) + (seq++).toString(36) + Math.random().toString(36).slice(2, 6);

export function newLayer(mode = 'linea', n = 0, over = {}) {
  const base = {
    id: uid('l'), name: MODES[mode], color: COLORS[n % COLORS.length], visible: true, enabled: true, mode,
    speed: mode === 'taglio' ? 240 : mode === 'linea' ? 3000 : mode === 'concentrico' ? 4000 : 6000, power: mode === 'taglio' ? 95 : mode === 'linea' ? 40 : 50, minPower: 0, passes: 1,
    interval: 0.1, angle: 0, crossHatch: false, bidirectional: true, overscan: mode === 'riempi' || mode === 'immagine' ? 2.5 : 0,
    outline: false, kerf: 0, innerFirst: true, dither: 'floyd', dashOn: 0, dashOff: 0, tabsN: 0, tabsW: 0.6, overcut: 0, constant: false,
    fillBy: 'auto', ramp: 0, leadIn: 0, perPiece: true, noDup: true, extra: [], modulo: null, aria: false
  };
  return { ...base, ...over };
}
export function newProject(over = {}) {
  return {
    format: FORMAT, version: VERSION, name: 'Senza titolo', profile: DEFAULT_PROFILE, moduleW: 12,
    areaH: getProfile().h, material: { name: '', w: 150, h: getProfile().h, thickness: 3, show: false },
    copies: { nx: 1, ny: 1, gapX: 5, gapY: 5 }, start: { mode: 'assoluta' },
    layers: [newLayer('linea', 0)], objects: [], notes: '', ...over
  };
}
export const IMG_DEFAULTS = { brightness: 0, contrast: 0, gamma: 1, invert: false, threshold: 128, black: 0, white: 255, sharpen: 0, edges: false, mask: 'nessuna', crop: { x: 0, y: 0, w: 1, h: 1 } };
export function newObject(type, layerId, props = {}) { return { id: uid(), type, layerId, m: I.slice(), group: null, locked: false, ...props }; }

const isNum = (v) => typeof v === 'number' && isFinite(v);
const LIM = { speed: [1, 100000], power: [0, 100], minPower: [0, 100], passes: [1, 100], interval: [0.02, 10], angle: [-360, 360], overscan: [0, 50], kerf: [-2, 2], dashOn: [0, 100], dashOff: [0, 100], tabsN: [0, 50], tabsW: [0.1, 10], overcut: [0, 20], ramp: [0, 10], leadIn: [0, 10] };
export const LIMITS = LIM;
const TYPES = ['rect', 'ellipse', 'line', 'polygon', 'path', 'text', 'image', 'code', 'gcode'];

export const serialize = (p) => JSON.stringify({ ...p, format: FORMAT, version: VERSION, saved: new Date().toISOString() });

/** Seconda operazione sulle stesse forme (per esempio riempi e poi ripassa il bordo). Solo i valori che servono. */
export const EXTRA = ['mode', 'speed', 'power', 'passes', 'interval', 'angle', 'crossHatch', 'bidirectional', 'overscan', 'kerf', 'minPower', 'ramp', 'leadIn', 'dashOn', 'dashOff', 'tabsN', 'tabsW', 'overcut', 'fillBy'];
export function newExtra(mode = 'linea', over = {}) { const b = newLayer(mode, 0, over), o = {}; for (const k of EXTRA) o[k] = b[k]; return o; }
function controllaExtra(e, nome) { const o = newExtra(MODES[e?.mode] && e.mode !== 'immagine' ? e.mode : 'linea', {}); for (const k of EXTRA) if (e?.[k] !== undefined && k !== 'mode') { if (LIM[k]) { if (!isNum(e[k]) || e[k] < LIM[k][0] || e[k] > LIM[k][1]) throw new Error(`Il livello “${nome}” ha un’operazione aggiuntiva non valida (${k}).`); o[k] = e[k]; } else if (typeof e[k] === typeof o[k]) o[k] = e[k]; } o.passes = Math.round(o.passes); return o; }

/** Legge un progetto salvato. Lancia un errore comprensibile se il file è rovinato. */
export function parseProject(text) {
  let j;
  try { j = JSON.parse(text); } catch { throw new Error('Il file è danneggiato o incompleto e non può essere letto.'); }
  if (!j || j.format !== FORMAT) throw new Error('Questo non è un progetto di Bulino.');
  if (j.version > VERSION) throw new Error('Il progetto è stato creato con una versione più recente di Bulino.');
  if (!Array.isArray(j.layers) || !j.layers.length || !Array.isArray(j.objects)) throw new Error('Il progetto non contiene livelli o oggetti validi.');
  const p = newProject();
  p.name = String(j.name || 'Senza titolo'); p.notes = String(j.notes || '');
  p.profile = getProfile().id; p.moduleW = isNum(j.moduleW) ? normalizza(j.moduleW) : 12; const H0 = isNum(j.areaH) && j.areaH >= 10 && j.areaH <= 1000 ? j.areaH : 150, dy = p.areaH - H0;
  const nn = (v, d, lo, hi) => isNum(v) && v >= lo && v <= hi ? v : d;
  if (j.material) p.material = { name: String(j.material.name || ''), w: nn(j.material.w, 150, 1, 2000), h: nn(j.material.h, 150, 1, 2000), thickness: nn(j.material.thickness, 3, 0, 200), show: !!j.material.show };
  if (j.copies) p.copies = { nx: Math.round(nn(j.copies.nx, 1, 1, 50)), ny: Math.round(nn(j.copies.ny, 1, 1, 50)), gapX: nn(j.copies.gapX, 5, 0, 500), gapY: nn(j.copies.gapY, 5, 0, 500) };
  if (j.start && ['assoluta', 'testa', 'utente'].includes(j.start.mode)) p.start = { mode: j.start.mode };
  p.layers = j.layers.map((l, i) => {
    const o = newLayer(MODES[l.mode] ? l.mode : 'linea', i), r = { ...o, ...l, mode: o.mode };
    for (const k in LIM) if (!isNum(r[k]) || r[k] < LIM[k][0] || r[k] > LIM[k][1]) throw new Error(`Il livello “${r.name}” ha un valore non valido (${k}).`);
    r.extra = Array.isArray(l.extra) ? l.extra.slice(0, 5).map(e => controllaExtra(e, r.name)) : []; r.fillBy = ['auto', 'tutto', 'pezzo'].includes(r.fillBy) ? r.fillBy : 'auto'; r.perPiece = r.perPiece !== false; r.modulo = isNum(l.modulo) ? normalizza(l.modulo) : null; r.aria = l.aria === true; r.noDup = r.noDup !== false;
    r.passes = Math.round(r.passes); r.id = String(l.id || o.id); r.name = String(r.name); if (!/^#[0-9a-f]{6}$/i.test(r.color)) r.color = o.color;
    return r;
  });
  const ids = new Set(p.layers.map(l => l.id));
  p.objects = j.objects.map((o) => {
    if (!TYPES.includes(o.type)) throw new Error(`Oggetto di tipo sconosciuto: ${o.type}`);
    if (!Array.isArray(o.m) || o.m.length !== 6 || !o.m.every(isNum)) throw new Error('Un oggetto ha una posizione non valida.');
    if (o.type === 'image' && (typeof o.src !== 'string' || !o.src.startsWith('data:image/'))) throw new Error('Un’immagine del progetto è mancante.');
    if (o.type === 'gcode' && (typeof o.data !== 'string' || !isNum(o.w) || !isNum(o.h))) throw new Error('Un percorso G-code del progetto è rovinato.');
    if (o.override) for (const k in o.override) if (!LIM[k] || !isNum(o.override[k]) || o.override[k] < LIM[k][0] || o.override[k] > LIM[k][1]) throw new Error('Un oggetto ha parametri di prova non validi.');
    return { ...o, m: dy ? [...o.m.slice(0, 5), o.m[5] + dy] : o.m, id: String(o.id || uid()), layerId: ids.has(o.layerId) ? o.layerId : p.layers[0].id };
  });
  return p;
}
