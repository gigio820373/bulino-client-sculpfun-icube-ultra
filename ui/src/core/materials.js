// Libreria iniziale. SCULPFUN non pubblica una tabella di parametri per la iCube Ultra, quindi ogni voce dice da dove viene:
//  U = recensione con prove sulla iCube Ultra; A = manuale di un altro incisore da 12 W (ACMER K1). Sono punti di partenza, non impostazioni garantite.
export const SRC_U = 'Recensione con prove sulla iCube Ultra', SRC_A = 'Manuale di un altro incisore da 12 W (ACMER K1): da verificare sulla iCube', SRC_NO = 'Nessun valore pubblicato';
export const CATS = ['Legno', 'Carta e cartone', 'Sughero', 'Pelle', 'Pietra e ceramica', 'Metalli', 'Metalli rivestiti', 'Plastica', 'Acrilico', 'Tessuto', 'Altro'];
const W = {
  legno: 'Le resine e le colle del compensato variano: prova sempre su uno scarto e non allontanarti, può prendere fuoco.',
  pelle: 'Solo pelle conciata al vegetale. La pelle al cromo e la finta pelle in PVC sviluppano fumi tossici: non lavorarle.',
  irMet: 'Con l’infrarosso il metallo lucido riflette un raggio invisibile: sportello chiuso, sempre. Fai prima una prova di calibrazione.',
  irPla: 'Accertati della composizione: mai PVC o vinile. Aspirazione accesa.',
  acr: 'Il laser blu a 455 nm non viene assorbito dall’acrilico trasparente: funzionano i colori scuri. Serve una buona aspirazione.',
  annerire: 'La superficie va prima annerita, altrimenti il raggio la attraversa o si riflette.', metallo: 'Solo superfici verniciate, anodizzate o opache. Non lavorare metalli lucidi: riflettono il raggio.', carta: 'Si incendia facilmente: resta davanti alla macchina.', feltro: 'Verifica la composizione: alcuni feltri sintetici fondono o rilasciano fumi nocivi.'
};
// Diodo 12 W: [materiale, categoria, avviso, fonte, incisione [potenza, velocità, passaggi], tagli [[spessore, [...]]]]
const D = [
  ['Compensato', 'Legno', W.legno, 'U', [60, 6000, 1], []],
  ['Compensato 5 mm', 'Legno', W.legno, 'U', [80, 6000, 1], []],
  ['Compensato', 'Legno', W.legno, 'A', null, [[3, [95, 240, 1]], [5, [95, 100, 1]], [8, [95, 50, 3]]]],
  ['Legno massello', 'Legno', W.legno, 'A', [60, 8000, 1], [[5, [95, 120, 1]], [8, [95, 50, 2]]]],
  ['MDF', 'Legno', W.legno, 'A', null, [[3, [95, 150, 1]], [5, [95, 100, 1]]]],
  ['Bambù', 'Legno', W.legno, 'A', [60, 8000, 1], [[2, [95, 200, 1]], [5, [95, 100, 1]]]],
  ['Carta', 'Carta e cartone', W.carta, 'U', [20, 7000, 1], []],
  ['Carta kraft e cartoncino', 'Carta e cartone', W.carta, 'A', [60, 8000, 1], [[1, [80, 600, 1]], [2, [80, 400, 1]]]],
  ['Sughero', 'Sughero', W.legno, 'A', [70, 10000, 1], []],
  ['Pelle', 'Pelle', W.pelle, 'U', [50, 6000, 1], []],
  ['Pelle', 'Pelle', W.pelle, 'A', null, [[0.5, [80, 1600, 1]]]],
  ['Ardesia', 'Pietra e ceramica', '', 'U', [80, 6000, 1], []],
  ['Pietra (ciottolo)', 'Pietra e ceramica', '', 'A', [90, 200, 1], []],
  ['Ceramica', 'Pietra e ceramica', '', 'A', [90, 300, 1], []],
  ['Vetro annerito', 'Pietra e ceramica', W.annerire, 'A', [80, 1500, 1], []],
  ['Biglietto da visita in alluminio', 'Metalli rivestiti', W.metallo, 'U', [50, 6000, 1], []],
  ['Alluminio anodizzato nero', 'Metalli rivestiti', W.metallo, 'A', [90, 4000, 1], []],
  ['Latta', 'Metalli rivestiti', W.metallo, 'A', [70, 8000, 1], []],
  ['Acciaio inox opaco', 'Metalli rivestiti', W.metallo, 'A', [90, 2000, 1], []],
  ['Acrilico nero', 'Acrilico', W.acr, 'A', null, [[3, [95, 120, 1]], [5, [95, 60, 1]]]],
  ['Acrilico rosso', 'Acrilico', W.acr, 'A', null, [[2, [95, 100, 1]]]],
  ['Acrilico trasparente annerito', 'Acrilico', W.annerire + ' ' + W.acr, 'A', [80, 4000, 1], []],
  ['Feltro scuro', 'Tessuto', W.feltro, 'A', [60, 8000, 1], [[2, [50, 300, 1]]]],
  ['Feltro chiaro', 'Tessuto', W.feltro, 'A', [60, 10000, 1], [[1, [50, 500, 1]]]]
];
// Infrarosso 1,2 W: i materiali sono quelli indicati dal produttore; l'unico valore pubblicato che ho trovato è per la piastrina in acciaio.
const I = [
  ['Acciaio inox (piastrina)', 'Metalli', W.irMet, 'U', [100, 4000, 1]], ['Alluminio', 'Metalli', W.irMet], ['Titanio', 'Metalli', W.irMet], ['Ottone', 'Metalli', W.irMet], ['Oro', 'Metalli', W.irMet], ['Argento', 'Metalli', W.irMet], ['Platino', 'Metalli', W.irMet], ['Ferro', 'Metalli', W.irMet],
  ['Plastica (ABS, PC, PET)', 'Plastica', W.irPla], ['Acrilico nero', 'Plastica', W.irPla], ['Ceramica', 'Pietra e ceramica', '']
];
export function seedMaterials() {
  const out = []; let n = 0;
  const add = (name, cat, warn, f, op, w, th, v) => out.push({ id: `icu-${n++}`, name, category: cat, description: v ? '' : 'Nessun valore pubblicato: trovalo con una prova di calibrazione.', op, moduleW: w, moduleType: w < 2 ? 'Infrarosso 1064 nm' : 'Diodo 455 nm', thickness: th, power: v ? v[0] : null, speed: v ? v[1] : null, passes: v ? v[2] : 1, interval: w < 2 ? 0.05 : 0.1, warning: warn, source: v ? (f === 'U' ? SRC_U : SRC_A) : SRC_NO, notes: '', tests: [], favorite: false, builtin: true });
  for (const [name, cat, warn, f, eng, cuts] of D) { if (eng) add(name, cat, warn, f, 'incisione', 12, null, eng); for (const [th, v] of cuts) add(name, cat, warn, f, 'taglio', 12, th, v); }
  for (const [name, cat, warn, f, v] of I) add(name, cat, warn, f, 'incisione', 1.2, null, v || null);
  return out;
}
export const FORBIDDEN = 'Non lavorare mai PVC, vinile che contiene PVC (compresa molta finta pelle e pellicola adesiva) o materiali di cui non conosci la composizione: sviluppano gas tossici e corrosivi.';
export function validateMaterial(m) {
  const e = []; if (!String(m.name || '').trim()) e.push('Scrivi il nome del materiale.');
  const r = (v, a, b, t) => { if (v !== null && v !== '' && !(typeof v === 'number' && v >= a && v <= b)) e.push(t); };
  r(m.power, 0.1, 100, 'La potenza va da 0,1 a 100%.'); r(m.speed, 1, 10000, 'La velocità va da 1 a 10.000 mm/min.'); r(m.passes, 1, 100, 'I passaggi vanno da 1 a 100.'); r(m.thickness, 0, 200, 'Spessore non valido.'); return e;
}
