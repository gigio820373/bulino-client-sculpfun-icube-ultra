//! Controllo della macchina. Lo stesso codice guida la iCube Ultra via USB e il simulatore:
//! cambia solo il "trasporto", cioè dove finiscono i byte.
use crate::comandi::{classifica, controlla_impostazione, AUTOFOCUS};
use crate::gcode::{verifica, Regole, Riquadro};
use crate::grbl::{leggi_riga, testo_allarme, testo_errore, Riga, Stato};
use serde_json::{json, Map, Value};
use std::collections::{BTreeMap, HashMap, VecDeque};
use std::sync::{Arc, Condvar, Mutex, MutexGuard};
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};

pub trait Trasporto: Send {
    /// "reale" oppure "simulata"
    fn tipo(&self) -> &'static str;
    fn scrivi(&mut self, d: &[u8]) -> Result<(), String>;
    fn chiudi(&mut self);
    fn simulatore(&self) -> Option<Arc<Mutex<crate::simulatore::Sim>>> {
        None
    }
}
pub type Apri = Box<dyn FnOnce(Arc<Motore>, u64) -> Result<Box<dyn Trasporto>, String> + Send>;

#[derive(Clone)]
pub enum Evento {
    Stato,
    Registro { dir: char, testo: String },
    Lavoro(Value),
}
#[derive(Debug, Clone, PartialEq)]
pub struct Guasto {
    pub testo: String,
    pub codice: Option<&'static str>,
}
impl From<String> for Guasto {
    fn from(testo: String) -> Self {
        Guasto { testo, codice: None }
    }
}
impl From<&str> for Guasto {
    fn from(t: &str) -> Self {
        t.to_string().into()
    }
}
pub type Esito<T = ()> = Result<T, Guasto>;
fn no<T>(t: impl Into<String>) -> Esito<T> {
    Err(Guasto { testo: t.into(), codice: None })
}

/// Tempi di attesa in millisecondi, ridotti nelle prove.
#[derive(Clone)]
pub struct Tempi {
    pub giro: u64,
    pub avvio: u64,
    pub risposta: u64,
    pub silenzio: u64,
    pub silenzio_lungo: u64,
    pub comando: u64,
    pub stop: u64,
    pub guardia: u64,
}
impl Default for Tempi {
    fn default() -> Self {
        Tempi { giro: 200, avvio: 2500, risposta: 1500, silenzio: 4000, silenzio_lungo: 90_000, comando: 3000, stop: 2500, guardia: 1000 }
    }
}

struct Attesa {
    id: u64,
    /// Numero di riga del lavoro; None per i comandi singoli.
    riga: Option<usize>,
    len: usize,
    testo: String,
}
#[derive(Clone, Default)]
pub struct Info {
    pub grbl: bool,
    pub versione: Option<String>,
    pub impostazioni: BTreeMap<u32, f64>,
    pub altre: BTreeMap<String, String>,
    pub rx: Option<usize>,
    pub planner: Option<u32>,
}
#[derive(Clone, Default)]
pub struct Lavoro {
    pub id: u64,
    pub nome: String,
    pub tipo: &'static str,
    pub totale: usize,
    pub inviate: usize,
    pub accettate: usize,
    pub stato: &'static str,
    pub inizio: u64,
    pub fine: Option<u64>,
    pub motivo: Option<String>,
    pub stima: Option<f64>,
    pub pausa_da: Option<&'static str>,
    pub pausa_chiesta: Option<u64>,
    pub pausa_ms: u64,
    pub pausa_inizio: Option<u64>,
    pub stop_confermato: Option<bool>,
    pub meta: Value,
    righe: Arc<Vec<String>>,
    tutte: bool,
}
impl Lavoro {
    pub fn json(&self) -> Value {
        json!({ "id": self.id, "name": self.nome, "kind": self.tipo, "total": self.totale, "sent": self.inviate, "acked": self.accettate, "state": self.stato, "startedAt": self.inizio, "endedAt": self.fine, "reason": self.motivo, "estimated": self.stima, "pausedBy": self.pausa_da, "pauseAsked": self.pausa_chiesta, "pausedMs": self.pausa_ms, "pauseStart": self.pausa_inizio, "stopConfirmed": self.stop_confermato, "meta": self.meta })
    }
}
#[derive(Clone)]
pub struct Avvio {
    pub atteso: String,
    pub nome: String,
    pub stima: Option<f64>,
    pub limiti: Option<Riquadro>,
    pub s_max: f64,
    pub vel_max: f64,
    pub accetta_ignota: bool,
    pub m3: bool,
    pub aria: bool,
    pub rotativo: bool,
    pub meta: Value,
}
impl Default for Avvio {
    fn default() -> Self {
        Avvio { atteso: String::new(), nome: "Lavoro".into(), stima: None, limiti: None, s_max: 1000.0, vel_max: f64::INFINITY, accetta_ignota: false, m3: false, aria: false, rotativo: false, meta: Value::Null }
    }
}

pub struct Cuore {
    pub tipo: Option<&'static str>,
    pub link: &'static str,
    pub porta: Option<String>,
    tr: Option<Box<dyn Trasporto>>,
    gen: u64,
    buf: Vec<u8>,
    coda: VecDeque<Attesa>,
    esiti: HashMap<u64, Result<(), String>>,
    prossimo: u64,
    pub st: Option<Stato>,
    wco: Option<Vec<f64>>,
    pub info: Info,
    allarme: Option<(u32, String, String)>,
    pub azzerata: bool,
    muta: bool,
    ultima: Instant,
    pub occupata: Option<&'static str>,
    spento: bool,
    ov: Option<Vec<f64>>,
    pub lavoro: Option<Lavoro>,
    in_reset: bool,
    guardia: u64,
    pub registro: VecDeque<(char, String)>,
    ev: Arc<dyn Fn(Evento) + Send + Sync>,
}
pub struct Motore {
    c: Mutex<Cuore>,
    cv: Condvar,
    pub t: Tempi,
}
type G<'a> = MutexGuard<'a, Cuore>;

pub fn adesso() -> u64 {
    SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_millis() as u64).unwrap_or(0)
}
/// Numero per il G-code: tre decimali, senza zeri inutili.
fn n(v: f64) -> String {
    let s = format!("{v:.3}");
    let s = s.trim_end_matches('0').trim_end_matches('.');
    if s == "-0" { "0".into() } else { s.into() }
}

impl Cuore {
    fn azzera(&mut self) {
        self.tipo = None;
        self.link = "scollegata";
        self.porta = None;
        self.tr = None;
        self.gen += 1;
        self.buf.clear();
        self.coda.clear();
        self.st = None;
        self.wco = None;
        self.info = Info::default();
        self.allarme = None;
        self.azzerata = false;
        self.muta = false;
        self.occupata = None;
        self.spento = false;
        self.ov = None;
        self.in_reset = false;
        self.guardia += 1;
        self.ultima = Instant::now();
    }
    fn annota(&mut self, dir: char, testo: impl Into<String>) {
        let testo = testo.into();
        self.registro.push_back((dir, testo.clone()));
        if self.registro.len() > 800 {
            self.registro.drain(..200);
        }
        (self.ev)(Evento::Registro { dir, testo });
    }
    fn cambiato(&self) {
        (self.ev)(Evento::Stato);
    }
    pub fn lavora(&self) -> bool {
        self.lavoro.as_ref().is_some_and(|j| j.stato == "in corso" || j.stato == "in pausa")
    }
    pub fn fase(&self) -> &'static str {
        if self.link != "collegata" || self.muta {
            return "sconosciuto";
        }
        self.st.as_ref().map_or("sconosciuto", |s| s.fase)
    }
    pub fn posizione(&self) -> Option<Vec<f64>> {
        let s = self.st.as_ref()?;
        if let Some(w) = &s.wpos {
            return Some(w.clone());
        }
        let m = s.mpos.as_ref()?;
        Some(m.iter().enumerate().map(|(i, v)| v - self.wco.as_ref().and_then(|w| w.get(i)).unwrap_or(&0.0)).collect())
    }
    fn imp(&self, k: u32) -> Option<f64> {
        self.info.impostazioni.get(&k).copied()
    }
    fn modo_laser(&self) -> Option<bool> {
        self.imp(32).map(|v| v == 1.0)
    }
    fn jog_ok(&self) -> bool {
        let v: f64 = self.info.versione.as_deref().unwrap_or("").trim_end_matches(|c: char| c.is_alphabetic()).parse().unwrap_or(0.0);
        self.info.grbl && v >= 1.1
    }
    fn rotativo(&self) -> bool {
        self.imp(45) == Some(1.0)
    }
    fn funzioni(&self) -> Value {
        let s = |k| self.imp(k);
        let due = |a, b| s(a).zip(s(b));
        let noto = !self.info.impostazioni.is_empty();
        let aperto = self.st.as_ref().is_some_and(|x| x.pin.contains('D')) || self.fase() == "coperchio";
        let nz = |v: Option<f64>| v.filter(|x| *x != 0.0);
        json!({
            "grbl": self.info.grbl, "jog": self.jog_ok(), "homing": if noto { json!((s(22).unwrap_or(0.0) as i64) & 1 == 1) } else { Value::Null },
            "laserMode": self.modo_laser(), "sMax": nz(s(30)), "travel": due(130, 131).map(|(a, b)| [a, b]),
            "maxFeed": due(110, 111).map(|(a, b)| a.min(b)), "accel": due(120, 121).map(|(a, b)| a.min(b)), "fast": self.info.rx.is_some(),
            "lid": if aperto { "aperto" } else { "sconosciuto" }, "rotary": s(45).map(|v| v == 1.0), "air": s(44).map(|v| v == 1.0), "buzzer": s(41).map(|v| v == 1.0),
            "fire": s(43).map(|v| v == 1.0), "door": self.info.altre.iter().find(|(k, _)| k.eq_ignore_ascii_case("safe")).map(|(_, v)| v.starts_with('1'))
        })
    }
    pub fn foto(&self) -> Value {
        let s: Map<String, Value> = self.info.impostazioni.iter().map(|(k, v)| (k.to_string(), json!(v))).collect();
        json!({
            "kind": self.tipo, "link": self.link, "port": self.porta, "phase": self.fase(), "sub": self.st.as_ref().and_then(|s| s.sub),
            "pos": if self.muta { None } else { self.posizione() }, "ov": self.ov, "feed": self.st.as_ref().and_then(|s| s.velocita), "s": self.st.as_ref().and_then(|s| s.s),
            "homed": self.azzerata, "alarm": self.allarme.as_ref().map(|(n, a, b)| json!({ "n": n, "title": a, "help": b })), "busy": self.occupata,
            "info": { "grbl": self.info.grbl, "version": self.info.versione, "settings": s, "extra": self.info.altre, "rx": self.info.rx, "planner": self.info.planner },
            "features": self.funzioni(), "job": self.lavoro.as_ref().map(|j| j.json()), "running": self.lavora()
        })
    }
    fn scrivi(&mut self, d: &[u8]) {
        if let Some(t) = self.tr.as_mut() {
            if let Err(e) = t.scrivi(d) {
                self.persa(Some(e));
            }
        }
    }
    /// Fa fallire tutti i comandi in attesa di risposta.
    fn fallisci(&mut self, msg: &str) {
        for a in std::mem::take(&mut self.coda) {
            if a.riga.is_none() {
                self.esiti.insert(a.id, Err(msg.into()));
            }
        }
    }
    fn persa(&mut self, e: Option<String>) {
        let Some(mut t) = self.tr.take() else { return };
        t.chiudi();
        self.gen += 1;
        self.fallisci("Collegamento perso.");
        if self.lavora() {
            self.fine_lavoro("sconosciuto", Some("Il collegamento si è interrotto durante il lavoro. Non so se la macchina si sia fermata: controllala di persona e, se serve, usa l’arresto di emergenza. Il lavoro non riparte da solo.".into()));
        }
        self.link = "persa";
        self.st = None;
        self.azzerata = false;
        self.occupata = None;
        self.annota('!', format!("Collegamento perso{}", e.map(|e| format!(": {e}")).unwrap_or_default()));
        self.cambiato();
    }
    fn fine_lavoro(&mut self, stato: &'static str, motivo: Option<String>) {
        let ora = adesso();
        let Some(j) = self.lavoro.as_mut() else { return };
        j.stato = stato;
        j.motivo = motivo.clone();
        j.fine = Some(ora);
        if let Some(p) = j.pausa_inizio.take() {
            j.pausa_ms += ora.saturating_sub(p);
        }
        j.righe = Arc::default();
        let v = j.json();
        self.annota('!', format!("Lavoro: {stato}{}", motivo.map(|m| format!(". {m}")).unwrap_or_default()));
        (self.ev)(Evento::Lavoro(v));
        self.cambiato();
    }
    /// Invia righe finché la memoria di ricezione dichiarata dalla macchina ha posto; se non la dichiara, una alla volta.
    fn alimenta(&mut self) {
        if !self.lavora() || self.tr.is_none() {
            return;
        }
        let cap = self.info.rx.map_or(0, |r| r - 1);
        let mut usati: usize = self.coda.iter().map(|a| a.len).sum();
        let mut out = Vec::new();
        let j = self.lavoro.as_mut().unwrap();
        let righe = j.righe.clone();
        while j.inviate < j.totale {
            let l = &righe[j.inviate];
            let len = l.len() + 1;
            if !self.coda.is_empty() && (cap == 0 || usati + len > cap) {
                break;
            }
            self.coda.push_back(Attesa { id: 0, riga: Some(j.inviate), len, testo: l.clone() });
            usati += len;
            out.extend_from_slice(l.as_bytes());
            out.push(b'\n');
            j.inviate += 1;
        }
        if !out.is_empty() {
            self.scrivi(&out);
        }
    }
    fn controlla_fine(&mut self) {
        let Some(j) = self.lavoro.as_mut() else { return };
        if j.stato != "in corso" || j.accettate < j.totale {
            return;
        }
        // Tutte le righe confermate (compresa l'attesa finale G4) e macchina ferma: solo ora il lavoro è davvero finito.
        if !j.tutte {
            j.tutte = true;
            if let Some(s) = self.st.as_mut() {
                s.vecchio = true;
            }
            self.scrivi(b"?");
            return;
        }
        if self.st.as_ref().is_some_and(|s| !s.vecchio && s.fase == "pronta") {
            self.fine_lavoro("finito", None);
        }
    }
    fn stato_ricevuto(&mut self, s: Stato) {
        if s.wco.is_some() {
            self.wco = s.wco.clone();
        }
        if s.ov.is_some() {
            self.ov = s.ov.clone();
        }
        if s.stato != "Alarm" {
            self.allarme = None;
        }
        let fase = s.fase;
        self.st = Some(s);
        if self.lavora() {
            let ora = adesso();
            let j = self.lavoro.as_mut().unwrap();
            if fase == "pausa" || fase == "coperchio" {
                j.pausa_da = Some(fase);
                if j.stato != "in pausa" {
                    j.stato = "in pausa";
                    j.pausa_inizio = Some(ora);
                }
            } else if fase == "lavorazione" && j.stato == "in pausa" {
                j.stato = "in corso";
                j.pausa_ms += ora.saturating_sub(j.pausa_inizio.take().unwrap_or(ora));
            }
            if j.stato == "in pausa" {
                j.pausa_chiesta = None;
            }
        }
        self.controlla_fine();
        self.cambiato();
    }
}

impl Motore {
    pub fn nuovo(t: Tempi, ev: Arc<dyn Fn(Evento) + Send + Sync>) -> Arc<Motore> {
        Arc::new(Motore {
            c: Mutex::new(Cuore {
                tipo: None, link: "scollegata", porta: None, tr: None, gen: 0, buf: vec![], coda: VecDeque::new(), esiti: HashMap::new(), prossimo: 1, st: None, wco: None, info: Info::default(), allarme: None,
                azzerata: false, muta: false, ultima: Instant::now(), occupata: None, spento: false, ov: None, lavoro: None, in_reset: false, guardia: 0, registro: VecDeque::new(), ev,
            }),
            cv: Condvar::new(),
            t,
        })
    }
    pub fn lock(&self) -> G<'_> {
        self.c.lock().unwrap_or_else(|e| e.into_inner())
    }
    pub fn foto(&self) -> Value {
        self.lock().foto()
    }
    pub fn simulatore(&self) -> Option<Arc<Mutex<crate::simulatore::Sim>>> {
        self.lock().tr.as_ref().and_then(|t| t.simulatore())
    }
    /// Aspetta che la condizione sia vera; si ferma anche se il collegamento cade.
    fn finche<'a>(&'a self, mut g: G<'a>, ms: u64, f: impl Fn(&Cuore) -> bool) -> (G<'a>, bool) {
        let fine = Instant::now() + Duration::from_millis(ms);
        loop {
            if f(&g) {
                return (g, true);
            }
            let ora = Instant::now();
            if g.tr.is_none() || ora >= fine {
                return (g, false);
            }
            g = self.cv.wait_timeout(g, (fine - ora).min(Duration::from_millis(50))).unwrap_or_else(|e| e.into_inner()).0;
        }
    }

    // ---------- collegamento ----------
    pub fn collega(self: &Arc<Self>, tipo: &str, porta: Option<String>, apri: Apri) -> Esito<Value> {
        let tipo: &'static str = match tipo {
            "reale" => "reale",
            "simulata" => "simulata",
            _ => return no("Tipo di macchina non indicato."),
        };
        let gen = {
            let mut g = self.lock();
            if g.link != "scollegata" && g.link != "persa" {
                return no("Una macchina è già collegata.");
            }
            g.azzera();
            g.lavoro = None;
            g.tipo = Some(tipo);
            g.porta = porta;
            g.link = "collegamento";
            g.cambiato();
            g.gen
        };
        let r = self.presentati(tipo, gen, apri);
        if r.is_err() {
            let mut g = self.lock();
            if let Some(mut t) = g.tr.take() {
                t.chiudi();
            }
            g.azzera();
            g.cambiato();
        }
        r
    }
    fn presentati(self: &Arc<Self>, tipo: &'static str, gen: u64, apri: Apri) -> Esito<Value> {
        let mut t = apri(self.clone(), gen)?;
        if t.tipo() != tipo {
            t.chiudi();
            return no("Il collegamento non corrisponde al tipo di macchina scelto.");
        }
        let mut g = self.lock();
        g.tr = Some(t);
        g = self.finche(g, self.t.avvio, |c| c.info.grbl).0; // GRBL si presenta dopo l'apertura; se non lo fa chiediamo lo stato
        for _ in 0..3 {
            if g.st.is_some() || g.link != "collegamento" {
                break;
            }
            g.scrivi(b"?");
            g = self.finche(g, self.t.risposta, |c| c.st.is_some()).0;
        }
        if g.link != "collegamento" {
            return no("La macchina si è scollegata durante l’avvio.");
        }
        if g.st.is_none() {
            return Err(Guasto { testo: "La porta si apre, ma la macchina non risponde. Controlla che la iCube Ultra sia accesa, con la chiave USB di sicurezza inserita e l’arresto di emergenza rilasciato, e di aver scelto la porta giusta.".into(), codice: Some("SILENT") });
        }
        g.info.grbl = true;
        g.link = "collegata";
        g.ultima = Instant::now();
        drop(g);
        let me = self.clone();
        std::thread::spawn(move || me.giro(gen));
        // Solo letture: nessuna impostazione viene scritta.
        for c in ["$I", "$$"] {
            if let Err(e) = self.cmd(c, self.t.comando) {
                self.lock().annota('!', format!("{c}: {}", e.testo));
            }
        }
        let g = self.lock();
        g.cambiato();
        Ok(g.foto())
    }
    pub fn scollega(&self) -> Esito {
        let mut g = self.lock();
        if g.lavora() {
            return no("C’è un lavoro in corso: fermalo prima di scollegare.");
        }
        let t = g.tr.take();
        g.fallisci("Collegamento chiuso.");
        g.azzera();
        g.cambiato();
        drop(g);
        self.cv.notify_all();
        if let Some(mut t) = t {
            t.chiudi();
        }
        Ok(())
    }
    /// Il trasporto avvisa che la porta è sparita.
    pub fn caduta(&self, gen: u64, e: Option<String>) {
        let mut g = self.lock();
        if g.gen == gen {
            g.persa(e);
        }
        drop(g);
        self.cv.notify_all();
    }
    /// Prova degli imprevisti: come se si staccasse il cavo. Vale solo con la macchina simulata.
    pub fn simula_cavo_staccato(&self) {
        let gen = {
            let g = self.lock();
            if g.tr.as_ref().is_none_or(|t| t.simulatore().is_none()) {
                return;
            }
            g.gen
        };
        self.caduta(gen, Some("cavo scollegato (simulato)".into()));
    }
    fn giro(self: Arc<Self>, gen: u64) {
        loop {
            std::thread::sleep(Duration::from_millis(self.t.giro));
            let mut g = self.lock();
            if g.gen != gen || g.link != "collegata" {
                return;
            }
            g.scrivi(b"?");
            let lim = if matches!(g.occupata, Some("homing" | "autofocus")) { self.t.silenzio_lungo } else { self.t.silenzio };
            if g.tr.is_some() && !g.muta && g.ultima.elapsed() > Duration::from_millis(lim) {
                g.muta = true;
                g.azzerata = false;
                g.annota('!', "La macchina non risponde");
                if g.lavora() {
                    g.scrivi(b"\x18");
                    g.fallisci("La macchina non risponde.");
                    g.fine_lavoro("sconosciuto", Some("La macchina ha smesso di rispondere. Ho inviato il comando di arresto, ma non posso confermare che sia stato eseguito: controllala di persona.".into()));
                }
                g.cambiato();
                self.cv.notify_all();
            }
        }
    }
    /// Byte in arrivo dalla macchina.
    pub fn dati(self: &Arc<Self>, gen: u64, d: &[u8]) {
        let mut g = self.lock();
        if g.gen != gen {
            return;
        }
        g.buf.extend_from_slice(d);
        while let Some(i) = g.buf.iter().position(|b| *b == b'\r' || *b == b'\n') {
            let l: Vec<u8> = g.buf.drain(..=i).collect();
            let t = String::from_utf8_lossy(&l[..i]).trim().to_string();
            if !t.is_empty() {
                self.riga(&mut g, &t);
            }
        }
        if g.buf.len() > 4096 {
            g.buf.clear();
        }
        drop(g);
        self.cv.notify_all();
    }
    fn riga(self: &Arc<Self>, g: &mut G, l: &str) {
        let Some(r) = leggi_riga(l) else { return };
        if !matches!(r, Riga::Altro(_) | Riga::ErroreTesto(_)) {
            g.ultima = Instant::now();
            if g.muta {
                g.muta = false;
                g.cambiato();
            }
        }
        if !matches!(r, Riga::Stato(_) | Riga::Ok) {
            g.annota('<', l);
        }
        match r {
            Riga::Stato(s) => g.stato_ricevuto(s),
            Riga::Ok => self.risposta(g, None),
            Riga::Errore(n) => self.risposta(g, Some(testo_errore(n))),
            Riga::ErroreTesto(t) => self.risposta(g, Some(t)),
            Riga::Allarme(n) => {
                let (a, b) = testo_allarme(n);
                let tutto = format!("{a}. {b}");
                g.allarme = Some((n, a, b));
                g.azzerata = false;
                if let Some(s) = g.st.as_mut() {
                    s.stato = "Alarm".into();
                    s.fase = "allarme";
                }
                g.fallisci(&tutto);
                if g.lavora() {
                    g.fine_lavoro("errore", Some(tutto));
                }
                g.cambiato();
            }
            Riga::Avvio(v) => {
                let ancora = g.link == "collegata" && !g.in_reset;
                g.info.grbl = true;
                g.spento = false;
                g.info.versione = Some(v);
                if ancora {
                    g.fallisci("La macchina si è riavviata.");
                    g.azzerata = false;
                    if g.lavora() {
                        g.fine_lavoro("errore", Some("La macchina si è riavviata durante il lavoro (alimentazione, cavo o arresto di emergenza). Il lavoro è stato interrotto.".into()));
                    }
                }
                g.cambiato();
            }
            Riga::Versione(v) => {
                let fine = v.find(|c: char| !(c.is_ascii_digit() || c == '.')).unwrap_or(v.len());
                if fine > 0 && v[fine..].chars().next().is_none_or(|c| c.is_ascii_alphabetic() || c == '.') {
                    let extra = v[fine..].chars().next().filter(|c| c.is_ascii_alphabetic());
                    g.info.versione = Some(format!("{}{}", v[..fine].trim_end_matches('.'), extra.map(String::from).unwrap_or_default()));
                }
            }
            Riga::Opzioni { planner, rx } => {
                g.info.rx = rx.filter(|r| *r >= 64).map(|r| r.min(1024) as usize);
                g.info.planner = planner;
            }
            Riga::Impostazione(k, v) => {
                g.info.impostazioni.insert(k, v);
            }
            Riga::ImpostazioneNome(k, v) => {
                g.info.altre.insert(k, v);
            }
            Riga::Messaggio(_) | Riga::Altro(_) => {}
        }
    }
    fn risposta(self: &Arc<Self>, g: &mut G, err: Option<String>) {
        let Some(a) = g.coda.pop_front() else { return };
        let Some(i) = a.riga else {
            g.esiti.insert(a.id, err.map_or(Ok(()), Err));
            return;
        };
        if !g.lavora() {
            return;
        }
        if let Some(t) = err {
            g.fine_lavoro("errore", Some(format!("La macchina ha rifiutato la riga {} ({}). {t}", i + 1, a.testo)));
            g.azzerata = false;
            Self::inizia_reset(g);
            let me = self.clone();
            std::thread::spawn(move || me.conferma_stop());
            return;
        }
        g.lavoro.as_mut().unwrap().accettate = i + 1;
        g.alimenta();
        g.controlla_fine();
        g.cambiato();
    }

    // ---------- comandi singoli ----------
    fn cmd(&self, testo: &str, ms: u64) -> Esito {
        let mut g = self.lock();
        if g.tr.is_none() || g.link != "collegata" {
            return no("Nessuna macchina collegata.");
        }
        if g.lavora() {
            return no("C’è un lavoro in corso.");
        }
        let id = g.prossimo;
        g.prossimo += 1;
        g.coda.push_back(Attesa { id, riga: None, len: testo.len() + 1, testo: testo.into() });
        g.annota('>', testo);
        g.scrivi(format!("{testo}\n").as_bytes());
        let (mut g, _) = self.finche(g, ms, |c| c.esiti.contains_key(&id));
        match g.esiti.remove(&id) {
            Some(r) => r.map_err(Guasto::from),
            None => {
                g.coda.retain(|a| a.id != id);
                no(if g.tr.is_none() { "Collegamento perso." } else { "La macchina non ha risposto al comando." })
            }
        }
    }
    fn libera(&self, anche_allarme: bool) -> Esito {
        let g = self.lock();
        if g.link != "collegata" {
            return no("Nessuna macchina collegata.");
        }
        if g.lavora() {
            return no("C’è un lavoro in corso.");
        }
        match g.fase() {
            "allarme" if !anche_allarme => no("La macchina è in allarme: torna a zero o sbloccala."),
            "pronta" | "allarme" | "movimento" => Ok(()),
            "coperchio" => no("Lo sportello risulta aperto: chiudilo prima di continuare."),
            _ => no("La macchina non è pronta."),
        }
    }
    fn ferma(&self) -> Esito {
        if self.lock().fase() == "pronta" { Ok(()) } else { no("La macchina si sta ancora muovendo.") }
    }
    fn serve_jog(&self) -> Esito {
        if self.lock().jog_ok() { Ok(()) } else { no("Gli spostamenti manuali richiedono GRBL 1.1.") }
    }
    fn occupa(&self, chi: Option<&'static str>) {
        let mut g = self.lock();
        g.occupata = chi;
        g.cambiato();
    }
    fn ancora(&self, chi: &str) -> bool {
        self.lock().occupata == Some(chi)
    }
    fn fresco(&self) {
        let mut g = self.lock();
        g.st = None;
        g.scrivi(b"?");
        let _ = self.finche(g, self.t.risposta, |c| c.st.is_some());
    }
    fn aspetta_pronta(&self, ms: u64) -> bool {
        let g = self.lock();
        let (g, _) = self.finche(g, ms, |c| matches!(c.fase(), "pronta" | "allarme"));
        g.fase() == "pronta"
    }
    /// M5 prima del primo movimento manuale; GRBL lo rifiuta mentre la testa si sposta, quindi basta una volta.
    fn laser_spento(&self) -> Esito {
        if self.lock().spento {
            return Ok(());
        }
        self.cmd("M5 S0", self.t.comando)?;
        self.lock().spento = true;
        Ok(())
    }
    /// Solo comandi di lettura.
    pub fn chiedi(&self, testo: &str) -> Esito {
        let c = testo.trim().to_uppercase();
        if c == "?" {
            self.lock().scrivi(b"?");
            return Ok(());
        }
        if !["$I", "$$", "$G", "$#", "$N", "$"].contains(&c.as_str()) {
            return no("Da qui puoi solo leggere informazioni: $I, $$, $G, $#, $N, ?");
        }
        self.cmd(&c, self.t.comando)
    }
    pub fn a_zero(&self) -> Esito {
        self.libera(true)?;
        {
            let g = self.lock();
            if g.imp(22).is_some_and(|v| (v as i64) & 1 == 0) {
                return no("Il ritorno a zero non è attivo su questa macchina ($22=0).");
            }
            if g.rotativo() {
                return no("Il rotativo è attivo ($45=1): il ritorno a zero farebbe girare i rulli senza trovare il finecorsa. Disattivalo prima.");
            }
        }
        {
            let mut g = self.lock();
            g.occupata = Some("homing");
            g.azzerata = false;
            g.cambiato();
        }
        let r = self.cmd("$H", self.t.silenzio_lungo);
        if r.is_ok() {
            let mut g = self.lock();
            g.azzerata = true;
            g.allarme = None;
            g.ultima = Instant::now();
            drop(g);
            self.fresco();
        }
        self.occupa(None);
        r
    }
    pub fn sblocca(&self) -> Esito {
        self.libera(true)?;
        self.cmd("$X", self.t.comando)?;
        let mut g = self.lock();
        g.allarme = None;
        g.cambiato();
        Ok(())
    }
    pub fn sposta(&self, dx: f64, dy: f64, vel: f64, limiti: Option<Riquadro>) -> Esito {
        self.libera(false)?;
        self.serve_jog()?;
        if ![dx, dy, vel].iter().all(|v| v.is_finite()) || vel < 1.0 {
            return no("Spostamento non valido.");
        }
        {
            let g = self.lock();
            match (g.azzerata, limiti, g.posizione()) {
                (true, Some(b), Some(p)) => {
                    let (x, y) = (p[0] + dx, p[1] + dy);
                    if x < b.x0 - 0.01 || x > b.x1 + 0.01 || y < b.y0 - 0.01 || y > b.y1 + 0.01 {
                        return no("Questo spostamento uscirebbe dall’area di lavoro.");
                    }
                }
                _ if dx.abs().max(dy.abs()) > 10.001 => return no("Finché non fai il ritorno a zero la posizione è sconosciuta: usa passi fino a 10 mm."),
                _ => {}
            }
        }
        self.laser_spento()?;
        self.cmd(&format!("$J=G91G21X{}Y{}F{}", n(dx), n(dy), vel.round()), self.t.comando)
    }
    /// Altezza della testa. L'asse Z non ha finecorsa: passi brevi e lenti.
    pub fn sposta_z(&self, dz: f64, vel: f64) -> Esito {
        self.libera(false)?;
        self.ferma()?;
        self.serve_jog()?;
        if !dz.is_finite() || dz == 0.0 || dz.abs() > 5.001 {
            return no("L’altezza si regola a passi fino a 5 mm, perché l’asse Z non ha finecorsa.");
        }
        self.laser_spento()?;
        self.cmd(&format!("$J=G91G21Z{}F{}", n(dz), vel.clamp(10.0, 600.0).round()), self.t.comando)
    }
    pub fn vai(&self, x: f64, y: f64, vel: f64) -> Esito {
        self.libera(false)?;
        self.serve_jog()?;
        if ![x, y, vel].iter().all(|v| v.is_finite()) || vel < 1.0 {
            return no("Posizione non valida.");
        }
        self.laser_spento()?;
        self.cmd(&format!("$J=G90G21X{}Y{}F{}", n(x), n(y), vel.round()), self.t.comando)
    }
    /// Percorre dei punti a laser spento: M5 prima di muovere e solo comandi $J, che non accendono il laser.
    fn percorri(&self, punti: &[[f64; 2]], vel: f64, giri: u32) -> Esito {
        self.occupa(Some("perimetro"));
        let r = (|| {
            self.laser_spento()?;
            'fuori: for _ in 0..giri {
                for [x, y] in punti {
                    if !self.ancora("perimetro") {
                        break 'fuori;
                    }
                    self.cmd(&format!("$J=G90G21X{}Y{}F{}", n(*x), n(*y), vel.round()), 60_000)?;
                }
            }
            self.fresco();
            self.aspetta_pronta(120_000);
            if self.lock().fase() == "allarme" {
                return no("La macchina è andata in allarme durante il movimento.");
            }
            Ok(())
        })();
        self.occupa(None);
        r
    }
    pub fn perimetro(&self, b: Riquadro, vel: f64) -> Esito {
        self.libera(false)?;
        self.serve_jog()?;
        self.percorri(&[[b.x0, b.y0], [b.x1, b.y0], [b.x1, b.y1], [b.x0, b.y1], [b.x0, b.y0]], vel, 1)
    }
    pub fn prova_movimenti(&self, b: Riquadro, vel: f64, giri: u32) -> Esito {
        self.libera(false)?;
        if !self.lock().azzerata {
            return no("Serve prima il ritorno a zero.");
        }
        let (x0, y0, x1, y1) = (b.x0 + 5.0, b.y0 + 5.0, b.x1 - 5.0, b.y1 - 5.0);
        self.percorri(&[[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0], [x1, y1], [x1, y0], [x0, y1]], vel, giri)
    }
    /// Percorre dei punti con un filo di luce: M4, quindi il raggio esiste solo mentre la testa si muove.
    pub fn traccia(&self, punti: &[[f64; 2]], potenza: f64, vel: f64, giri: u32) -> Esito {
        self.libera(false)?;
        self.ferma()?;
        let s_max = {
            let g = self.lock();
            if g.modo_laser() != Some(true) {
                return no("Serve la conferma della modalità laser ($32=1).");
            }
            g.imp(30).filter(|v| *v > 0.0).unwrap_or(1000.0)
        };
        if !(potenza > 0.0 && potenza <= 100.0 && (1.0..=10000.0).contains(&vel)) || punti.len() < 2 || punti.iter().flatten().any(|v| !v.is_finite()) {
            return no("Potenza, velocità o percorso non validi.");
        }
        let s = (potenza / 100.0 * s_max).round().max(1.0);
        {
            let mut g = self.lock();
            g.occupata = Some("traccia");
            g.spento = false;
            g.cambiato();
        }
        let p = |q: &[f64; 2]| format!("X{}Y{}", n(q[0]), n(q[1]));
        let r = (|| {
            for c in ["G21".to_string(), "G90".into(), format!("G0{}S0", p(&punti[0])), "M4 S0".into()] {
                self.cmd(&c, self.t.comando.max(30_000))?;
            }
            for _ in 0..giri {
                for q in &punti[1..] {
                    if !self.ancora("traccia") {
                        return Ok(());
                    }
                    self.cmd(&format!("G1{}S{s}F{}", p(q), vel.round()), 120_000)?;
                }
            }
            Ok(())
        })();
        self.spegni_dopo();
        self.occupa(None);
        r
    }
    /// Spegne il laser dopo un comando a mano; se la macchina non lo conferma, la ferma.
    fn spegni_dopo(&self) {
        if self.lock().link != "collegata" {
            return;
        }
        if self.cmd("M5 S0", 60_000).is_ok() {
            self.lock().spento = true;
            let _ = self.cmd("G4 P0.01", 60_000);
        } else if self.lock().tr.is_some() {
            self.reset();
        }
        self.fresco();
    }
    pub fn autofocus(&self) -> Esito {
        self.libera(false)?;
        self.ferma()?;
        if self.lock().rotativo() {
            return no("Con il rotativo attivo l’autofocus non è verificato: regola il fuoco a mano.");
        }
        self.laser_spento()?;
        self.occupa(Some("autofocus"));
        let r = self.cmd(AUTOFOCUS, self.t.silenzio_lungo).map_err(|e| Guasto { testo: format!("Autofocus non riuscito. {}", e.testo), ..e });
        if r.is_ok() {
            // La macchina potrebbe rispondere "ok" subito e muoversi dopo: aspetta che sia davvero ferma.
            std::thread::sleep(Duration::from_millis(self.t.giro * 2));
            self.fresco();
            self.aspetta_pronta(self.t.silenzio_lungo);
        }
        self.occupa(None);
        r?;
        if self.lock().fase() == "pronta" { Ok(()) } else { no("Dopo l’autofocus la macchina non è tornata pronta: controllala.") }
    }
    pub fn aria(&self, accesa: bool) -> Esito {
        self.libera(false)?;
        self.ferma()?;
        self.cmd(if accesa { "M8" } else { "M9" }, self.t.comando)
    }
    /// Comando scritto a mano. Quelli che possono accendere il laser o cambiare lo stato vogliono una conferma esplicita.
    pub fn comando(self: &Arc<Self>, testo: &str, confermato: bool) -> Esito<Vec<String>> {
        let c = classifica(testo);
        match c.tipo {
            "vietato" => return no(c.motivo),
            "tempo-reale" => {
                self.lock().scrivi(b"?");
                return Ok(vec![]);
            }
            "impostazione" => return no("Le impostazioni si cambiano dalla tabella, che ne salva prima una copia."),
            "laser" | "sensibile" if !confermato => return Err(Guasto { testo: c.motivo.into(), codice: Some("CONFERMA") }),
            _ => {}
        }
        if c.zero {
            return self.a_zero().map(|_| vec![]);
        }
        if c.testo == AUTOFOCUS {
            return self.autofocus().map(|_| vec![]);
        }
        if c.tipo != "lettura" {
            self.libera(c.testo == "$X")?;
        }
        if c.tipo == "laser" && self.lock().modo_laser() != Some(true) {
            return no("La macchina non conferma la modalità laser ($32=1): non accendo il laser a mano.");
        }
        let da = {
            let mut g = self.lock();
            if c.tipo != "lettura" {
                g.spento = false;
            }
            if ["G92", "G10", "G54", "G55", "G56", "G57", "G58", "G59"].iter().any(|x| c.testo.contains(x)) {
                g.azzerata = false;
            }
            let segno = format!("Comando {}", g.prossimo);
            g.registro.push_back(('!', segno.clone()));
            segno
        };
        if c.tipo == "laser" {
            self.sorveglia();
        }
        let r = self.cmd(&c.testo, if c.tipo == "movimento" { 60_000 } else { self.t.comando });
        let g = self.lock();
        let da = g.registro.iter().rposition(|(_, t)| *t == da).map_or(0, |i| i + 1);
        let out = g.registro.iter().skip(da).filter(|(d, _)| *d == '<').map(|(_, t)| t.clone()).collect();
        r.map(|_| out)
    }
    /// Dopo un comando manuale che può accendere il laser, a macchina ferma parte da solo M5.
    fn sorveglia(self: &Arc<Self>) {
        let me = self.clone();
        let (gen, mio) = {
            let mut g = self.lock();
            g.guardia += 1;
            (g.gen, g.guardia)
        };
        std::thread::spawn(move || {
            let mut fermo = 0;
            loop {
                std::thread::sleep(Duration::from_millis(me.t.guardia));
                {
                    let g = me.lock();
                    if g.gen != gen || g.guardia != mio || g.link != "collegata" || g.lavora() {
                        return;
                    }
                    fermo = if matches!(g.fase(), "lavorazione" | "movimento") { 0 } else { fermo + 1 };
                }
                if fermo >= 5 {
                    if me.cmd("M5 S0", me.t.comando).is_ok() {
                        let mut g = me.lock();
                        g.spento = true;
                        g.annota('!', "Laser spento automaticamente dopo il comando manuale");
                    } else {
                        me.reset();
                    }
                    return;
                }
            }
        });
    }
    /// Scrive una sola impostazione permanente, la rilegge e verifica che il valore sia quello chiesto.
    pub fn imposta(&self, k: u32, v: f64) -> Esito<(f64, f64)> {
        self.libera(true)?;
        let prima = {
            let g = self.lock();
            controlla_impostazione(k, v, &g.info.impostazioni)?;
            g.imp(k).unwrap()
        };
        self.cmd(&format!("${k}={v}"), self.t.comando.max(5000).min(self.t.comando * 2))?;
        self.lock().info.impostazioni.remove(&k);
        self.cmd("$$", self.t.comando)?;
        let mut g = self.lock();
        if [3, 23, 45, 100, 101, 130, 131].contains(&k) {
            g.azzerata = false;
        }
        let ora = g.imp(k);
        g.cambiato();
        match ora {
            Some(o) if (o - v).abs() <= (v.abs() * 1e-4).max(0.002) => {
                g.annota('!', format!("Impostazione ${k}: {prima} → {o}"));
                Ok((prima, o))
            }
            o => no(format!("La macchina non ha accettato la modifica: ${k} ora vale {}.", o.map_or("sconosciuto".into(), |x| x.to_string()))),
        }
    }
    /// Interroga la macchina con sole letture e raccoglie tutte le risposte.
    pub fn scopri(&self) -> Vec<String> {
        let segno = format!("Scoperta {}", adesso());
        self.lock().annota('!', segno.clone());
        for c in ["$", "$I", "$$", "$#", "$G", "$N"] {
            if let Err(e) = self.cmd(c, self.t.comando) {
                self.lock().annota('<', format!("({c}: {})", e.testo));
            }
        }
        self.fresco();
        let g = self.lock();
        let (g, _) = self.finche(g, 1500, |c| c.ov.is_some());
        let da = g.registro.iter().rposition(|(_, t)| *t == segno).map_or(0, |i| i + 1);
        g.registro.iter().skip(da).filter(|(d, _)| *d != '!').map(|(d, t)| format!("{d} {t}")).collect()
    }
    /// Correzioni in corsa di GRBL 1.1: velocità e potenza in percentuale, senza fermare il lavoro.
    pub fn correggi(&self, cosa: &str, passo: i32) -> Esito {
        let c = match (cosa, passo) {
            ("velocita", 0) => 0x90, ("velocita", 10) => 0x91, ("velocita", -10) => 0x92, ("velocita", 1) => 0x93, ("velocita", -1) => 0x94,
            ("potenza", 0) => 0x99, ("potenza", 10) => 0x9A, ("potenza", -10) => 0x9B, ("potenza", 1) => 0x9C, ("potenza", -1) => 0x9D,
            ("rapidi", 100) => 0x95, ("rapidi", 50) => 0x96, ("rapidi", 25) => 0x97,
            _ => return no("Correzione non valida."),
        };
        let mut g = self.lock();
        if !g.lavora() {
            return no("Le correzioni si usano durante un lavoro.");
        }
        g.scrivi(&[c, b'?']);
        g.annota('>', format!("Correzione {cosa}: {passo}"));
        if passo != 0 {
            if let Some(Value::Object(m)) = g.lavoro.as_mut().map(|j| &mut j.meta) {
                m.insert("ov".into(), json!(true));
            }
        }
        Ok(())
    }
    pub fn ferma_movimento(&self) {
        let mut g = self.lock();
        if matches!(g.occupata, Some("perimetro" | "traccia")) {
            g.occupata = None;
        }
        g.scrivi(&[0x85]);
    }

    // ---------- lavoro ----------
    /// `atteso` viene dalla conferma dell'utente: un lavoro confermato in simulazione non può finire sulla macchina vera.
    pub fn avvia(&self, righe: Vec<String>, o: Avvio) -> Esito<Value> {
        self.libera(false)?;
        self.ferma()?;
        let mut g = self.lock();
        if g.occupata.is_some() {
            return no("La macchina sta eseguendo un altro comando.");
        }
        let Some(tipo) = g.tipo else { return no("Nessuna macchina collegata.") };
        if o.atteso != tipo {
            return no(if tipo == "reale" { "La conferma era per la simulazione, ma è collegata la macchina reale. Ripeti il controllo prima di avviare." } else { "La conferma era per la macchina reale, ma è attiva la simulazione." });
        }
        match g.modo_laser() {
            Some(false) => return no("Nella macchina la modalità laser è disattivata ($32=0): il laser potrebbe restare acceso a testa ferma. Bulino non avvia il lavoro: verifica con LightBurn o con l’assistenza SCULPFUN."),
            None if !o.accetta_ignota => return no("Non è stato possibile verificare la modalità laser della macchina ($32)."),
            m if o.m3 && m != Some(true) => return no("La potenza costante (M3) è ammessa solo se la macchina conferma la modalità laser ($32=1)."),
            _ => {}
        }
        if let Some(s) = g.imp(30).filter(|s| *s > 0.0 && *s != o.s_max) {
            return no(format!("La scala di potenza della macchina ($30={s}) è diversa da quella del lavoro ({}).", o.s_max));
        }
        if o.rotativo != g.rotativo() {
            return no(if o.rotativo { "Il lavoro è per il rotativo, ma nella macchina non è attivo ($45=0). Attivalo da Macchina." } else { "Nella macchina è attivo il rotativo ($45=1), ma il lavoro è piano. Disattivalo da Macchina prima di avviare." });
        }
        if righe.is_empty() {
            return no("Il lavoro è vuoto.");
        }
        let e = verifica(&righe, &Regole { limiti: o.limiti, s_max: o.s_max, vel_max: o.vel_max, m3: o.m3, aria: o.aria });
        if let Some(e) = e.first() {
            return no(format!("Controllo del percorso non superato. {e}"));
        }
        let ora = adesso();
        let tot = righe.len();
        g.lavoro = Some(Lavoro { id: ora, nome: o.nome.clone(), tipo, totale: tot, stato: "in corso", inizio: ora, stima: o.stima, meta: o.meta, righe: Arc::new(righe), ..Default::default() });
        g.scrivi(&[0x90, 0x95, 0x99]);
        g.spento = false;
        g.guardia += 1;
        g.annota('!', format!("Avvio “{}” ({tipo}), {tot} righe", o.nome));
        g.alimenta();
        g.cambiato();
        Ok(g.foto())
    }
    pub fn pausa(&self) {
        let mut g = self.lock();
        if g.lavora() {
            g.lavoro.as_mut().unwrap().pausa_chiesta = Some(adesso());
            g.scrivi(b"!?");
            g.annota('>', "Pausa");
            g.cambiato();
        }
    }
    pub fn riprendi(&self) -> Esito {
        let mut g = self.lock();
        if g.lavoro.as_ref().is_none_or(|j| j.stato != "in pausa") {
            return Ok(());
        }
        if g.fase() == "coperchio" && g.st.as_ref().and_then(|s| s.sub) == Some(1) {
            return no("Lo sportello risulta ancora aperto: chiudilo prima di riprendere.");
        }
        g.scrivi(b"~?");
        g.annota('>', "Ripresa");
        Ok(())
    }
    /// Stop software: spegne il laser e svuota la memoria della macchina. Non sostituisce l'arresto di emergenza.
    /// Ritorna true solo se la macchina ha confermato.
    pub fn stop(&self) -> Esito<bool> {
        {
            let mut g = self.lock();
            if g.tr.is_none() {
                return no("Nessuna macchina collegata.");
            }
            if g.lavora() {
                g.fine_lavoro("interrotto", Some("Fermato da te.".into()));
                g.azzerata = false;
                Self::inizia_reset(&mut g);
                drop(g);
                return Ok(self.conferma_stop());
            }
            g.occupata = None;
        }
        Ok(self.reset())
    }
    fn inizia_reset(g: &mut G) {
        g.in_reset = true;
        g.fallisci("Fermato.");
        g.st = None;
        g.scrivi(b"\x18");
        g.annota('>', "Stop (reset software)");
    }
    fn reset(&self) -> bool {
        let mut g = self.lock();
        Self::inizia_reset(&mut g);
        drop(g);
        self.attendi_stop()
    }
    fn attendi_stop(&self) -> bool {
        let ferma = |c: &Cuore| c.st.as_ref().is_some_and(|s| matches!(s.fase, "pronta" | "allarme" | "coperchio"));
        let g = self.lock();
        let (mut g, ok) = self.finche(g, self.t.stop, ferma);
        g.in_reset = false;
        ok
    }
    fn conferma_stop(&self) -> bool {
        let id = self.lock().lavoro.as_ref().map(|j| j.id);
        let ok = self.attendi_stop();
        let mut g = self.lock();
        if let Some(j) = g.lavoro.as_mut().filter(|j| Some(j.id) == id) {
            j.stop_confermato = Some(ok);
            if !ok && j.stato != "sconosciuto" {
                j.stato = "sconosciuto";
                j.motivo = Some(format!("{} La macchina non ha confermato l’arresto: controllala di persona e, se serve, premi l’arresto di emergenza.", j.motivo.take().unwrap_or_default()));
                let v = j.json();
                (g.ev)(Evento::Lavoro(v));
            }
        }
        g.cambiato();
        ok
    }
}
