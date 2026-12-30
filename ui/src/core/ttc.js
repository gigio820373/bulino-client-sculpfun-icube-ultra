// Raccolte di caratteri .ttc del Mac (Helvetica, Avenir…): estrae un singolo carattere come file autonomo.
const U = (b) => new DataView(b.buffer, b.byteOffset, b.byteLength);
export const isTtc = (b) => b.length > 12 && String.fromCharCode(...b.slice(0, 4)) === 'ttcf';
export function quanti(b) { return isTtc(b) ? Math.min(64, U(b).getUint32(8)) : 1; }
export function estrai(b, k = 0) {
  if (!isTtc(b)) return b; const v = U(b), n = quanti(b); if (k >= n) throw new Error('Carattere non presente nella raccolta.'); const o = v.getUint32(12 + 4 * k), t = v.getUint16(o + 4), T = []; let pos = 12 + 16 * t;
  for (let i = 0; i < t; i++) { const e = o + 12 + 16 * i, len = v.getUint32(e + 12), off = v.getUint32(e + 8); if (off + len > b.length) throw new Error('Raccolta di caratteri danneggiata.'); T.push({ e, off, len, pos }); pos += (len + 3) & ~3; }
  const out = new Uint8Array(pos), w = U(out); out.set(b.subarray(o, o + 12)); T.forEach((x, i) => { const d = 12 + 16 * i; out.set(b.subarray(x.e, x.e + 8), d); w.setUint32(d + 8, x.pos); w.setUint32(d + 12, x.len); out.set(b.subarray(x.off, x.off + x.len), x.pos); }); return out;
}
/** Nome completo del carattere, letto dalla tabella "name". */
export function nome(b) { const v = U(b), t = v.getUint16(4); for (let i = 0; i < t; i++) { const e = 12 + 16 * i; if (String.fromCharCode(...b.slice(e, e + 4)) !== 'name') continue; const o = v.getUint32(e + 8); return nomeTabella(b.subarray(o, o + v.getUint32(e + 12))); } return null; }
export function nomeTabella(b) { const v = U(b), c = v.getUint16(2), s = v.getUint16(4); let r = null; for (let j = 0; j < c; j++) { const q = 6 + 12 * j, pid = v.getUint16(q), lang = v.getUint16(q + 4); if (v.getUint16(q + 6) !== 4) continue; const l = v.getUint16(q + 8), p = s + v.getUint16(q + 10), x = b.slice(p, p + l); if (pid === 3 || pid === 0) { let z = ''; for (let k = 0; k + 1 < x.length; k += 2) z += String.fromCharCode(x[k] << 8 | x[k + 1]); if (!r || lang === 0x409) r = z; } else if (!r && pid === 1) r = String.fromCharCode(...x); } return r; }
