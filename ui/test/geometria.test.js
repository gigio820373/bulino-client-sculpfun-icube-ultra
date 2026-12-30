import test from 'node:test'; import assert from 'node:assert/strict';
import * as g from '../src/core/geometry.js'; import { parsePath, flatten } from '../src/core/path.js'; import { objectBox, objectLines } from '../src/core/shapes.js'; import { newObject } from '../src/core/project.js'; import { close } from './helpers.js';
test('documento e macchina: l’origine passa da alto-sinistra a basso-sinistra e ritorno', () => {
  assert.deepEqual(g.docToMachine(0, 150, 150), [0, 0]); assert.deepEqual(g.docToMachine(150, 0, 150), [150, 150]);
  const [x, y] = g.machineToDoc(...g.docToMachine(12.3, 45.6, 150), 150); assert.ok(close(x, 12.3) && close(y, 45.6));
});
test('matrici: composizione, inversa, rotazione attorno a un punto', () => {
  const m = g.mul(g.translate(10, 5), g.mul(g.rotate(30), g.scale(2, 3))), i = g.mul(m, g.invert(m)); i.forEach((v, k) => assert.ok(close(v, g.I[k], 1e-12)));
  const p = g.apply(g.around(g.rotate(90), 10, 10), 20, 10); assert.ok(close(p[0], 10) && close(p[1], 20)); assert.equal(g.invert([1, 1, 1, 1, 0, 0]), null);
});
test('limiti: dentro, sul bordo, fuori', () => {
  const b = (x0, y0, x1, y1) => ({ x0, y0, x1, y1 }); assert.ok(g.inside(b(0, 0, 150, 150), 150, 150)); assert.ok(!g.inside(b(0, 0, 150.1, 150), 150, 150)); assert.ok(!g.inside(b(-0.1, 0, 10, 10), 150, 150)); assert.ok(!g.inside(g.emptyBox(), 150, 150));
});
test('oggetto ruotato: il riquadro segue la forma reale', () => {
  const o = newObject('rect', 'l', { w: 10, h: 10, r: 0, m: g.around(g.rotate(45), 5, 5) }), b = objectBox(o), d = 5 * Math.SQRT2; assert.ok(close(b.x0, 5 - d) && close(b.x1, 5 + d));
  const c = newObject('ellipse', 'l', { w: 10, h: 10, m: g.around(g.rotate(45), 5, 5) }), q = objectBox(c); assert.ok(close(q.x0, 0, 0.03) && close(q.x1, 10, 0.03));
});
test('specchio orizzontale: le coordinate si riflettono', () => {
  const o = newObject('line', 'l', { dx: 10, dy: 5, m: g.around(g.scale(-1, 1), 5, 0) }); const [l] = objectLines(o); assert.deepEqual(l.pts.map(p => p.map(v => Math.round(v))), [[10, 0], [0, 5]]);
});
test('tracciati SVG: comandi relativi, abbreviati e archi', () => {
  assert.deepEqual(parsePath('m1 1 2 0v3h-2z').map(c => c[0]).join(''), 'MLLLZ'); assert.deepEqual(parsePath('M0 0L10-5.5')[1], ['L', 10, -5.5]);
  const a = flatten(parsePath('M10 0A10 10 0 0 1 -10 0A10 10 0 0 1 10 0Z'), g.I, 0.01); assert.equal(a.length, 1); assert.ok(a[0].closed); for (const p of a[0].pts) assert.ok(close(Math.hypot(...p), 10, 0.02));
  assert.throws(() => parsePath('L1 1')); assert.throws(() => parsePath('M0 0X3')); assert.throws(() => parsePath('M0 zz'));
});
test('tracciati SVG: flag degli archi scritti attaccati', () => { const c = parsePath('M0 0a5 5 0 01 10 0'); assert.deepEqual(c.at(-1).slice(-2), [10, 0]); });
