//! Solo per le prove automatiche: mostra l'interfaccia a un browser sullo stesso computer. Non è nel programma consegnato.
use crate::api::{App, Filtri, Ui};
use serde_json::{json, Value};
use std::io::{BufRead, BufReader, Read, Write};
use std::net::{TcpListener, TcpStream};
use std::path::PathBuf;
use std::sync::{Arc, Condvar, Mutex};
use std::time::Duration;

#[derive(Default)]
pub struct UiProva {
    ev: Mutex<Vec<Value>>,
    cv: Condvar,
    pub aprire: Mutex<Vec<PathBuf>>,
    pub salvare: Mutex<Option<PathBuf>>,
    pub fatti: Mutex<Vec<String>>,
}
impl Ui for UiProva {
    fn invia(&self, canale: &str, v: Value) {
        self.ev.lock().unwrap().push(json!([canale, v]));
        self.cv.notify_all();
    }
    fn titolo(&self, t: &str) { self.fatti.lock().unwrap().push(format!("titolo {t}")) }
    fn tema(&self, _: &str) {}
    fn progresso(&self, _: Option<f64>) {}
    fn chiudi(&self) { self.fatti.lock().unwrap().push("chiusa".into()) }
    fn apri_file(&self, _: &str, _: Filtri, _: bool, _: Option<PathBuf>) -> Vec<PathBuf> { self.aprire.lock().unwrap().clone() }
    fn salva_file(&self, _: &str, _: Filtri, _: Option<PathBuf>, _: &str) -> Option<PathBuf> { self.salvare.lock().unwrap().clone() }
    fn apri_fuori(&self, c: &str) { self.fatti.lock().unwrap().push(format!("apre {c}")) }
}
pub fn servi(porta: u16, dir: PathBuf, file: Option<PathBuf>) {
    let ui = Arc::new(UiProva::default());
    let app = App::nuova(dir, ui.clone(), file);
    let l = TcpListener::bind(("127.0.0.1", porta)).expect("porta di prova");
    println!("pronto {}", l.local_addr().unwrap().port());
    for s in l.incoming().flatten() {
        let (app, ui) = (app.clone(), ui.clone());
        std::thread::spawn(move || while uno(&s, &app, &ui).is_some() {});
    }
}
fn uno(s: &TcpStream, app: &Arc<App>, ui: &Arc<UiProva>) -> Option<()> {
    let mut r = BufReader::new(s);
    let mut l = String::new();
    r.read_line(&mut l).ok().filter(|n| *n > 0)?;
    let mut p = l.split_whitespace();
    let (met, url) = (p.next()?.to_string(), p.next()?.to_string());
    let mut len = 0;
    loop {
        let mut h = String::new();
        r.read_line(&mut h).ok()?;
        if h.trim().is_empty() { break }
        if let Some(v) = h.to_lowercase().strip_prefix("content-length:") { len = v.trim().parse().ok()? }
    }
    let mut corpo = vec![0; len];
    r.read_exact(&mut corpo).ok()?;
    let (via, q) = url.split_once('?').unwrap_or((&url, ""));
    let (stato, tipo, csp, b): (u16, &str, Option<&str>, Vec<u8>) = match via {
        "/eventi" => {
            let da: usize = q.parse().unwrap_or(0);
            let g = ui.ev.lock().unwrap();
            let g = ui.cv.wait_timeout_while(g, Duration::from_secs(5), |e| e.len() <= da).unwrap().0;
            (200, "application/json", None, serde_json::to_vec(&g[da.min(g.len())..]).unwrap())
        }
        "/prova" => {
            let v: Value = serde_json::from_slice(&corpo).ok()?;
            for (k, x) in v.as_object()? {
                let f = |x: &Value| PathBuf::from(x.as_str().unwrap_or(""));
                match k.as_str() {
                    "apri" => *ui.aprire.lock().unwrap() = x.as_array()?.iter().map(f).collect(),
                    "salva" => *ui.salvare.lock().unwrap() = Some(f(x)),
                    "evento" => ui.invia(x[0].as_str()?, x[1].clone()),
                    "chiudi" => ui.fatti.lock().unwrap().push(format!("chiudibile {}", app.puo_chiudere())),
                    _ => {}
                }
            }
            (200, "application/json", None, serde_json::to_vec(&*ui.fatti.lock().unwrap()).unwrap())
        }
        _ => {
            let x = crate::risorse::servi(app, &met, via, &corpo);
            (x.stato, x.tipo, x.csp, x.corpo.into_owned())
        }
    };
    let mut w = s;
    write!(w, "HTTP/1.1 {stato} X\r\nContent-Type: {tipo}\r\nContent-Length: {}\r\nCache-Control: no-store\r\n{}\r\n", b.len(), csp.map(|c| format!("Content-Security-Policy: {c}\r\n")).unwrap_or_default()).ok()?;
    w.write_all(&b).ok()
}

/// iCube Ultra finta su ingresso e uscita standard, per provare il vero percorso USB con una porta virtuale.
pub fn finta(stato: PathBuf, velocita: f64) {
    use crate::simulatore::{Opzioni, Sim};
    let sim = Arc::new(Mutex::new(Sim::nuovo(&Opzioni { velocita, impostazioni: vec![(131, 150.0)], ..Default::default() })));
    let s = sim.clone();
    std::thread::spawn(move || {
        let mut b = [0u8; 4096];
        while let Ok(n) = std::io::stdin().read(&mut b) {
            if n == 0 { std::process::exit(0) }
            s.lock().unwrap().scrivi(&b[..n]);
        }
    });
    let (mut t, mut giri) = (std::time::Instant::now(), 0);
    loop {
        std::thread::sleep(Duration::from_millis(4));
        let ora = std::time::Instant::now();
        let mut s = sim.lock().unwrap();
        let o = s.avanza((ora - t).as_secs_f64());
        t = ora;
        if !o.is_empty() { let mut w = std::io::stdout().lock(); let _ = w.write_all(o.as_bytes()); let _ = w.flush(); }
        giri += 1;
        if giri % 12 == 0 {
            let j = json!({ "trace": s.traccia, "violations": s.violazioni, "writes": s.scritture, "m": s.m, "aria": s.aria, "autofocus": s.autofocus });
            let tmp = stato.with_extension("tmp");
            let _ = std::fs::write(&tmp, j.to_string()).and_then(|_| std::fs::rename(&tmp, &stato));
        }
    }
}
