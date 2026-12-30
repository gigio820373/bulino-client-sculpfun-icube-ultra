import { newProject, newLayer, newObject } from '../src/core/project.js';
import { translate } from '../src/core/geometry.js';
export const proj = (mode, objs, layer = {}) => { const l = newLayer(mode, 0, layer); return newProject({ layers: [l], objects: objs.map(([t, p, x = 0, y = 0]) => newObject(t, l.id, { m: translate(x, y), ...p })) }); };
export const close = (a, b, e = 1e-3) => Math.abs(a - b) <= e;
export const img = (w, h, fn) => { const data = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = fn(x, y), i = (y * w + x) * 4; if (Array.isArray(v)) data.set(v, i); else data.set([v, v, v, 255], i); } return { width: w, height: h, data }; };
export const wait = (f, ms = 5000) => new Promise((res, rej) => { const t = Date.now(), k = () => f() ? res() : Date.now() - t > ms ? rej(new Error('attesa scaduta: ' + f)) : setTimeout(k, 5); k(); });
