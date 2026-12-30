//! Tutto ciò che l'interfaccia può chiedere al programma. Ogni voce controlla da sé quello che riceve.
use crate::dati::{nome_file, scrivi_sicuro, Dati};
use crate::gcode::Riquadro;
use crate::motore::{adesso, Avvio, Esito, Evento, Guasto, Motore, Tempi};
use crate::{caratteri, seriale, simulatore};
use base64::{engine::general_purpose::STANDARD as B64, Engine};
use serde_json::{json, Value};
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering::SeqCst};
use std::sync::{mpsc, Arc, Mutex};
use std::time::{Duration, Instant};

pub type Filtri<'a> = (&'a str, Vec<String>);
/// Ciò che cambia tra la finestra vera e le prove automatiche.
pub trait Ui: Send + Sync {
    fn invia(&self, canale: &str, v: Value);
    fn titolo(&self, t: &str);
    fn tema(&self, t: &str);
    fn progresso(&self, p: Option<f64>);
    fn chiudi(&self);
    fn apri_file(&self, titolo: &str, filtri: Filtri, molti: bool, dir: Option<PathBuf>) -> Vec<PathBuf>;
    fn salva_file(&self, titolo: &str, filtri: Filtri, dir: Option<PathBuf>, nome: &str) -> Option<PathBuf>;
    fn apri_fuori(&self, cosa: &str);
}
pub struct App {
    pub mot: Arc<Motore>,
    pub dati: Dati,
    ui: Arc<dyn Ui>,
    pub modificato: AtomicBool,
    pub chiusura_vista: AtomicBool,
    da_aprire: Mutex<Option<PathBuf>>,
}
const IMPORTA: &[&str] = &["png", "jpg", "jpeg", "jfif", "webp", "gif", "avif", "heic", "heif", "bmp", "tif", "tiff", "svg", "dxf", "pdf", "ai", "gcode", "nc", "gc", "ngc", "tap", "lbrn", "lbrn2", "clb", "csv", "tsv"];
const COPIE: &str = "Impostazioni della macchina";
const ESTENSIONI: &str = "Estensioni";
const RECUPERO: &str = "Recupero/ultimo.bulino";
const ONDA: &str = include_str!("../ui/src/esempi/Onda.js");
pub fn predefinite() -> Value {
    json!({ "theme": "system", "advanced": false, "moduleW": 12, "baud": 115200, "jogFeed": 3000, "frameFeed": 3000, "simSpeed": 5, "autosave": true, "welcomed": false, "profile": "sculpfun-icube-ultra", "areaH": 130, "snap": true, "returnToStart": true, "scarto": { "x": 0, "y": 0 }, "rotativo": { "on": false, "k": 1, "diametro": 60 } })
}
fn txt(v: Option<&Value>) -> Esito<&str> {
    v.and_then(Value::as_str).ok_or_else(|| "Richiesta non valida.".into())
}
fn num(v: Option<&Value>) -> Esito<f64> {
    v.and_then(Value::as_f64).filter(|x| x.is_finite()).ok_or_else(|| "Numero non valido.".into())
}
fn riq(v: Option<&Value>) -> Option<Riquadro> {
    let n = |k| v?.get(k)?.as_f64().filter(|x| x.is_finite());
    Some(Riquadro { x0: n("x0")?, y0: n("y0")?, x1: n("x1")?, y1: n("y1")? })
}
fn io(e: std::io::Error) -> Guasto {
    use std::io::ErrorKind::*;
    match e.kind() {
        PermissionDenied => "Windows non permette di scrivere o leggere qui: scegli un’altra cartella.".into(),
        NotFound => "Il file non c’è più: forse è stato spostato o eliminato.".into(),
        StorageFull => "Il disco è pieno.".into(),
        _ => format!("Operazione sul file non riuscita ({e}).").into(),
    }
}
fn est_ok(f: &str) -> bool {
    f.ends_with(".js") && f.len() > 3 && !f.starts_with('.') && nome_file(f) == f
}
fn percorso(p: &Path) -> String {
    p.to_string_lossy().into_owned()
}

impl App {
    pub fn nuova(dir: PathBuf, ui: Arc<dyn Ui>, da_aprire: Option<PathBuf>) -> Arc<App> {
        let (tx, rx) = mpsc::channel::<Evento>();
        let tx = Mutex::new(tx);
        let mot = Motore::nuovo(Tempi::default(), Arc::new(move |e| { let _ = tx.lock().unwrap().send(e); }));
        let app = Arc::new(App { mot, dati: Dati::nuovo(dir), ui, modificato: AtomicBool::new(false), chiusura_vista: AtomicBool::new(false), da_aprire: Mutex::new(da_aprire) });
        let me = Arc::downgrade(&app);
        // Un solo filo si occupa degli eventi: li invia in ordine e impedisce al PC di addormentarsi durante un lavoro.
        std::thread::spawn(move || {
            let (mut da_inviare, mut ultimo, mut sveglio) = (false, Instant::now() - Duration::from_secs(1), false);
            loop {
                let e = rx.recv_timeout(if da_inviare { Duration::from_millis(80).saturating_sub(ultimo.elapsed()).max(Duration::from_millis(1)) } else { Duration::from_secs(2) });
                let Some(a) = me.upgrade() else { return };
                match e {
                    Ok(Evento::Stato) => da_inviare = true,
                    Ok(Evento::Registro { dir, testo }) => a.ui.invia("machine:log", json!({ "dir": dir.to_string(), "text": testo })),
                    Ok(Evento::Lavoro(j)) => {
                        a.registra(&j);
                        // Prima lo stato aggiornato, poi l'avviso: l'interfaccia non deve mai mostrare una fase vecchia.
                        a.ui.invia("machine:state", a.mot.foto());
                        da_inviare = true;
                        a.ui.invia("machine:job", j);
                        a.ui.progresso(None);
                    }
                    Err(mpsc::RecvTimeoutError::Timeout) => {}
                    Err(mpsc::RecvTimeoutError::Disconnected) => return,
                }
                if da_inviare && ultimo.elapsed() >= Duration::from_millis(80) {
                    let f = a.mot.foto();
                    let lavora = f["running"] == true;
                    if lavora {
                        a.ui.progresso(Some(f["job"]["acked"].as_f64().unwrap_or(0.0) / f["job"]["total"].as_f64().unwrap_or(1.0).max(1.0)));
                    }
                    if lavora != sveglio {
                        sveglio = lavora;
                        tieni_sveglio(sveglio);
                    }
                    a.ui.invia("machine:state", f);
                    (da_inviare, ultimo) = (false, Instant::now());
                }
            }
        });
        app
    }
    fn impostazioni(&self) -> Value {
        let mut b = predefinite();
        if let (Some(b), Some(Value::Object(s))) = (b.as_object_mut(), self.dati.json("impostazioni.json")) {
            b.extend(s);
        }
        b["profile"] = json!("sculpfun-icube-ultra");
        b
    }
    fn area(&self) -> Riquadro {
        let h = self.impostazioni()["areaH"].as_f64().unwrap_or(130.0).clamp(10.0, 150.0);
        Riquadro { x0: 0.0, y0: 0.0, x1: 150.0, y1: h }
    }
    fn registra(&self, j: &Value) {
        let n = |k: &str| j[k].as_f64().unwrap_or(0.0);
        let m = &j["meta"];
        let mut v = json!({ "at": j["startedAt"], "name": j["name"], "kind": j["kind"], "state": j["state"], "seconds": ((n("endedAt") - n("startedAt") - n("pausedMs")) / 1000.0).round().max(0.0), "estimated": j["estimated"].as_f64().map(f64::round), "reason": j["reason"], "material": m["material"], "moduleW": m["moduleW"] });
        if m["ov"] == true {
            v["ov"] = json!(true);
        }
        let r = self.dati.cambia("registro.json", json!([]), |l| {
            if !l.is_array() {
                *l = json!([]);
            }
            let l = l.as_array_mut().unwrap();
            match l.iter_mut().find(|q| q["at"] == v["at"]) {
                Some(q) => *q = v,
                None => l.push(v),
            }
            let troppi = l.len().saturating_sub(2000);
            l.drain(..troppi);
        });
        if let Ok(l) = r {
            self.ui.invia("registro", l);
        }
    }
    fn leggi_progetto(&self, f: &Path) -> Esito<Value> {
        let t = std::fs::read(f).map_err(io)?;
        Ok(json!({ "path": percorso(f), "text": String::from_utf8_lossy(&t) }))
    }
    fn documenti() -> Option<PathBuf> {
        std::env::var_os(if cfg!(windows) { "USERPROFILE" } else { "HOME" }).map(|h| PathBuf::from(h).join("Documents")).filter(|d| d.is_dir())
    }
    fn salva_come(&self, titolo: &str, etichetta: &str, est: &str, dir: Option<PathBuf>, nome: &str) -> Option<PathBuf> {
        let mut f = self.ui.salva_file(titolo, (etichetta, vec![est.into()]), dir, &format!("{nome}.{est}"))?;
        if f.extension().is_none_or(|e| !e.eq_ignore_ascii_case(est)) {
            let mut o = f.into_os_string();
            o.push(format!(".{est}"));
            f = o.into();
        }
        Some(f)
    }
    pub fn estensione(&self, nome: &str) -> Option<Vec<u8>> {
        est_ok(nome).then(|| std::fs::read(self.dati.p(ESTENSIONI).join(nome)).ok()).flatten()
    }
    fn cartella(&self, n: &str) -> Esito<PathBuf> {
        let d = self.dati.p(n);
        std::fs::create_dir_all(&d).map_err(io)?;
        Ok(d)
    }
    /// Chiusura della finestra: true se si può chiudere subito.
    pub fn puo_chiudere(&self) -> bool {
        let reale = { let c = self.mot.lock(); c.lavora() && c.tipo == Some("reale") };
        if !reale && !self.modificato.load(SeqCst) {
            return true;
        }
        self.chiusura_vista.store(false, SeqCst);
        self.ui.invia("chiusura", json!(if reale { "lavora" } else { "modifiche" }));
        false
    }
    pub fn alla_fine(&self) {
        if self.mot.lock().lavora() {
            let _ = self.mot.stop();
        }
        let _ = self.mot.scollega();
        let _ = std::fs::remove_file(self.dati.p(RECUPERO));
    }

    pub fn chiama(self: &Arc<Self>, ch: &str, a: &[Value]) -> Esito<Value> {
        let m = &self.mot;
        let fatto = |_: ()| Value::Null;
        match ch {
            "init" => {
                let rec = std::fs::metadata(self.dati.p(RECUPERO)).ok().and_then(|x| x.modified().ok()).and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok()).map(|d| json!({ "at": d.as_millis() as u64 }));
                let apri = self.da_aprire.lock().unwrap().take().and_then(|f| self.leggi_progetto(&f).ok());
                let s = self.impostazioni();
                self.ui.tema(s["theme"].as_str().unwrap_or("system"));
                Ok(json!({ "settings": s, "materials": self.dati.json("materiali.json"), "recents": self.dati.recenti(), "version": env!("CARGO_PKG_VERSION"), "os": sistema(), "arch": std::env::consts::ARCH, "state": m.foto(), "recover": rec, "open": apri, "prova": cfg!(feature = "prova") }))
            }
            "settings:set" => {
                let v = a.first().filter(|v| v.is_object()).ok_or("Impostazioni non valide.")?;
                self.ui.tema(v["theme"].as_str().unwrap_or("system"));
                self.dati.metti("impostazioni.json", v).map(fatto).map_err(io)
            }
            "materials:set" => self.dati.metti("materiali.json", a.first().filter(|v| v.is_array()).ok_or("Materiali non validi.")?).map(fatto).map_err(io),
            "dirty" => {
                self.modificato.store(a.first() == Some(&Value::Bool(true)), SeqCst);
                self.ui.titolo(a.get(1).and_then(Value::as_str).unwrap_or("Bulino"));
                Ok(Value::Null)
            }
            "recents" => Ok(self.dati.recenti()),
            "recents:remove" => {
                let p = txt(a.first())?.to_string();
                self.dati.cambia("recenti.json", json!([]), |v| if let Some(l) = v.as_array_mut() { l.retain(|x| x["path"] != p) }).map_err(io)?;
                Ok(self.dati.recenti())
            }
            // ---------- progetti ----------
            "project:open" => {
                let f = match a.first().and_then(Value::as_str) {
                    Some(p) => PathBuf::from(p),
                    None => match self.ui.apri_file("Apri progetto", ("Progetto Bulino", vec!["bulino".into()]), false, Self::documenti()).pop() {
                        Some(f) => f,
                        None => return Ok(Value::Null),
                    },
                };
                self.leggi_progetto(&f)
            }
            "project:opened" => self.dati.aggiungi_recente(txt(a.first())?, txt(a.get(1))?, a.get(2).cloned().unwrap_or(Value::Null)).map(fatto).map_err(io),
            "project:save" => {
                let o = a.first().ok_or("Richiesta non valida.")?;
                let copia = o["copy"] == true;
                let gia = o["file"].as_str().map(PathBuf::from);
                let f = match gia.clone().filter(|_| !copia) {
                    Some(f) => f,
                    None => {
                        let nome = nome_file(txt(o.get("name"))?) + if copia && gia.is_some() { " copia" } else { "" };
                        let dir = gia.as_ref().and_then(|g| g.parent().map(Path::to_path_buf)).or_else(Self::documenti);
                        match self.salva_come(if copia { "Salva una copia" } else { "Salva progetto" }, "Progetto Bulino", "bulino", dir, &nome) {
                            Some(f) => f,
                            None => return Ok(Value::Null),
                        }
                    }
                };
                self.dati.salva_progetto(&f, txt(o.get("text"))?, 10).map_err(io)?;
                let _ = self.dati.aggiungi_recente(&percorso(&f), &f.file_stem().unwrap_or_default().to_string_lossy(), o["thumb"].clone());
                let _ = std::fs::remove_file(self.dati.p(RECUPERO));
                Ok(json!(percorso(&f)))
            }
            "project:autosave" => scrivi_sicuro(&self.dati.p(RECUPERO), txt(a.first())?.as_bytes()).map(fatto).map_err(io),
            "project:autosave-clear" => {
                let _ = std::fs::remove_file(self.dati.p(RECUPERO));
                Ok(Value::Null)
            }
            "project:recover" => std::fs::read_to_string(self.dati.p(RECUPERO)).map(Value::from).map_err(io),
            "backups:show" => {
                self.ui.apri_fuori(&percorso(&self.cartella("Copie di sicurezza")?));
                Ok(Value::Null)
            }
            // ---------- file ----------
            "file:import" => {
                let est = a.first().and_then(Value::as_array).map(|l| l.iter().filter_map(|x| Some(x.as_str()?.to_string())).collect()).unwrap_or_else(|| IMPORTA.iter().map(|s| s.to_string()).collect());
                let molti = a.get(1) != Some(&Value::Bool(false));
                let mut out = vec![];
                for f in self.ui.apri_file("Importa", ("File supportati", est), molti, None) {
                    out.push(json!({ "name": f.file_name().unwrap_or_default().to_string_lossy(), "data": { "$b64": B64.encode(std::fs::read(&f).map_err(io)?) } }));
                }
                Ok(Value::Array(out))
            }
            "file:heic" => {
                let d = B64.decode(txt(a.first().and_then(|v| v.get("$b64")))?).map_err(|_| "Foto non valida.")?;
                Ok(json!({ "$b64": B64.encode(crate::foto::heic_in_jpeg(&d)?) }))
            }
            "file:export" | "file:export-bin" => {
                let o = a.first().ok_or("Richiesta non valida.")?;
                let dati = match o.get("data") {
                    Some(d) => B64.decode(txt(d.get("$b64"))?).map_err(|_| "Dati non validi.")?,
                    None => txt(o.get("text"))?.as_bytes().to_vec(),
                };
                let est = txt(o.get("ext"))?;
                if !["gcode", "svg", "png", "txt", "csv"].contains(&est) {
                    return Err("Formato non previsto.".into());
                }
                match self.salva_come("Esporta", o["label"].as_str().unwrap_or("File"), est, Self::documenti(), &nome_file(txt(o.get("name"))?)) {
                    Some(f) => scrivi_sicuro(&f, &dati).map(|_| json!(percorso(&f))).map_err(io),
                    None => Ok(Value::Null),
                }
            }
            "fonts:list" => Ok(caratteri::elenco()),
            "fonts:read" => Ok(json!({ "$b64": B64.encode(caratteri::leggi(txt(a.first())?, a.get(1).and_then(Value::as_u64).unwrap_or(0) as usize)?) })),
            "link" => {
                self.ui.apri_fuori(match txt(a.first())? {
                    "supporto" => "https://wiki.sculpfun.com/en/tutorials/icube-ultra/user-guide",
                    "prodotto" => "https://www.sculpfun.com/products/icube-ultra-portable-laser-engraving-machine",
                    _ => return Err("Collegamento sconosciuto.".into()),
                });
                Ok(Value::Null)
            }
            // ---------- macchina ----------
            "ports:list" => seriale::elenco_json().map_err(Into::into),
            "ports:diagnose" => seriale::diagnosi().map_err(Into::into),
            "machine:connect" => {
                let o = a.first().ok_or("Richiesta non valida.")?;
                match o["kind"].as_str() {
                    Some("simulata") => {
                        let h = self.area().y1;
                        m.collega("simulata", None, simulatore::apri(simulatore::Opzioni { velocita: o["simSpeed"].as_f64().unwrap_or(5.0).clamp(1.0, 200.0), impostazioni: vec![(131, h)], ..Default::default() }))
                    }
                    Some("reale") => {
                        let p = txt(o.get("port")).map_err(|_| Guasto::from("Scegli una porta."))?.to_string();
                        m.collega("reale", Some(p.clone()), seriale::apri(p, o["baud"].as_u64().filter(|b| (9600..=2_000_000).contains(b)).unwrap_or(115200) as u32))
                    }
                    _ => Err("Tipo di macchina non indicato.".into()),
                }
            }
            "machine:disconnect" => m.scollega().map(fatto),
            "machine:home" => m.a_zero().map(fatto),
            "machine:unlock" => m.sblocca().map(fatto),
            "machine:jog" => m.sposta(num(a.first())?, num(a.get(1))?, num(a.get(2))?, riq(a.get(3))).map(fatto),
            "machine:jog-z" => m.sposta_z(num(a.first())?, num(a.get(1))?).map(fatto),
            "machine:autofocus" => m.autofocus().map(fatto),
            "machine:air" => m.aria(a.first() == Some(&Value::Bool(true))).map(fatto),
            "machine:goto" => {
                let (x, y) = (num(a.first())?, num(a.get(1))?);
                let r = self.area();
                if m.lock().azzerata && (x < -0.01 || y < -0.01 || x > r.x1 + 0.01 || y > r.y1 + 0.01) {
                    return Err("Il punto è fuori dall’area di lavoro.".into());
                }
                m.vai(x, y, num(a.get(2))?).map(fatto)
            }
            "machine:frame" => m.perimetro(riq(a.first()).ok_or("Perimetro non valido.")?, num(a.get(1))?).map(fatto),
            "machine:cancel-jog" => {
                m.ferma_movimento();
                Ok(Value::Null)
            }
            "machine:exercise" => m.prova_movimenti(self.area(), num(a.first())?.clamp(100.0, 10000.0), num(a.get(1))?.clamp(1.0, 30.0) as u32).map(fatto),
            "machine:trace" => {
                let o = a.first().ok_or("Richiesta non valida.")?;
                let p: Option<Vec<[f64; 2]>> = o["points"].as_array().and_then(|l| l.iter().map(|q| Some([q.get(0)?.as_f64()?, q.get(1)?.as_f64()?])).collect());
                let p = p.filter(|p| p.len() >= 2).ok_or("Percorso non valido.")?;
                let r = self.area();
                if m.lock().azzerata && p.iter().any(|q| q[0] < -0.01 || q[1] < -0.01 || q[0] > r.x1 + 0.01 || q[1] > r.y1 + 0.01) {
                    return Err("Il percorso uscirebbe dall’area di lavoro.".into());
                }
                m.traccia(&p, num(o.get("power"))?, num(o.get("feed"))?, o["loops"].as_f64().unwrap_or(1.0).clamp(1.0, 200.0) as u32).map(fatto)
            }
            "machine:start" => {
                let o = a.first().ok_or("Richiesta non valida.")?;
                let mt = &o["meta"];
                let righe = txt(o.get("gcode"))?.split('\n').map(|l| l.trim_end_matches('\r').to_string()).collect();
                let limiti = riq(o.get("bounds")).ok_or("Mancano i limiti del lavoro.")?;
                m.avvia(righe, Avvio {
                    atteso: o["expectedKind"].as_str().unwrap_or("").into(),
                    nome: o["name"].as_str().unwrap_or("Lavoro").chars().take(80).collect(),
                    stima: o["estimated"].as_f64(),
                    limiti: Some(limiti),
                    s_max: o["sMax"].as_f64().unwrap_or(1000.0),
                    vel_max: o["maxFeed"].as_f64().unwrap_or(10000.0).min(10000.0),
                    accetta_ignota: o["acceptUnknownLaserMode"] == true,
                    m3: o["allowM3"] == true,
                    aria: o["allowAir"] == true,
                    rotativo: o["rotary"] == true,
                    meta: { let mut x = json!({ "material": mt["material"].as_str().unwrap_or("").chars().take(80).collect::<String>(), "moduleW": mt["moduleW"] }); if mt["part"] == true { x["ov"] = json!(true) } x },
                })
                .map(|_| Value::Null)
            }
            "machine:pause" => {
                m.pausa();
                Ok(Value::Null)
            }
            "machine:resume" => m.riprendi().map(fatto),
            "machine:stop" => m.stop().map(Value::Bool),
            "machine:query" => m.chiedi(txt(a.first())?).map(fatto),
            "machine:override" => m.correggi(txt(a.first())?, num(a.get(1))? as i32).map(fatto),
            "machine:command" => m.comando(txt(a.first())?, a.get(1) == Some(&Value::Bool(true))).map(|l| json!(l)),
            "machine:discover" => Ok(json!(m.scopri())),
            "machine:setting" => {
                let quante = std::fs::read_dir(self.dati.p(COPIE)).map(|d| d.count()).unwrap_or(0);
                if quante == 0 {
                    return Err("Manca la copia di sicurezza: la modifica non è stata fatta.".into());
                }
                let k = num(a.first())?;
                let (prima, ora) = m.imposta(k as u32, num(a.get(1))?)?;
                Ok(json!({ "old": prima, "now": ora }))
            }
            "machine:backup" => {
                let d = self.cartella(COPIE)?;
                let nome = format!("iCube Ultra {}", &crate::dati::data_nome(adesso())[..19]);
                let f = if a.get(1) == Some(&Value::Bool(true)) { Some(d.join(format!("{nome}.txt"))) } else { self.salva_come("Salva le impostazioni", "Testo", "txt", Some(d), &nome) };
                match f {
                    Some(f) => scrivi_sicuro(&f, txt(a.first())?.as_bytes()).map(|_| json!(true)).map_err(io),
                    None => Ok(json!(false)),
                }
            }
            "machine:pick-backup" => match self.ui.apri_file("Scegli una copia", ("Testo", vec!["txt".into()]), false, Some(self.cartella(COPIE)?)).pop() {
                Some(f) => Ok(json!(String::from_utf8_lossy(&std::fs::read(f).map_err(io)?))),
                None => Ok(Value::Null),
            },
            "registro" => Ok(self.dati.json("registro.json").filter(Value::is_array).unwrap_or(json!([]))),
            "registro:clear" => self.dati.metti("registro.json", &json!([])).map(fatto).map_err(io),
            // ---------- estensioni ----------
            "est:list" => {
                let mut l: Vec<String> = std::fs::read_dir(self.dati.p(ESTENSIONI)).map(|d| d.flatten().map(|e| e.file_name().to_string_lossy().into_owned()).filter(|n| est_ok(n)).collect()).unwrap_or_default();
                l.sort();
                Ok(json!(l))
            }
            "est:folder" => {
                self.ui.apri_fuori(&percorso(&self.cartella(ESTENSIONI)?));
                Ok(Value::Null)
            }
            "est:example" => std::fs::write(self.cartella(ESTENSIONI)?.join("Onda.js"), ONDA).map(fatto).map_err(io),
            "est:add" => {
                let Some(f) = self.ui.apri_file("Aggiungi estensione", ("Estensione di Bulino", vec!["js".into()]), false, None).pop() else { return Ok(json!(false)) };
                let n = f.file_name().unwrap_or_default().to_string_lossy().into_owned();
                if !est_ok(&n) {
                    return Err("Nome del file non valido.".into());
                }
                if std::fs::metadata(&f).map_err(io)?.len() > 1_000_000 {
                    return Err("Il file è troppo grande per essere un’estensione.".into());
                }
                std::fs::copy(&f, self.cartella(ESTENSIONI)?.join(n)).map(|_| json!(true)).map_err(io)
            }
            "est:remove" => {
                let n = txt(a.first())?;
                if !est_ok(n) {
                    return Err("Nome non valido.".into());
                }
                let f = self.dati.p(ESTENSIONI).join(n);
                trash::delete(&f).or_else(|_| std::fs::remove_file(&f)).map(fatto).map_err(io)
            }
            // ---------- simulazione ----------
            "sim:event" => {
                let k = txt(a.first())?;
                if k == "cavo" {
                    m.simula_cavo_staccato();
                    return Ok(Value::Null);
                }
                let s = m.simulatore().ok_or("Disponibile solo in simulazione.")?;
                let mut s = s.lock().unwrap();
                match k {
                    "apri" => s.sportello(true),
                    "chiudi" => s.sportello(false),
                    "finecorsa" => s.finecorsa(),
                    "muta" => s.muta = true,
                    _ => return Err("Evento sconosciuto.".into()),
                }
                Ok(Value::Null)
            }
            "sim:speed" => {
                if let Some(s) = m.simulatore() {
                    s.lock().unwrap().velocita = num(a.first())?.clamp(1.0, 200.0);
                }
                Ok(Value::Null)
            }
            #[cfg(feature = "prova")]
            "sim:foto" => {
                let s = m.simulatore().ok_or("Disponibile solo in simulazione.")?;
                let s = s.lock().unwrap();
                Ok(json!({ "traccia": s.traccia, "violazioni": s.violazioni, "scritture": s.scritture, "m": s.m, "m3": s.m3, "aria": s.aria, "autofocus": s.autofocus, "pos": s.pos }))
            }
            // ---------- finestra ----------
            "chiusura:vista" => {
                self.chiusura_vista.store(true, SeqCst);
                Ok(Value::Null)
            }
            "close-now" => {
                if self.mot.lock().tipo == Some("reale") && self.mot.lock().lavora() {
                    return Err("La macchina sta lavorando: fermala prima di chiudere.".into());
                }
                self.modificato.store(false, SeqCst);
                self.ui.chiudi();
                Ok(Value::Null)
            }
            _ => Err(format!("Richiesta sconosciuta: {ch}").into()),
        }
    }
    /// Corpo JSON {"ch": nome, "a": [argomenti]} e risposta {"ok": …}.
    pub fn rispondi(self: &Arc<Self>, corpo: &[u8]) -> Vec<u8> {
        if corpo.is_empty() {
            return br#"{"ok":false,"error":"Richiesta senza dati.","code":"VUOTA"}"#.to_vec();
        }
        let r = serde_json::from_slice::<Value>(corpo).map_err(|_| Guasto::from("Richiesta non valida.")).and_then(|v| {
            let a = v["a"].as_array().cloned().unwrap_or_default();
            let ch = v["ch"].as_str().unwrap_or("").to_string();
            std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| self.chiama(&ch, &a))).unwrap_or_else(|_| Err("Errore interno di Bulino: salva il progetto e riavvia il programma.".into()))
        });
        let v = match r {
            Ok(v) => json!({ "ok": true, "value": v }),
            Err(e) => json!({ "ok": false, "error": e.testo, "code": e.codice }),
        };
        serde_json::to_vec(&v).unwrap()
    }
}
fn sistema() -> String {
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        let o = std::process::Command::new("cmd").args(["/c", "ver"]).creation_flags(0x0800_0000).output();
        let t = o.map(|o| String::from_utf8_lossy(&o.stdout).trim().to_string()).unwrap_or_default();
        let v: String = t.chars().skip_while(|c| !c.is_ascii_digit()).take_while(|c| c.is_ascii_digit() || *c == '.').collect();
        let build: u32 = v.split('.').nth(2).and_then(|b| b.parse().ok()).unwrap_or(0);
        return format!("Windows {} ({v})", if build >= 22000 { "11" } else { "10" });
    }
    #[cfg(not(windows))]
    "Linux".into()
}
#[cfg(windows)]
fn tieni_sveglio(si: bool) {
    use windows::Win32::System::Power::{SetThreadExecutionState, ES_CONTINUOUS, ES_SYSTEM_REQUIRED};
    unsafe { SetThreadExecutionState(if si { ES_CONTINUOUS | ES_SYSTEM_REQUIRED } else { ES_CONTINUOUS }) };
}
#[cfg(not(windows))]
fn tieni_sveglio(_: bool) {}
