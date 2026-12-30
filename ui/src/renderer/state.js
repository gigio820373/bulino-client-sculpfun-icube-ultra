// Stato dell'app, annulla/ripeti, immagini, worker.
import { newProject, serialize, uid } from '../core/project.js'; import { getProfile, setAltezza } from '../core/profiles.js';
export const api = window.bulino;
export const S = { view: 'progetti', p: newProject(), file: null, dirty: false, sel: new Set(), nodi: new Set(), penna: null, layer: null, tool: 'select', settings: {}, materials: [], recents: [], m: null, log: [], preview: null, userOrigin: null, env: {}, showOriginal: false, lockRatio: true, history: [], future: [], startedCalib: 0 };
const subs = new Set(); let queued = false; const dirtyKinds = new Set();
export const onChange = (f) => subs.add(f);
export const changed = (k = 'all') => { dirtyKinds.add(k); if (!queued) { queued = true; queueMicrotask(() => { queued = false; const s = new Set(dirtyKinds); dirtyKinds.clear(); for (const f of subs) f(s); }); } };
export const profile = () => getProfile(S.p.profile);
export const cloneProject = (p) => ({ ...p, material: { ...p.material }, copies: { ...p.copies }, start: { ...p.start }, layers: p.layers.map(l => ({ ...l, extra: (l.extra || []).map(e => ({ ...e })) })), objects: p.objects.map(o => ({ ...o, m: o.m.slice(), img: o.img && { ...o.img, crop: { ...o.img.crop } }, override: o.override && { ...o.override } })) });
export const curLayer = () => S.p.layers.find(l => l.id === S.layer) || S.p.layers[0];
export const selected = () => S.p.objects.filter(o => S.sel.has(o.id));
/** Ogni modifica passa di qui: conserva la versione precedente per Annulla. */
export function commit(fn, { key = null } = {}) {
  const before = S.p, now = Date.now(); S.p = cloneProject(before); let r; try { r = fn(S.p); } catch (e) { S.p = before; throw e; }
  if (!(key && S.lastKey === key && now - S.lastAt < 900)) { S.history.push(before); if (S.history.length > 200) S.history.shift(); } S.lastKey = key; S.lastAt = now; S.future = []; after(); return r;
}
export function replaceLive(p) { S.p = p; changed('project'); }
export function commitFrom(before) { if (before === S.p) return; S.history.push(before); S.future = []; S.lastKey = null; after(); }
const after = () => { S.dirty = true; const ids = new Set(S.p.objects.map(o => o.id)); for (const i of S.sel) if (!ids.has(i)) S.sel.delete(i); if (!S.p.layers.some(l => l.id === S.layer)) S.layer = S.p.layers[0].id; titled(); changed('project'); };
export function undo() { if (!S.history.length) return; S.future.push(S.p); S.p = S.history.pop(); S.lastKey = null; after(); }
export function redo() { if (!S.future.length) return; S.history.push(S.p); S.p = S.future.pop(); after(); }
export const titled = () => { api.call('dirty', S.dirty, `${S.p.name} – Bulino`); };
export function load(p, file = null, dirty = false) { S.p = p; S.file = file; S.dirty = dirty; S.sel = new Set(); S.layer = p.layers[0].id; S.history = []; S.future = []; S.preview = null; S.fit = true; titled(); changed(); }
export async function saveSettings(x) { Object.assign(S.settings, x); await api.call('settings:set', { ...S.settings }); changed('settings'); }
export async function saveMaterials() { await api.call('materials:set', S.materials); changed('materials'); }

const w = new Worker('worker.js', { type: 'module' }), calls = new Map(); let n = 0;
w.onmessage = ({ data }) => { const c = calls.get(data.id); calls.delete(data.id); if (c) data.error ? c[1](new Error(data.error)) : c[0](data.value); };
export const work = (type, d, tr) => new Promise((res, rej) => { calls.set(++n, [res, rej]); w.postMessage({ id: n, type, ...d }, tr || []); });
/** Cambia l'altezza utile dell'area tenendo fermo il disegno rispetto all'angolo in basso a sinistra. */
export function altezza(h) { const p = getProfile(), prima = p.h; setAltezza(h); work('altezza', { h: p.h }); const d = p.h - prima; if (!d) return; for (const q of [S.p, ...S.history, ...S.future]) { q.areaH = p.h; q.objects = q.objects.map(o => ({ ...o, m: [...o.m.slice(0, 5), o.m[5] + d] })); } S.bed = null; S.preview = null; S.fit = true; changed('project'); }
const keys = new Map(), bitmaps = new Map(); export const loaded = new Map();
export async function imageOf(src) {
  if (bitmaps.has(src)) return bitmaps.get(src);
  const pr = (async () => { const im = new Image(); im.src = src; await im.decode(); const c = new OffscreenCanvas(im.naturalWidth, im.naturalHeight), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), key = uid('i'); await work('source', { key, image: { width: d.width, height: d.height, data: d.data } }); keys.set(src, key); const v = { im, w: d.width, h: d.height, key }; loaded.set(src, v); return v; })();
  bitmaps.set(src, pr); try { return await pr; } catch { bitmaps.delete(src); throw new Error('Un’immagine non è leggibile.'); }
}
export async function lightProject(p = S.p) { for (const o of p.objects) if (o.type === 'image') await imageOf(o.src); return { ...p, objects: p.objects.map(o => o.type === 'image' ? { ...o, src: keys.get(o.src) } : o) }; }
export const text = () => serialize(S.p);
