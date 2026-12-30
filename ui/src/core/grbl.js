// Lettura dei messaggi GRBL 1.1 e spiegazioni in italiano.
export const ERRORS = {
  1: 'Comando incompleto.', 2: 'Numero scritto male in un comando.', 3: 'Comando $ non riconosciuto dalla macchina.', 4: 'Valore negativo non ammesso.', 5: 'Ritorno a zero (homing) non attivo nella macchina.',
  7: 'La memoria delle impostazioni della macchina non è leggibile: ha ripristinato i valori di fabbrica.', 8: 'Comando possibile solo a macchina ferma e pronta.', 9: 'Macchina bloccata da un allarme o da un movimento: sbloccala o torna a zero.',
  10: 'Limiti software attivi senza homing.', 11: 'Riga troppo lunga.', 13: 'Sportello o sicurezza aperti.', 14: 'Riga troppo lunga per la memoria della macchina.', 15: 'Spostamento oltre l’area della macchina.', 16: 'Spostamento manuale non valido.', 17: 'La modalità laser richiede un’uscita regolabile.',
  20: 'Comando non supportato dalla macchina.', 21: 'Comandi in conflitto nella stessa riga.', 22: 'Velocità non impostata.', 23: 'Valore intero richiesto.', 24: 'Comandi in conflitto nella stessa riga.', 33: 'Destinazione del movimento non valida.', 34: 'Raggio dell’arco non valido.'
};
export const ALARMS = {
  1: ['Finecorsa toccato', 'La testa ha raggiunto un limite fisico e la posizione potrebbe non essere più esatta. Controlla che nulla blocchi la testa, poi torna a zero.'],
  2: ['Destinazione fuori dall’area', 'Il movimento richiesto supera l’area della macchina. Controlla origine e posizione del disegno.'],
  3: ['Arresto durante il movimento', 'La macchina è stata fermata mentre si muoveva: la posizione non è più affidabile. Torna a zero prima di continuare.'],
  4: ['Sonda non pronta', 'Il sensore non era nello stato previsto.'], 5: ['Sonda non trovata', 'Il sensore non ha toccato il materiale.'],
  6: ['Ritorno a zero interrotto', 'Il ritorno a zero è stato interrotto. Ripetilo.'],
  7: ['Sportello aperto durante il ritorno a zero', 'Chiudi lo sportello e ripeti il ritorno a zero.'],
  8: ['Ritorno a zero non riuscito', 'La testa non si è staccata dal finecorsa. Controlla che scorra liberamente.'],
  9: ['Ritorno a zero non riuscito', 'Il finecorsa non è stato trovato. Controlla che la testa scorra liberamente.']
};
export const errorText = (n) => ERRORS[n] || `La macchina ha segnalato l’errore ${n}, non previsto dallo standard GRBL.`;
export const alarmText = (n) => ALARMS[n] || [`Allarme ${n}`, 'La macchina ha segnalato un allarme non previsto dallo standard GRBL. Consulta il manuale SCULPFUN.'];
export const STATE_MAP = { Idle: 'pronta', Run: 'lavorazione', Hold: 'pausa', Jog: 'movimento', Alarm: 'allarme', Door: 'coperchio', Check: 'prova', Home: 'homing', Sleep: 'riposo' };

export function parseStatus(line) {
  if (!/^<.*>$/.test(line)) return null;
  const f = line.slice(1, -1).split('|'), [st, sub] = f[0].split(':'), r = { state: st, sub: sub === undefined ? null : +sub, phase: STATE_MAP[st] || 'sconosciuto' };
  const v = (s) => s.split(',').map(Number);
  for (const p of f.slice(1)) {
    const k = p.indexOf(':'), a = p.slice(0, k), b = p.slice(k + 1);
    if (a === 'MPos') r.mpos = v(b); else if (a === 'WPos') r.wpos = v(b); else if (a === 'WCO') r.wco = v(b); else if (a === 'FS') [r.feed, r.s] = v(b); else if (a === 'F') r.feed = +b; else if (a === 'Bf') r.bf = v(b); else if (a === 'Pn') r.pins = b; else if (a === 'Ov') r.ov = v(b);
  }
  return r;
}
export function parseLine(raw) {
  const line = raw.trim(); let m;
  if (!line) return null;
  if (line === 'ok') return { t: 'ok' };
  if ((m = /^error:\s*(\d+)/i.exec(line))) return { t: 'error', n: +m[1] };
  if (/^error/i.test(line)) return { t: 'error', n: -1, text: line };
  if ((m = /^ALARM:\s*(\d+)/i.exec(line))) return { t: 'alarm', n: +m[1] };
  if (line[0] === '<') { const s = parseStatus(line); return s ? { t: 'status', s } : { t: 'other', line }; }
  if ((m = /^\$(\d+)\s*=\s*([-\d.]+)/.exec(line))) return { t: 'setting', n: +m[1], v: +m[2] };
  if ((m = /^Grbl\w*\s+v?([\d.]+\w?)/i.exec(line))) return { t: 'banner', version: m[1], line };
  if ((m = /^\[VER:([^:\]]*)/.exec(line))) return { t: 'ver', version: m[1], line };
  if ((m = /^\[OPT:([^,\]]*)(?:,(\d+))?(?:,(\d+))?/.exec(line))) return { t: 'opt', opts: m[1], planner: m[2] ? +m[2] : null, rx: m[3] ? +m[3] : null };
  if (line[0] === '[') return { t: 'msg', line };
  return { t: 'other', line };
}
