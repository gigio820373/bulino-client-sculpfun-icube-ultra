// Generatore di prove: una griglia di quadratini, velocità sulle righe e potenza sulle colonne.
import { newLayer, newObject, newProject } from './project.js';
import { translate } from './geometry.js'; import { getProfile } from './profiles.js';
// Cifre a tratto singolo (4×6), per etichette leggibili senza font.
const G = { 0: 'M1 0L3 0L4 1L4 5L3 6L1 6L0 5L0 1Z', 1: 'M1 1L2 0L2 6M1 6L3 6', 2: 'M0 1L1 0L3 0L4 1L4 2L0 6L4 6', 3: 'M0 0L4 0L2 2L3 2L4 3L4 5L3 6L1 6L0 5', 4: 'M3 6L3 0L0 4L4 4', 5: 'M4 0L0 0L0 2.5L3 2.5L4 3.5L4 5L3 6L0 6', 6: 'M4 0L2 0L0 2L0 5L1 6L3 6L4 5L4 4L3 3L0 3', 7: 'M0 0L4 0L1.5 6', 8: 'M1 0L3 0L4 1L4 2L3 3L1 3L0 2L0 1ZM1 3L0 4L0 5L1 6L3 6L4 5L4 4L3 3', 9: 'M0 6L2 6L4 4L4 1L3 0L1 0L0 1L0 2L1 3L4 3', '%': 'M4 0L0 6M0 0L1 0L1 1L0 1ZM3 5L4 5L4 6L3 6Z', ' ': '' };
export function strokeText(t, h) {
  const k = h / 6; let x = 0, d = '';
  for (const c of String(t)) { d += (G[c] || '').replace(/([ML])([\d.]+) ([\d.]+)/g, (_, a, u, v) => `${a}${+((+u) * k + x).toFixed(3)} ${+((+v) * k).toFixed(3)}`); x += 5.4 * k; }
  return { d, w: Math.max(0, x - 1.4 * k), h };
}
export const steps = (a, b, n) => n < 2 ? [a] : Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
export function calibrationProject({ mode = 'riempi', speeds = [1000, 8000, 5], powers = [20, 100, 5], cell = 8, gap = 2.5, interval = 0.1, passes = 1, labelSpeed = 3000, labelPower = 30, x = 10, y = 10, name = 'Prova di calibrazione', moduleW = 12, area = { w: 150, h: getProfile().h } } = {}) {
  const S = steps(...speeds).map(v => Math.round(v)), P = steps(...powers).map(v => Math.round(v * 10) / 10);
  if (S.some(v => !(v > 0)) || P.some(v => !(v > 0 && v <= 100))) throw new Error('Velocità e potenze devono essere maggiori di zero e la potenza non può superare il 100%.');
  if (S.length > 12 || P.length > 12) throw new Error('Usa al massimo 12 righe e 12 colonne.');
  const lab = 14, w = lab + P.length * (cell + gap) - gap, h = 6 + S.length * (cell + gap) - gap;
  if (x + w > area.w || y + h > area.h) throw new Error(`La prova misura ${w.toFixed(0)} × ${h.toFixed(0)} mm e non entra nell’area: riduci celle, righe o colonne.`);
  const lt = newLayer('linea', 7, { name: 'Etichette', speed: labelSpeed, power: labelPower }), lp = newLayer(mode, 0, { name: mode === 'taglio' ? 'Prova di taglio' : 'Prova di incisione', interval, passes, overscan: mode === 'riempi' ? 2.5 : 0 });
  const objects = [], g = 'cal';
  P.forEach((p, i) => { const t = strokeText(Math.round(p) + '%', 2.6); objects.push(newObject('path', lt.id, { d: t.d, name: `Etichetta ${p}%`, group: g, m: translate(x + lab + i * (cell + gap) + (cell - t.w) / 2, y) })); });
  S.forEach((s, j) => {
    const cy = y + 6 + j * (cell + gap), t = strokeText(s, 2.6); objects.push(newObject('path', lt.id, { d: t.d, name: `Etichetta ${s}`, group: g, m: translate(x + lab - 2.5 - t.w, cy + (cell - 2.6) / 2) }));
    P.forEach((p, i) => objects.push(newObject('rect', lp.id, { w: cell, h: cell, r: 0, name: `${s} mm/min, ${p}%`, group: g, override: { speed: s, power: p }, m: translate(x + lab + i * (cell + gap), cy) })));
  });
  return newProject({ name, moduleW, layers: [lt, lp], objects, notes: `Righe: velocità in mm/min (${S.join(', ')}). Colonne: potenza in % (${P.join(', ')}).` });
}
