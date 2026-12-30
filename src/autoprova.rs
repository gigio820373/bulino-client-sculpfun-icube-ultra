//! Prova di sé stesso: fa girare motore, file e simulatore sul computer dell'utente senza toccare la macchina vera.
use crate::{api::{App, Filtri, Ui}, seriale};
use serde_json::{json, Value};
use std::path::PathBuf;
use std::sync::Arc;
use std::time::{Duration, Instant};

struct Zitta;
impl Ui for Zitta {
    fn invia(&self, _: &str, _: Value) {}
    fn titolo(&self, _: &str) {}
    fn tema(&self, _: &str) {}
    fn progresso(&self, _: Option<f64>) {}
    fn chiudi(&self) {}
    fn apri_file(&self, _: &str, _: Filtri, _: bool, _: Option<PathBuf>) -> Vec<PathBuf> { vec![] }
    fn salva_file(&self, _: &str, _: Filtri, d: Option<PathBuf>, n: &str) -> Option<PathBuf> { Some(d.unwrap_or_else(std::env::temp_dir).join(n)) }
    fn apri_fuori(&self, _: &str) {}
}
type Voce = (&'static str, bool, String);
pub fn esegui() -> Vec<Voce> {
    let mut out: Vec<Voce> = vec![];
    let dir = std::env::temp_dir().join(format!("bulino-autoprova-{}", std::process::id()));
    let app = App::nuova(dir.clone(), Arc::new(Zitta), None);
    let call = |c: &str, a: Value| app.chiama(c, a.as_array().unwrap()).map_err(|e| e.testo);
    let mut segna = |n: &'static str, r: Result<String, String>| out.push(match r { Ok(d) => (n, true, d), Err(d) => (n, false, d) });
    let verifica = |b: bool, t: &str| if b { Ok(String::new()) } else { Err(t.to_string()) };
    segna("Interfaccia incorporata", { let r = crate::risorse::servi(&app, "GET", "/index.html", b""); let j = crate::risorse::servi(&app, "GET", "/app.js", b""); verifica(r.stato == 200 && j.corpo.len() > 100_000, "mancano dei file") });
    segna("Avvio e impostazioni", call("init", json!([])).and_then(|v| call("settings:set", json!([v["settings"]])).map(|_| v["os"].as_str().unwrap_or("").to_string())));
    segna("Salvataggio con copie di sicurezza", (|| {
        let f = dir.join("Prova àè.bulino");
        for t in ["uno", "due"] { call("project:save", json!([{ "file": f, "text": t, "name": "x", "thumb": null }]))?; }
        let v = call("project:open", json!([f]))?;
        verifica(v["text"] == "due" && dir.join("Copie di sicurezza").join("Prova àè").is_dir(), "copia non trovata")
    })());
    segna("Caratteri installati", call("fonts:list", json!([])).and_then(|v| { let l = v.as_array().unwrap(); if let Some(f) = l.first() { call("fonts:read", json!([f["path"], f["idx"]]))?; } Ok(format!("{}", l.len())) }));
    segna("Elenco delle porte", seriale::diagnosi().map(|v| format!("{} ({} porte)", v["title"].as_str().unwrap_or(""), v["ports"].as_array().map_or(0, Vec::len))));
    segna("Lavoro completo sulla macchina simulata", (|| {
        call("machine:connect", json!([{ "kind": "simulata", "simSpeed": 200 }]))?;
        call("machine:home", json!([]))?;
        call("machine:autofocus", json!([]))?;
        let g = "G21\nG90\nM5 S0\nG0X20Y20S0\nM4 S0\nG1X60S400F6000\nY60\nX20\nY20\nM5 S0\nG4 P0.01";
        call("machine:start", json!([{ "gcode": g, "expectedKind": "simulata", "name": "Autoprova", "bounds": { "x0": 0, "y0": 0, "x1": 150, "y1": 130 }, "sMax": 1000, "maxFeed": 10000 }]))?;
        let t = Instant::now();
        while app.mot.lock().lavora() && t.elapsed() < Duration::from_secs(20) { std::thread::sleep(Duration::from_millis(20)); }
        let s = app.mot.foto()["job"]["state"].clone();
        let sim = app.mot.simulatore().unwrap();
        let sim = sim.lock().unwrap();
        verifica(s == "finito" && sim.m == 5 && sim.violazioni.is_empty() && sim.traccia.iter().filter(|q| q.4 > 0.0).count() == 4, "il percorso eseguito non corrisponde")
    })());
    segna("Percorso fuori dall’area rifiutato", {
        let r = call("machine:start", json!([{ "gcode": "G0X10Y10S0\nM4 S0\nG1X200S100F1000\nM5 S0", "expectedKind": "simulata", "bounds": { "x0": 0, "y0": 0, "x1": 150, "y1": 130 }, "sMax": 1000 }]));
        match r { Err(e) if e.contains("fuori dall’area") => Ok(String::new()), r => Err(format!("{r:?}")) }
    });
    let _ = app.mot.scollega();
    app.alla_fine();
    std::thread::sleep(Duration::from_millis(150));
    let _ = std::fs::remove_dir_all(&dir);
    out
}
