// Calcoli pesanti fuori dall'interfaccia: percorsi, G-code, immagini preparate.
import { buildToolpath, movesBox } from '../core/toolpath.js'; import { toGcode, verifyGcode, estimate, fingerprint, resumeFrom } from '../core/gcode.js'; import { prepareSource, rasterize, dither, autoLevels } from '../core/image.js'; import { contours, photoArt } from '../core/tracing.js'; import { nestShapes } from '../core/nest-forme.js'; import { dOf } from '../core/ops.js'; import { raddrizza } from '../core/foto-piano.js'; import { calibra, dallAlto, trovaOggetto } from '../core/camera.js'; import { setAltezza } from '../core/profiles.js';
const images = new Map(); let last = null, lastG = [];
const on = {
  source: ({ key, image }) => { images.set(key, prepareSource(image)); },
  build: ({ project, opts }) => {
    const r = buildToolpath(project, { ...opts, images }), e = estimate(r.moves, opts.est || {}), M = r.moves, n = M.n; last = r.moves; lastG = r.groups;
    const out = { n, x: M.x.slice(0, n), y: M.y.slice(0, n), s: M.s.slice(0, n), f: M.f.slice(0, n), g: M.g.slice(0, n), t: e.t };
    return [{ ...out, groups: r.groups, notes: r.notes, clipped: r.clipped, box: movesBox(M), total: e.total, serialLimited: e.serialLimited }, [out.x.buffer, out.y.buffer, out.s.buffer, out.f.buffer, out.g.buffer, out.t.buffer]];
  },
  gcode: ({ sMax, returnTo, verify, resume = null }) => {
    if (!last) throw new Error('Nessun percorso calcolato.'); const m3 = new Set(lastG.flatMap((g, i) => g.m3 ? [i] : [])), aria = new Set(lastG.flatMap((g, i) => g.aria ? [i] : [])), hash = fingerprint(last); let M = last, part = 0;
    if (resume) { if (resume.hash !== hash) throw new Error('Il progetto o la posizione sono cambiati: la ripresa non è possibile. Rimetti tutto com’era con Annulla, oppure riparti da capo.'); const map = new Int32Array(last.n); toGcode(last, { sMax, m3, aria, map }); M = resumeFrom(last, map, resume.line); part = M.start / last.n; }
    const l = toGcode(M, { sMax, returnTo, m3, aria }), v = verifyGcode(l, { ...verify, sMax, allowM3: m3.size > 0, allowAir: aria.size > 0 }); return [{ text: l.join('\n'), verify: v, hash, part, m3: m3.size > 0, aria: aria.size > 0 }];
  },
  levels: ({ key }) => [autoLevels(images.get(key))],
  trace: ({ o, level, minArea, tol }) => { const r = gridOf(o, 2.5e6), p = contours(r, level, { minArea, tol }); return [{ d: dOf(p), n: p.length, w: r.w * r.pitch, h: r.h * r.interval }]; },
  art: ({ o, kind, step, wave }) => { const r = gridOf(o, 1.2e6), p = photoArt(r, kind, { step, wave }); return [{ d: dOf(p, false), n: p.length, w: r.w * r.pitch, h: r.h * r.interval }]; },
  nest: ({ units, w, h, opts }) => [nestShapes(units, w, h, opts)],
  rectify: ({ image, q, w, h, k }) => { const r = raddrizza(image, q, w, h, k); return [r, [r.data.buffer]]; },
  altezza: ({ h }) => { setAltezza(h); return []; },
  'calibra-camera': ({ image, ang }) => [calibra(image, ang)],
  'dall-alto': ({ image, C, W, H, k }) => { const r = dallAlto(image, C, W, H, k); return [r, [r.data.buffer]]; },
  'trova-oggetto': ({ image }) => [trovaOggetto(image)],
  prep: ({ o, interval, method }) => {
    const src = images.get(o.src), m = [o.sx, 0, 0, o.sy, 0, 0], r = rasterize(src, { ...o, m }, { interval, maxCells: 9e6 }), b = dither(r.grid, r.w, r.h, method, o.img?.threshold ?? 128), px = new Uint8ClampedArray(r.w * r.h * 4);
    for (let i = 0; i < b.length; i++) px[i * 4 + 3] = b[i]; return [{ w: r.w, h: r.h, px }, [px.buffer]];
  }
};
function gridOf(o, cells) { const W = o.w * o.sx, H = o.h * o.sy, s = Math.max(0.08, Math.sqrt(W * H / cells)); return rasterize(images.get(o.src), { ...o, m: [o.sx, 0, 0, o.sy, 0, 0] }, { interval: s }); }
self.onmessage = ({ data }) => { try { const [v, t] = on[data.type](data) || []; self.postMessage({ id: data.id, value: v }, t || []); } catch (e) { self.postMessage({ id: data.id, error: e.message }); } };
