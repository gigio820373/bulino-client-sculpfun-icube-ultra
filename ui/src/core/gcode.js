// Generazione, verifica indipendente e stima dei tempi del G-code.
const fmt = (v) => { const s = (Math.round(v * 1000) / 1000).toFixed(3).replace(/\.?0+$/, ''); return s === '-0' ? '0' : s; };

/** Di norma solo M4 (potenza legata alla velocità): a testa ferma il laser si spegne. m3 = gruppi che l'utente ha scelto di tagliare a potenza costante. */
export function toGcode(M, { sMax = 1000, returnTo = null, map = null, m3 = null, aria = null } = {}) {
  const out = ['G21', 'G90', 'G17', 'G94', 'M5 S0'];
  let px = null, py = null, pf = null, ps = null, mode = '', on = false, cur = 'M4', aperta = false;
  for (let i = 0; i < M.n; i++) {
    if (map) map[i] = out.length;
    // l'aria cambia solo durante uno spostamento a laser spento
    const vuole = !!aria?.has(M.g[i]); if (vuole !== aperta && M.f[i] === 0) { if (on) { out.push('M5 S0'); ps = 0; on = false; } out.push(vuole ? 'M8' : 'M9'); aperta = vuole; }
    const want = m3?.has(M.g[i]) ? 'M3' : 'M4'; if (on && want !== cur && M.f[i] === 0) { out.push('M5 S0'); ps = 0; on = false; } if (!on) cur = want;
    const x = fmt(M.x[i]), y = fmt(M.y[i]), rapid = M.f[i] === 0;
    if (rapid) {
      if (x === px && y === py) continue;
      out.push('G0' + (x !== px ? 'X' + x : '') + (y !== py ? 'Y' + y : '') + (ps !== 0 ? 'S0' : '')); mode = 'G0'; ps = 0;
      if (!on) { out.push(cur + ' S0'); on = true; }
    } else {
      if (!on) { out.push(cur + ' S0'); on = true; ps = 0; }
      if (x === px && y === py) continue;
      const s = M.s[i] > 0 ? Math.max(1, Math.min(sMax, Math.round(M.s[i] * sMax))) : 0, f = Math.round(M.f[i]);
      out.push((mode !== 'G1' ? 'G1' : '') + (x !== px ? 'X' + x : '') + (y !== py ? 'Y' + y : '') + (s !== ps ? 'S' + s : '') + (f !== pf ? 'F' + f : ''));
      mode = 'G1'; ps = s; pf = f;
    }
    px = x; py = y;
  }
  out.push('M5 S0'); if (aperta) out.push('M9'); if (returnTo) out.push(`G0X${fmt(returnTo[0])}Y${fmt(returnTo[1])}`);
  out.push('G4 P0.01'); // GRBL risponde "ok" a questa riga solo quando tutti i movimenti precedenti sono finiti
  return out;
}
/** Impronta del percorso: la ripresa è ammessa solo se il lavoro è identico a quello interrotto. */
export function fingerprint(M) { let h = 2166136261; const mix = (v) => { h = Math.imul(h ^ v, 16777619); }; mix(M.n); for (let i = 0; i < M.n; i++) { mix(Math.round(M.x[i] * 1000)); mix(Math.round(M.y[i] * 1000)); mix(Math.round(M.s[i] * 1000)); mix(Math.round(M.f[i])); } return (h >>> 0).toString(16); }
/**
 * Parte rimanente dopo che la macchina ha accettato "line" righe. Torna indietro all'ultimo spostamento a laser spento,
 * considerando che le ultime righe accettate potevano essere ancora in memoria e non eseguite.
 */
export function resumeFrom(M, map, line, planner = 24) { let i = 0; const lim = Math.max(0, line - planner); let a = 0, b = M.n; while (a < b) { const m = (a + b) >> 1; if (map[m] <= lim) a = m + 1; else b = m; } i = Math.max(0, a - 1); while (i > 0 && M.f[i] !== 0) i--; const cut = (k) => M[k].slice(i, M.n); return { n: M.n - i, x: cut('x'), y: cut('y'), s: cut('s'), f: cut('f'), g: cut('g'), start: i }; }
const ALLOWED_G = new Set([0, 1, 4, 17, 21, 90, 94]), ALLOWED_M = new Set([4, 5]);
/** Rilegge il G-code riga per riga come farebbe la macchina e segnala tutto ciò che non dovrebbe esserci. */
export function verifyGcode(lines, { bounds = null, sMax = 1000, maxFeed = Infinity, allowM3 = false, allowAir = false } = {}) {
  const errors = []; let x = 0, y = 0, s = 0, f = 0, g = 0, m = 5, known = false, x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, burn = 0, maxS = 0, maxLen = 0, bytes = 0, out = false, air = false;
  const err = (i, t) => { if (errors.length < 20) errors.push(`Riga ${i + 1}: ${t}`); };
  lines.forEach((ln, i) => {
    bytes += ln.length + 1; if (ln.length > maxLen) maxLen = ln.length; if (ln.length > 78) err(i, 'riga troppo lunga');
    const w = ln.match(/[A-Z][-+0-9.]+/g) || []; if (w.join('') !== ln.replace(/\s/g, '')) return err(i, 'testo non riconosciuto');
    let nx = x, ny = y, mv = false, dwell = false;
    for (const t of w) {
      const c = t[0], v = +t.slice(1); if (!isFinite(v)) { err(i, 'numero non valido'); continue; }
      if (c === 'G') { if (!ALLOWED_G.has(v)) err(i, `comando G${v} non previsto`); if (v === 0 || v === 1) g = v; if (v === 4) dwell = true; }
      else if (c === 'M') { if (allowAir && (v === 8 || v === 9)) { air = v === 8; continue; } if (!ALLOWED_M.has(v) && !(v === 3 && allowM3)) err(i, `comando M${v} non previsto`); m = v; }
      else if (c === 'X') { nx = v; mv = true; } else if (c === 'Y') { ny = v; mv = true; } else if (c === 'S') s = v; else if (c === 'F') f = v; else if (!(c === 'P' && dwell)) err(i, `parola ${c} non prevista`);
    }
    if (s < 0 || s > sMax) err(i, `potenza S${s} fuori scala`); if (f > maxFeed + 0.5) err(i, `velocità F${f} oltre il massimo`); if (s > maxS) maxS = s;
    if (mv) {
      if (g === 0 && s > 0) err(i, 'spostamento rapido con potenza diversa da zero');
      if (g === 1 && !(f > 0)) err(i, 'movimento senza velocità');
      if (g === 1 && s > 0) { if (m !== 4 && m !== 3) err(i, 'potenza richiesta con laser non abilitato'); if (!known) err(i, 'laser acceso prima di raggiungere il punto iniziale'); burn++; }
      x = nx; y = ny; known = true; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      if (bounds && !out && (x < bounds.x0 - 0.002 || x > bounds.x1 + 0.002 || y < bounds.y0 - 0.002 || y > bounds.y1 + 0.002)) { out = true; err(i, `posizione X${x} Y${y} fuori dall’area`); }
    }
  });
  if (m !== 5) errors.push('Il programma non termina con il laser spento.');
  if (air) errors.push('Il programma non termina con l’aria spenta.');
  return { ok: !errors.length, errors, box: { x0, y0, x1, y1 }, burn, maxS, bytes, maxLen, count: lines.length };
}
/** Stima: profilo trapezoidale con velocità di giunzione, più il limite del cavo USB seriale. */
export function estimate(M, { accel = 500, rapid = 10000, baud = 115200, from = [0, 0] } = {}) {
  const n = M.n, t = new Float64Array(n + 1); if (!n) return { total: 0, t, serialLimited: false };
  const len = new Float64Array(n), vm = new Float64Array(n), ve = new Float64Array(n + 1), dx = new Float64Array(n), dy = new Float64Array(n);
  let px = from[0], py = from[1]; const jd = 0.01;
  for (let i = 0; i < n; i++) { const a = M.x[i] - px, b = M.y[i] - py, l = Math.hypot(a, b); len[i] = l; dx[i] = l ? a / l : 0; dy[i] = l ? b / l : 0; vm[i] = (M.f[i] || rapid) / 60; px = M.x[i]; py = M.y[i]; }
  for (let i = 1; i < n; i++) {
    if (!len[i] || !len[i - 1]) { ve[i] = 0; continue; }
    const c = -(dx[i] * dx[i - 1] + dy[i] * dy[i - 1]); let v = Math.min(vm[i], vm[i - 1]);
    if (c > -0.999999) { const sh = Math.sqrt(0.5 * (1 - c)); v = c > 0.999999 ? 0 : Math.min(v, Math.sqrt(accel * jd * sh / (1 - sh))); }
    ve[i] = v;
  }
  for (let i = n - 1; i >= 0; i--) ve[i] = Math.min(ve[i], Math.sqrt(ve[i + 1] ** 2 + 2 * accel * len[i]));
  for (let i = 0; i < n; i++) ve[i + 1] = Math.min(ve[i + 1], Math.sqrt(ve[i] ** 2 + 2 * accel * len[i]));
  let T = 0, slow = 0; const bps = baud / 10, perLine = 13 / bps; // circa 13 caratteri per riga
  for (let i = 0; i < n; i++) {
    const l = len[i], a = ve[i], b = ve[i + 1], v = vm[i]; let d = 0;
    if (l > 0) { const vp = Math.min(v, Math.sqrt((2 * accel * l + a * a + b * b) / 2)), la = (vp * vp - a * a) / (2 * accel), lb = (vp * vp - b * b) / (2 * accel); d = (vp - a) / accel + (vp - b) / accel + Math.max(0, l - la - lb) / vp; }
    if (d < perLine && l > 0) { slow += perLine - d; d = perLine; }
    T += d; t[i + 1] = T;
  }
  return { total: T, t, serialLimited: slow > T * 0.05 };
}
export function formatTime(s) { if (!isFinite(s)) return '–'; s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h} h ${String(m).padStart(2, '0')} min` : m ? `${m} min ${String(s % 60).padStart(2, '0')} s` : `${s} s`; }
