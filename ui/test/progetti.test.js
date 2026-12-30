import test from 'node:test'; import assert from 'node:assert/strict'; import { DOMParser } from '@xmldom/xmldom';
import { newProject, newObject, newLayer, serialize, parseProject } from '../src/core/project.js'; import { importSvg } from '../src/core/svg-import.js'; import { importDxf, mergeByLayer } from '../src/core/dxf-import.js'; import { flatten, parsePath } from '../src/core/path.js'; import { boxOfLines } from '../src/core/geometry.js'; import { calibrationProject } from '../src/core/calibration.js'; import { seedMaterials, validateMaterial } from '../src/core/materials.js'; import { arrange } from '../src/core/nest.js'; import { codePath, qrMatrix, barcodeBits } from '../src/core/codes.js'; import { close } from './helpers.js'; import { workBox } from '../src/core/toolpath.js';
const svg = (s) => importSvg(new DOMParser().parseFromString(s, 'image/svg+xml'));
const boxOf = (i) => boxOfLines(i.flatMap(q => flatten(parsePath(q.d), q.m, 0.01)));
test('salva e riapri: nulla va perso', () => {
  const l = newLayer('taglio', 1, { speed: 240, power: 95, kerf: 0.1 }), p = newProject({ name: 'Prova', layers: [l], objects: [newObject('rect', l.id, { w: 10, h: 20, r: 1 }), newObject('image', l.id, { w: 5, h: 5, src: 'data:image/png;base64,AA==', img: { gamma: 1.5 } })], copies: { nx: 2, ny: 3, gapX: 1, gapY: 2 } });
  const q = parseProject(serialize(p)); assert.deepEqual(q.objects, p.objects); assert.deepEqual(q.layers, p.layers); assert.deepEqual(q.copies, p.copies); assert.equal(q.name, 'Prova');
});
test('file rovinati o estranei vengono rifiutati con una spiegazione', () => {
  assert.throws(() => parseProject('{"format":'), /danneggiato/); assert.throws(() => parseProject('{}'), /non è un progetto/); assert.throws(() => parseProject(JSON.stringify({ ...newProject(), version: 99 })), /più recente/);
  const p = newProject(); p.layers[0].power = 500; assert.throws(() => parseProject(serialize(p)), /power/); const q = newProject({ objects: [{ type: 'rect', m: [1, 0, 0, null, 0, 0] }] }); assert.throws(() => parseProject(serialize(q)), /posizione/);
});
test('SVG: misure in mm, viewBox, trasformazioni annidate', () => {
  const r = svg('<svg xmlns="http://www.w3.org/2000/svg" width="100mm" height="50mm" viewBox="0 0 200 100"><g transform="translate(20 10)"><rect x="0" y="0" width="40" height="20" transform="scale(2)"/></g></svg>'), b = boxOf(r.items); assert.ok(close(b.x0, 10) && close(b.y0, 5) && close(b.x1, 50) && close(b.y1, 25)); assert.equal(r.skipped.length, 0);
});
test('SVG: ciò che non si può importare viene elencato', () => {
  const r = svg('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><style>.n{display:none}</style><text>ciao</text><image/><path d="M0 0L5 zz"/><path class="n" d="M0 0L5 5"/><path id="a" clip-path="url(#k)" d="M0 0L5 5L0 5Z"/><use xlink:href="#a" x="10"/><use href="#manca"/></svg>');
  assert.equal(r.items.length, 2); const s = r.skipped.join('|'); for (const w of ['testi', 'immagini', 'non validi', 'ritagli', 'simboli mancanti']) assert.match(s, new RegExp(w));
});
const dxf = (ents, u = 4) => `0\nSECTION\n2\nHEADER\n9\n$INSUNITS\n70\n${u}\n0\nENDSEC\n0\nSECTION\n2\nENTITIES\n${ents}0\nENDSEC\n0\nEOF\n`;
const line = (a, b, c, d) => `0\nLINE\n8\n0\n10\n${a}\n20\n${b}\n11\n${c}\n21\n${d}\n`;
test('DXF: linee sciolte unite in un contorno chiuso, unità convertite, testi segnalati', () => {
  const r = importDxf(dxf(line(0, 0, 1, 0) + line(1, 1, 1, 0) + line(1, 1, 0, 1) + line(0, 1, 0, 0) + '0\nTEXT\n8\n0\n10\n0\n20\n0\n40\n1\n1\nciao\n', 1)); assert.match(r.skipped.join(), /testi/);
  const [m] = mergeByLayer(r.items); assert.equal(m.count, 1); assert.match(m.d, /Z$/); const b = boxOfLines(flatten(parsePath(m.d), [1, 0, 0, 1, 0, 0])); assert.ok(close(b.x1 - b.x0, 25.4) && close(b.y1 - b.y0, 25.4));
});
test('DXF: cerchio e arco hanno il raggio giusto', () => {
  const r = importDxf(dxf('0\nCIRCLE\n8\n0\n10\n5\n20\n5\n40\n3\n0\nARC\n8\n1\n10\n0\n20\n0\n40\n10\n50\n0\n51\n90\n')); const b = boxOf([r.items[0]]); assert.ok(close(b.x1 - b.x0, 6, 0.02)); const q = boxOf([r.items[1]]); assert.ok(close(q.x0, 0, 0.02) && close(q.x1, 10, 0.02) && close(q.y0, -10, 0.02) && close(q.y1, 0, 0.02));
});
test('calibrazione: una cella per combinazione, dentro l’area, con i parametri giusti', () => {
  const p = calibrationProject({ speeds: [1000, 5000, 5], powers: [20, 100, 5] }), c = p.objects.filter(o => o.override); assert.equal(c.length, 25); assert.deepEqual(c[0].override, { speed: 1000, power: 20 }); assert.deepEqual(c.at(-1).override, { speed: 5000, power: 100 }); const b = workBox(p); assert.ok(b.x0 >= 0 && b.y1 <= 150); assert.throws(() => calibrationProject({ cell: 40 }), /non entra/); assert.throws(() => calibrationProject({ powers: [20, 120, 3] }));
});
test('materiali: valori entro i limiti, fonte sempre indicata, nessun valore inventato', () => { const M = seedMaterials(); assert.ok(M.length > 35); assert.equal(new Set(M.map(m => m.id)).size, M.length); for (const m of M) { assert.deepEqual(validateMaterial(m), []); assert.ok([12, 1.2].includes(m.moduleW)); assert.ok(m.source); assert.equal(m.power === null, m.source === 'Nessun valore pubblicato'); } const ir = M.filter(m => m.moduleW === 1.2); assert.ok(ir.length > 8 && ir.every(m => m.op === 'incisione')); assert.equal(ir.filter(m => m.power !== null).length, 1); });
test('disposizione automatica: nessuna sovrapposizione, chi non entra viene segnalato', () => {
  const boxes = Array.from({ length: 12 }, (_, i) => ({ id: i, w: 20 + i, h: 15 + (i % 4) * 5 })); boxes.push({ id: 'grande', w: 200, h: 10 }); const r = arrange(boxes, 150, 150, 2); assert.deepEqual(r.left, ['grande']); const P = r.placed.map(p => ({ ...p, ...boxes.find(b => b.id === p.id), x: p.x, y: p.y }));
  for (const a of P) { assert.ok(a.x + a.w <= 150 && a.y + a.h <= 150); for (const b of P) if (a !== b) assert.ok(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y); }
});
test('codici: QR con marcatori d’angolo, EAN con cifra di controllo', () => {
  const m = qrMatrix('https://example.com/è'); assert.equal(m[0].slice(0, 7).every(Boolean), true); assert.equal(m[1][1], false); assert.equal(barcodeBits('EAN13', '5901234123457').length, 95); assert.throws(() => barcodeBits('EAN13', '5901234123450')); assert.throws(() => barcodeBits('EAN13', 'abc')); assert.ok(parsePath(codePath('CODE128', 'K1-001', 40, 10).d).length > 20);
});
