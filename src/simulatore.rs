//! iCube Ultra simulata: interpreta i comandi GRBL 1.1 come farebbe un incisore. Non apre nessuna porta.
use crate::gcode::parole;
use crate::motore::{Apri, Motore, Trasporto};
use std::collections::{BTreeMap, VecDeque};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};

#[derive(Clone)]
pub struct Opzioni {
    pub velocita: f64,
    pub impostazioni: Vec<(u32, f64)>,
    pub allarme_iniziale: bool,
    pub info: bool,
    pub avvio_ms: u64,
    pub tipo: &'static str,
}
impl Default for Opzioni {
    fn default() -> Self {
        Opzioni { velocita: 5.0, impostazioni: vec![], allarme_iniziale: true, info: true, avvio_ms: 200, tipo: "simulata" }
    }
}
#[derive(Clone, Copy, Debug)]
struct Tratto {
    a: [f64; 3],
    f: f64,
    s: f64,
    jog: bool,
}
/// Movimento eseguito: da, a, potenza, velocità.
pub type Traccia = (f64, f64, f64, f64, f64, f64);

pub struct Sim {
    pub velocita: f64,
    pub set: BTreeMap<u32, f64>,
    pub traccia: Vec<Traccia>,
    pub violazioni: Vec<String>,
    pub scritture: Vec<String>,
    pub max_rx: usize,
    pub rifiuta: bool,
    pub muta: bool,
    pub m: i32,
    pub m3: u32,
    pub aria: bool,
    pub autofocus: u32,
    pub pos: [f64; 3],
    pub coda: VecDeque<Tratto2>,
    out: String,
    info: bool,
    allarme_iniziale: bool,
    rx: Vec<u8>,
    stato: &'static str,
    g: i32,
    assoluto: bool,
    f: f64,
    s: f64,
    testa: Option<[f64; 3]>,
    tratto: Option<Tratto>,
    sinc: bool,
    conta: u32,
    porta: bool,
    era_ferma: bool,
    fo: f64,
    so: f64,
    lunga: f64,
}
/// Tratto in coda, opaco per chi guarda da fuori.
pub struct Tratto2(Tratto);
const RX: usize = 128;
const PLANNER: usize = 15;

impl Sim {
    pub fn nuovo(o: &Opzioni) -> Sim {
        let mut set: BTreeMap<u32, f64> = [
            (0, 10.0), (1, 25.0), (2, 0.0), (3, 0.0), (4, 0.0), (5, 0.0), (6, 0.0), (10, 1.0), (11, 0.01), (12, 0.002), (13, 0.0), (20, 0.0), (21, 1.0), (22, 1.0), (23, 3.0), (24, 300.0), (25, 3000.0), (26, 250.0), (27, 1.0),
            (28, 1000.0), (30, 1000.0), (31, 0.0), (32, 1.0), (41, 1.0), (43, 0.0), (44, 1.0), (45, 0.0), (100, 80.0), (101, 80.0), (102, 80.0), (110, 10000.0), (111, 10000.0), (112, 1000.0), (120, 500.0), (121, 500.0), (122, 100.0),
            (130, 150.0), (131, 150.0), (132, 80.0), (453, 0.0), (454, 3.0), (455, 6.0), (456, 300.0), (457, 300.0),
        ].into();
        set.extend(o.impostazioni.iter().copied());
        let mut s = Sim {
            velocita: o.velocita, set, traccia: vec![], violazioni: vec![], scritture: vec![], max_rx: 0, rifiuta: false, muta: false, m: 5, m3: 0, aria: false, autofocus: 0, pos: [63.0, 41.0, 20.0], coda: VecDeque::new(), out: String::new(), info: o.info, allarme_iniziale: o.allarme_iniziale, rx: vec![], stato: "Idle", g: 0,
            assoluto: true, f: 0.0, s: 0.0, testa: None, tratto: None, sinc: false, conta: 0, porta: false, era_ferma: false, fo: 100.0, so: 100.0, lunga: 0.0,
        };
        s.riparti();
        s
    }
    fn riparti(&mut self) {
        self.rx.clear();
        self.coda.clear();
        self.stato = if self.allarme_iniziale && self.set[&22] != 0.0 { "Alarm" } else { "Idle" };
        (self.g, self.assoluto, self.f, self.s, self.m) = (0, true, 0.0, 0.0, 5);
        (self.testa, self.tratto, self.sinc, self.porta) = (None, None, false, false);
        (self.fo, self.so, self.aria) = (100.0, 100.0, false);
    }
    pub fn di(&mut self, l: &str) {
        self.out.push_str(l);
        self.out.push_str("\r\n");
    }
    fn saluta(&mut self) {
        self.di("Grbl 1.1f ['$' for help]");
        if self.stato == "Alarm" {
            self.di("[MSG:'$H'|'$X' to unlock]");
        }
    }
    pub fn scrivi(&mut self, d: &[u8]) {
        for &c in d {
            match c {
                b'?' => self.rapporto(),
                b'!' => match self.stato {
                    "Run" => self.stato = "Hold",
                    "Jog" => self.stato = "Idle",
                    _ => {}
                },
                b'~' if self.stato == "Hold" || (self.stato == "Door" && !self.porta) => {
                    self.stato = if self.coda.is_empty() && self.tratto.is_none() { "Idle" } else { "Run" };
                }
                b'~' => {}
                0x18 => {
                    let (era, porta) = (self.stato, self.porta);
                    let mov = matches!(era, "Run" | "Jog" | "Home");
                    self.riparti();
                    self.porta = porta;
                    self.stato = if mov || era == "Alarm" { "Alarm" } else { "Idle" };
                    if mov {
                        self.di("ALARM:3");
                    }
                    self.di("Grbl 1.1f ['$' for help]");
                }
                0x85 => {
                    if self.stato == "Jog" {
                        self.coda.clear();
                        self.tratto = None;
                        self.testa = None;
                        self.stato = "Idle";
                    }
                }
                0x90 => self.fo = 100.0,
                0x99 => self.so = 100.0,
                0x91..=0x94 => self.fo = (self.fo + [10.0, -10.0, 1.0, -1.0][(c - 0x91) as usize]).clamp(10.0, 200.0),
                0x9a..=0x9d => self.so = (self.so + [10.0, -10.0, 1.0, -1.0][(c - 0x9a) as usize]).clamp(10.0, 200.0),
                0x95..=0x97 => {}
                _ => {
                    self.rx.push(c);
                    self.max_rx = self.max_rx.max(self.rx.len());
                    if self.rx.len() > RX {
                        self.violazioni.push("memoria di ricezione superata".into());
                    }
                }
            }
        }
    }
    pub fn sportello(&mut self, aperto: bool) {
        self.porta = aperto;
        if aperto && matches!(self.stato, "Run" | "Hold" | "Idle" | "Jog") {
            self.era_ferma = self.stato == "Idle";
            self.stato = "Door";
        } else if !aperto && self.stato == "Door" && self.era_ferma {
            self.stato = "Idle";
        }
    }
    pub fn finecorsa(&mut self) {
        self.riparti();
        self.stato = "Alarm";
        self.di("ALARM:1");
    }
    fn rapporto(&mut self) {
        let st = match self.stato {
            "Door" => if self.porta { "Door:1" } else { "Door:0" },
            "Hold" => "Hold:0",
            s => s,
        };
        let (f, s) = self.tratto.as_ref().map_or((0.0, 0.0), |t| (t.f, if self.stato == "Run" { t.s } else { 0.0 }));
        let coda = if self.conta % 10 == 0 { "|WCO:0.000,0.000,0.000".to_string() } else { format!("|Ov:{},100,{}", self.fo, self.so) };
        self.conta += 1;
        let l = format!("<{st}|MPos:{:.3},{:.3},{:.3}|FS:{},{s}{coda}{}>", self.pos[0], self.pos[1], self.pos[2], f.round(), if self.porta { "|Pn:D" } else { "" });
        self.di(&l);
    }
    fn righe(&mut self) {
        while self.coda.len() < PLANNER && !self.sinc && !matches!(self.stato, "Hold" | "Door" | "Home") {
            let Some(i) = self.rx.iter().position(|b| *b == b'\n') else { break };
            let l: Vec<u8> = self.rx.drain(..=i).collect();
            let l = String::from_utf8_lossy(&l).trim().to_string();
            if let Some(r) = self.esegui(&l) {
                self.di(&r);
            }
        }
    }
    fn esegui(&mut self, l: &str) -> Option<String> {
        let ok = || Some("ok".to_string());
        let err = |n: u32| Some(format!("error:{n}"));
        match l {
            "" => return ok(),
            "$I" => {
                if !self.info {
                    return err(3);
                }
                self.di("[VER:1.1f.20170801:]");
                self.di(&format!("[OPT:V,{PLANNER},{RX}]"));
                return ok();
            }
            "$$" => {
                let v: Vec<String> = self.set.iter().map(|(k, v)| format!("${k}={v}")).collect();
                v.iter().for_each(|r| self.di(r));
                self.di("$safe=1");
                return ok();
            }
            "$G" => {
                let r = format!("[GC:G{} G54 G17 G21 G{} G94 M{} M{} T0 F{} S{}]", self.g, if self.assoluto { 90 } else { 91 }, self.m, if self.aria { 8 } else { 9 }, self.f, self.s);
                self.di(&r);
                return ok();
            }
            "$" | "$#" | "$N" => return ok(),
            "$X" => {
                if self.stato == "Alarm" {
                    self.stato = "Idle";
                }
                return ok();
            }
            "$H" => {
                if self.set[&22] == 0.0 {
                    return err(5);
                }
                self.stato = "Home";
                self.lunga = 1.2;
                return None;
            }
            "[esp212]" => {
                if self.stato != "Idle" {
                    return err(8);
                }
                self.autofocus += 1;
                self.stato = "Home";
                self.lunga = -1.0; // negativo: autofocus, non sposta X e Y
                return None;
            }
            _ => {}
        }
        if let Some((k, v)) = l.strip_prefix('$').and_then(|r| r.split_once('=')).and_then(|(k, v)| Some((k.parse::<u32>().ok()?, v.parse::<f64>().ok()?))) {
            self.scritture.push(l.into());
            if !self.rifiuta {
                self.set.insert(k, v);
            }
            return ok();
        }
        if self.stato == "Alarm" {
            return err(9);
        }
        let jog = l.starts_with("$J=");
        let l = if jog {
            if !matches!(self.stato, "Idle" | "Jog") {
                return err(8);
            }
            &l[3..]
        } else {
            if self.stato == "Jog" {
                return err(9);
            }
            l
        };
        let Some(ps) = parole(l) else { return err(20) };
        let (mut ass, mut f, mut s, mut g) = (self.assoluto, self.f, self.s, self.g);
        let mut a: [Option<f64>; 3] = [None; 3];
        let mut attesa = false;
        for (c, v) in ps {
            match (c, v as i32) {
                ('G', 90) => ass = true,
                ('G', 91) => ass = false,
                ('G', 0 | 1) => g = v as i32,
                ('G', 4) => attesa = true,
                ('G', 17 | 21 | 54 | 94) => {}
                ('M', 3..=5) => {
                    self.m = v as i32;
                    self.m3 += (v == 3.0) as u32;
                }
                ('M', 8 | 9) => self.aria = v == 8.0,
                ('X', _) => a[0] = Some(v),
                ('Y', _) => a[1] = Some(v),
                ('Z', _) => a[2] = Some(v),
                ('F', _) => f = v,
                ('S', _) => s = v,
                ('P', _) if attesa => {}
                _ => return err(20),
            }
        }
        if attesa {
            self.sinc = true;
            return None;
        }
        if !jog {
            (self.assoluto, self.f, self.s, self.g) = (ass, f, s, g);
        }
        if a.iter().any(Option::is_some) {
            let da = self.testa.unwrap_or(self.pos);
            let to: [f64; 3] = std::array::from_fn(|i| a[i].map_or(da[i], |v| if ass { v } else { da[i] + v }));
            if (jog || g == 1) && f <= 0.0 {
                return err(22);
            }
            let max_y = if self.set[&45] == 1.0 { 1000.0 } else { self.set[&131] };
            if to[0] < -0.5 || to[1] < if self.set[&45] == 1.0 { -1000.0 } else { -0.5 } || to[0] > self.set[&130] + 0.5 || to[1] > max_y + 0.5 {
                if jog {
                    return err(15);
                }
                self.violazioni.push(format!("uscita dall'area {to:?}"));
            }
            self.testa = Some(to);
            let vm = self.set[&110];
            self.coda.push_back(Tratto2(Tratto { a: to, f: if jog || g == 1 { f.min(vm) } else { vm }, s: if !jog && g == 1 && self.m != 5 { s } else { 0.0 }, jog }));
            if self.stato == "Idle" {
                self.stato = if jog { "Jog" } else { "Run" };
            }
        }
        ok()
    }
    /// Fa avanzare il tempo simulato e ritorna il testo da mandare al programma.
    pub fn avanza(&mut self, secondi: f64) -> String {
        let mut dt = secondi.min(0.25) * self.velocita;
        if self.stato == "Home" {
            if self.lunga > 0.0 {
                self.lunga -= dt;
                if self.lunga <= 0.0 {
                    self.pos = [0.0, 0.0, self.pos[2]];
                    self.fine_lunga();
                }
            } else {
                self.lunga += dt;
                if self.lunga >= 0.0 {
                    self.pos[2] = 6.0;
                    self.fine_lunga();
                }
            }
            return self.esce();
        }
        self.righe();
        while dt > 0.0 && matches!(self.stato, "Run" | "Jog") {
            if self.tratto.is_none() {
                self.tratto = self.coda.pop_front().map(|t| t.0);
                self.righe();
                match self.tratto {
                    None => {
                        self.testa = None;
                        self.sincronizza();
                        self.righe();
                        if self.coda.is_empty() {
                            self.stato = "Idle";
                            break;
                        }
                        continue;
                    }
                    Some(t) => {
                        if self.traccia.len() < 2_000_000 {
                            self.traccia.push((self.pos[0], self.pos[1], t.a[0], t.a[1], t.s, t.f));
                        }
                    }
                }
            }
            let t = self.tratto.unwrap();
            let d: [f64; 3] = std::array::from_fn(|i| t.a[i] - self.pos[i]);
            let lung = (d[0] * d[0] + d[1] * d[1] + d[2] * d[2]).sqrt();
            let serve = lung / (t.f / 60.0 * if t.jog { 1.0 } else { self.fo / 100.0 });
            if serve <= dt {
                self.pos = t.a;
                dt -= serve;
                self.tratto = None;
            } else {
                let k = dt / serve;
                self.pos = std::array::from_fn(|i| self.pos[i] + d[i] * k);
                dt = 0.0;
            }
        }
        if self.stato == "Idle" {
            self.sincronizza();
            self.righe();
        }
        self.esce()
    }
    fn fine_lunga(&mut self) {
        self.lunga = 0.0;
        self.testa = None;
        self.stato = "Idle";
        self.di("ok");
    }
    fn sincronizza(&mut self) {
        if self.sinc {
            self.sinc = false;
            self.di("ok");
        }
    }
    fn esce(&mut self) -> String {
        let o = std::mem::take(&mut self.out);
        if self.muta { String::new() } else { o }
    }
}

pub struct TrasportoSim {
    sim: Arc<Mutex<Sim>>,
    vivo: Arc<AtomicBool>,
    tipo: &'static str,
}
impl Trasporto for TrasportoSim {
    fn tipo(&self) -> &'static str {
        self.tipo
    }
    fn scrivi(&mut self, d: &[u8]) -> Result<(), String> {
        self.sim.lock().unwrap().scrivi(d);
        Ok(())
    }
    fn chiudi(&mut self) {
        self.vivo.store(false, Ordering::SeqCst);
    }
    fn simulatore(&self) -> Option<Arc<Mutex<Sim>>> {
        Some(self.sim.clone())
    }
}
pub fn apri(o: Opzioni) -> Apri {
    Box::new(move |mot: Arc<Motore>, gen| {
        let sim = Arc::new(Mutex::new(Sim::nuovo(&o)));
        let vivo = Arc::new(AtomicBool::new(true));
        let (s, v) = (sim.clone(), vivo.clone());
        std::thread::spawn(move || {
            std::thread::sleep(Duration::from_millis(o.avvio_ms));
            s.lock().unwrap().saluta();
            let mut ultimo = Instant::now();
            while v.load(Ordering::SeqCst) {
                std::thread::sleep(Duration::from_millis(4));
                let ora = Instant::now();
                let t = s.lock().unwrap().avanza((ora - ultimo).as_secs_f64());
                ultimo = ora;
                if !t.is_empty() {
                    mot.dati(gen, t.as_bytes());
                }
            }
        });
        Ok(Box::new(TrasportoSim { sim, vivo, tipo: o.tipo }) as Box<dyn Trasporto>)
    })
}
