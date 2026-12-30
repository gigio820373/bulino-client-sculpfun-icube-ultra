// Esempio di estensione per Bulino. Copialo, cambia nome e modifica la funzione "crea".
// Si usano millimetri, X verso destra e Y verso il basso.

export const info = {
  nome: 'Pannello a onde',
  descrizione: 'Linee ondulate dentro un pannello. È anche l’esempio per creare le tue estensioni.',
  serve: 'Qualsiasi materiale incidibile',
  parametri: [
    { id: 'w', nome: 'Larghezza', tipo: 'numero', v: 100, min: 20, max: 148, unita: 'mm' },
    { id: 'h', nome: 'Altezza', tipo: 'numero', v: 60, min: 20, max: 148, unita: 'mm' },
    { id: 'passo', nome: 'Distanza tra le onde', tipo: 'numero', v: 4, min: 1, max: 20, unita: 'mm' },
    { id: 'alt', nome: 'Altezza dell’onda', tipo: 'numero', v: 6, min: 0, max: 30, unita: 'mm' },
    { id: 'onde', nome: 'Numero di onde', tipo: 'numero', v: 3, min: 1, max: 20, int: 1 },
    { id: 'testo', nome: 'Testo', tipo: 'testo', v: '' },
    { id: 'taglia', nome: 'Ritaglia il bordo', tipo: 'si', v: true }
  ]
};

// p = valori scelti, k = aiuti già pronti:
// k.cerchio(x, y, r)  k.rettangolo(x, y, w, h, raggio)  k.testo('ciao', altezza)  k.qr('testo')
// k.unisci(a, b, …)  k.sottrai(a, b)  k.interseca(a, b)  k.contorno(a, mm)  k.ispessisci(linee, mm)
// k.sposta(a, dx, dy)  k.ruota(a, gradi)  k.specchia(a)  k.riquadro(a)  k.casuale(numero)
export function crea(p, k) {
  const linee = [], m = p.alt / 2 + 2;
  for (let y = m; y <= p.h - m; y += p.passo) {
    const l = [];
    for (let x = 2; x <= p.w - 2; x += 0.5) l.push([x, y + Math.sin(x / p.w * 2 * Math.PI * p.onde) * p.alt / 2]);
    linee.push(l);
  }
  const parti = [{ mode: 'linea', nome: 'Onde', polys: linee, aperto: true }]; // "aperto" = linee non chiuse
  if (p.testo.trim()) parti.push({ mode: 'linea', nome: 'Testo', polys: k.sposta(k.testo(p.testo, 8), 4, p.h + 3), aperto: true });
  if (p.taglia) parti.push({ mode: 'taglio', nome: 'Bordo', polys: [k.rettangolo(0, 0, p.w, p.testo.trim() ? p.h + 16 : p.h, 3)] });
  return { pezzi: [{ parti }], note: [] }; // ogni pezzo viene disposto da solo sul foglio; mode: taglio, linea, riempi
}
