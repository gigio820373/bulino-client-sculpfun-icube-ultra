// Profilo macchina. Ogni dato porta la sua provenienza, così l'interfaccia non promette nulla di non verificato.
//  doc  = dichiarato da SCULPFUN  |  terzi = documentazione indipendente o recensioni  |  grbl = standard GRBL, da confermare  |  no = non disponibile qui
const P = {
  id: 'sculpfun-icube-ultra', name: 'SCULPFUN iCube Ultra', corto: 'iCube Ultra', w: 150, h: 130, maxFeed: 10000, baud: 115200, sMax: 1000, origin: 'in basso a sinistra',
  modules: [
    { w: 12, id: 'diodo', nome: 'Diodo blu 12 W', breve: 'Blu 12 W', nm: 455, punto: 0.08, tipo: 'Diodo 455 nm' },
    { w: 1.2, id: 'ir', nome: 'Infrarosso 1,2 W', breve: 'Infrarosso 1,2 W', nm: 1064, punto: 0.03, tipo: 'Infrarosso 1064 nm' }],
  accel: 500, // mm/s², solo per la stima dei tempi; se la macchina comunica $120/$121 si usa quello
  evidence: [
    ['Due laser: diodo blu 12 W (455 nm) e infrarosso 1,2 W (1064 nm)', 'doc', 'Scheda prodotto SCULPFUN. I moduli si scambiano a mano: ne lavora uno alla volta'],
    ['Area versione doppia: 150 × 130 o 150 × 135 mm', 'doc', 'La guida SCULPFUN dice 130, la scheda prodotto 135. Bulino parte dal valore più prudente; si cambia in Impostazioni'],
    ['Area versione singola: 150 × 150 mm', 'doc', 'Guida SCULPFUN'],
    ['Velocità massima 10.000 mm/min', 'doc', 'Scheda prodotto'],
    ['Collegamento USB con chip CH340, Bluetooth con l’app', 'doc', 'Guida SCULPFUN. Bulino usa solo l’USB: il protocollo Bluetooth non è documentato'],
    ['Compatibile con LightBurn e LaserGRBL', 'doc', 'Scheda prodotto: da qui deduciamo i comandi GRBL'],
    ['Sportello di sicurezza, chiave USB, arresto di emergenza', 'terzi', 'Diode Laser Wiki'],
    ['Autofocus con il comando [esp212]', 'terzi', 'Diode Laser Wiki. Bulino lo usa ma non è ancora provato su una macchina vera'],
    ['Altezza Z senza finecorsa', 'terzi', 'Diode Laser Wiki: per questo Bulino muove Z solo a passi brevi'],
    ['Rotativo RA Mini con $45=1', 'terzi', 'Diode Laser Wiki: va attivato prima e disattivato dopo'],
    ['Aria assistita ($44) e comandi M8/M9', 'grbl', 'L’accessorio esiste, ma non è scritto se risponda a M8 e M9: si prova da Macchina'],
    ['Fotocamera iCAM da 5 MP', 'doc', 'Accessorio SCULPFUN. Bulino la usa come una normale fotocamera USB: da verificare'],
    ['Velocità seriale 115200, potenza da 0 a 1000', 'grbl', 'Valori abituali: Bulino legge $30 dalla macchina e si adegua'],
    ['Potenza dinamica M4, pausa, ripresa, stop, correzioni in corsa', 'grbl', 'Comandi standard GRBL 1.1'],
    ['Lavori salvati nella memoria della macchina', 'no', 'La memoria c’è, ma il modo di scriverci non è documentato']]
};
export const PROFILES = { [P.id]: P };
export const DEFAULT_PROFILE = P.id;
export const ALTEZZE = [[130, '130 mm: versione doppia, valore prudente'], [135, '135 mm: versione doppia, come da scheda prodotto'], [150, '150 mm: versione con il solo diodo']];
/** L'altezza utile dipende dalla versione: la sceglie l'utente nelle impostazioni. */
export const setAltezza = (h) => { P.h = ALTEZZE.some(a => a[0] === +h) ? +h : 130; };
export const getProfile = () => P;
export const IR = 1.2, modulo = (w) => P.modules.find(m => m.w === w) || P.modules[0];
export const normalizza = (w) => (w > 0 && w < 2 ? 1.2 : 12);
