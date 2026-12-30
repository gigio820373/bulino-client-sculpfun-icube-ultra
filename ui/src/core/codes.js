// Codici QR e codici a barre come tracciati vettoriali (mm).
import qrcode from 'qrcode-generator';
import JsBarcode from 'jsbarcode';
export const CODE_KINDS = { qr: 'Codice QR', CODE128: 'Codice a barre Code 128', EAN13: 'Codice a barre EAN-13', EAN8: 'Codice a barre EAN-8', CODE39: 'Codice a barre Code 39' };
const rect = (x, y, w, h) => `M${+x.toFixed(4)} ${+y.toFixed(4)}h${+w.toFixed(4)}v${+h.toFixed(4)}h${+(-w).toFixed(4)}Z`;
export function qrMatrix(text, level = 'M') {
  if (!text) throw new Error('Scrivi il contenuto del codice.');
  qrcode.stringToBytes = (s) => [...new TextEncoder().encode(s)];
  let q; try { q = qrcode(0, level); q.addData(text); q.make(); } catch { throw new Error('Il testo è troppo lungo per un codice QR.'); }
  const n = q.getModuleCount(); return Array.from({ length: n }, (_, y) => Array.from({ length: n }, (_, x) => q.isDark(y, x)));
}
export function barcodeBits(kind, text) {
  const o = {}; let ok = true; try { JsBarcode(o, text, { format: kind, flat: true, valid: (v) => { ok = v; } }); } catch { ok = false; }
  if (!ok || !o.encodings) throw new Error(kind.startsWith('EAN') ? `Per ${kind === 'EAN13' ? 'EAN-13 servono 12 o 13' : 'EAN-8 servono 7 o 8'} cifre, con cifra di controllo corretta.` : 'Il testo contiene caratteri non ammessi per questo codice.');
  return o.encodings.flat().map(e => e.data).join('');
}
/** Ritorna { d, w, h } del tracciato. Moduli scuri uniti per riga, così il laser non lascia fessure. */
export function codePath(kind, text, size = 30, height = 12) {
  if (kind === 'qr') {
    const m = qrMatrix(text), n = m.length, u = size / n; let d = '';
    m.forEach((r, y) => { for (let x = 0; x < n; x++) if (r[x]) { let e = x; while (e + 1 < n && r[e + 1]) e++; d += rect(x * u, y * u, (e - x + 1) * u, u); x = e; } });
    return { d, w: size, h: size };
  }
  const b = barcodeBits(kind, text), u = size / b.length; let d = '';
  for (let x = 0; x < b.length; x++) if (b[x] === '1') { let e = x; while (b[e + 1] === '1') e++; d += rect(x * u, 0, (e - x + 1) * u, height); x = e; }
  return { d, w: size, h: height };
}
