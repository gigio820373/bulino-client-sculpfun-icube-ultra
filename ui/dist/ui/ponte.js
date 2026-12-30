// Collegamento tra l'interfaccia e il programma in Rust. Ogni richiesta è un POST interno: nulla esce dal PC.
const ascolto = new Map(), prova = location.hostname === '127.0.0.1';
const b64 = (u) => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
const da64 = (t) => { const s = atob(t), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
const verso = (k, v) => v instanceof ArrayBuffer ? { $b64: b64(new Uint8Array(v)) } : ArrayBuffer.isView(v) ? { $b64: b64(new Uint8Array(v.buffer, v.byteOffset, v.byteLength)) } : v;
const da = (v) => v && typeof v === 'object' ? typeof v.$b64 === 'string' ? da64(v.$b64) : (Object.keys(v).forEach(k => { if (v[k] && typeof v[k] === 'object') v[k] = da(v[k]); }), v) : v;
// Due strade per parlare con il programma: richiesta interna oppure messaggio diretto. Se la prima non trasporta i dati si passa da sola alla seconda.
let diretta = false, n = 0; const attese = new Map(); window.__risposta = (id, j) => { attese.get(id)?.(j); attese.delete(id); };
const messaggio = (t) => new Promise(res => { attese.set(++n, res); window.ipc.postMessage(n + '|' + t); });
async function manda(t) { if (diretta) return messaggio(t); let j = null; try { j = await (await fetch('/api', { method: 'POST', headers: { 'content-type': 'application/json' }, body: t })).json(); } catch (e) { if (!window.ipc) throw e; } if ((!j || j.code === 'VUOTA') && window.ipc) { diretta = true; return messaggio(t); } return j; }
window.__evento = (ch, d) => { for (const f of ascolto.get(ch) || []) f(d); };
window.bulino = {
  async call(ch, ...a) {
    if (ch === 'confirm') return window.__conferma(...a);
    const j = await manda(JSON.stringify({ ch, a }, verso));
    if (j.ok) return da(j.value); const e = new Error(j.error); e.code = j.code; throw e;
  },
  on(ch, f) { ascolto.set(ch, [...(ascolto.get(ch) || []), f]); }, pathOf: () => '', mac: false
};
if (prova) (async () => { for (let n = 0; ;) try { for (const [c, d] of await (await fetch('/eventi?' + n)).json()) { n++; window.__evento(c, d); } } catch { await new Promise(r => setTimeout(r, 200)); } })();
