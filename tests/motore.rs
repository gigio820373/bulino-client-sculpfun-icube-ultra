//! Prove del motore contro la macchina simulata, imprevisti compresi.
use bulino::{gcode::Riquadro, motore::*, simulatore::{self, Opzioni, Sim}};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};

type S = Arc<Mutex<Sim>>;
const AREA: Riquadro = Riquadro { x0: 0.0, y0: 0.0, x1: 150.0, y1: 130.0 };
fn veloci() -> Tempi {
    Tempi { giro: 20, avvio: 150, risposta: 250, silenzio: 400, silenzio_lungo: 3000, comando: 900, stop: 400, guardia: 30 }
}
fn su(o: Opzioni) -> (Arc<Motore>, S) {
    let m = Motore::nuovo(veloci(), Arc::new(|_| {}));
    let t = o.tipo;
    m.collega(t, None, simulatore::apri(o)).unwrap();
    let s = m.simulatore().unwrap();
    (m, s)
}
fn base(v: f64) -> Opzioni {
    Opzioni { velocita: v, allarme_iniziale: false, avvio_ms: 5, ..Default::default() }
}
#[track_caller]
fn attendi(ms: u64, f: impl Fn() -> bool) {
    let t = Instant::now();
    while !f() {
        assert!(t.elapsed() < Duration::from_millis(ms), "attesa scaduta");
        std::thread::sleep(Duration::from_millis(3));
    }
}
fn quadro(lato: f64, s: u32, f: u32) -> Vec<String> {
    let (a, b) = (20.0, 20.0 + lato);
    ["G21".into(), "G90".into(), "M5 S0".into(), format!("G0X{a}Y{a}S0"), "M4 S0".into(), format!("G1X{b}S{s}F{f}"), format!("Y{b}"), format!("X{a}"), format!("Y{a}"), "M5 S0".into(), "G4 P0.01".into()].to_vec()
}
fn cerchio(f: u32) -> Vec<String> {
    let mut v: Vec<String> = ["G21", "G90", "M5 S0", "G0X110Y65S0", "M4 S0"].map(String::from).to_vec();
    for i in 1..=360 {
        let a = (i as f64).to_radians();
        v.push(format!("G1X{:.3}Y{:.3}{}", 65.0 + 45.0 * a.cos(), 65.0 + 45.0 * a.sin(), if i == 1 { format!("S300F{f}") } else { String::new() }));
    }
    v.extend(["M5 S0".into(), "G4 P0.01".into()]);
    v
}
fn av() -> Avvio {
    Avvio { atteso: "simulata".into(), limiti: Some(AREA), vel_max: 10000.0, ..Default::default() }
}
fn stato(m: &Motore) -> &'static str {
    m.lock().lavoro.as_ref().map_or("nessuno", |j| j.stato)
}
fn fase(m: &Motore) -> &'static str {
    m.lock().fase()
}
fn motivo(m: &Motore) -> String {
    m.lock().lavoro.as_ref().unwrap().motivo.clone().unwrap_or_default()
}
fn avviato(v: f64, righe: Vec<String>) -> (Arc<Motore>, S) {
    let (m, s) = su(base(v));
    m.avvia(righe, av()).unwrap();
    attendi(3000, || fase(&m) == "lavorazione");
    (m, s)
}
fn errore<T: std::fmt::Debug>(r: Esito<T>, parte: &str) {
    let e = r.unwrap_err();
    assert!(e.testo.contains(parte), "{} non contiene {parte}", e.testo);
}

#[test]
fn collegamento_solo_letture() {
    let (m, s) = su(base(40.0));
    assert_eq!(fase(&m), "pronta");
    let f = &m.foto()["features"];
    assert_eq!((f["laserMode"].as_bool(), f["sMax"].as_f64(), f["homing"].as_bool(), f["door"].as_bool()), (Some(true), Some(1000.0), Some(true), Some(true)));
    let s = s.lock().unwrap();
    assert!(s.scritture.is_empty() && s.traccia.is_empty() && s.violazioni.is_empty() && s.m == 5);
    let inviati: Vec<String> = m.lock().registro.iter().filter(|(d, _)| *d == '>').map(|(_, t)| t.clone()).collect();
    assert_eq!(inviati, ["$I", "$$"]);
}
#[test]
fn porta_muta_da_errore_chiaro() {
    struct Muto(Arc<Mutex<bool>>);
    impl Trasporto for Muto {
        fn tipo(&self) -> &'static str { "reale" }
        fn scrivi(&mut self, _: &[u8]) -> Result<(), String> { Ok(()) }
        fn chiudi(&mut self) { *self.0.lock().unwrap() = true; }
    }
    let m = Motore::nuovo(veloci(), Arc::new(|_| {}));
    let c = Arc::new(Mutex::new(false));
    let c2 = c.clone();
    errore(m.collega("reale", None, Box::new(move |_, _| Ok(Box::new(Muto(c2))))), "non risponde");
    assert!(*c.lock().unwrap());
    assert_eq!(m.lock().link, "scollegata");
}
#[test]
fn lavoro_completo_uguale_al_percorso() {
    let (m, s) = su(base(40.0));
    let g = quadro(20.0, 400, 6000);
    let n = g.len();
    m.avvia(g, av()).unwrap();
    attendi(8000, || stato(&m) != "in corso");
    assert_eq!(stato(&m), "finito", "{}", motivo(&m));
    assert_eq!(m.lock().lavoro.as_ref().unwrap().accettate, n);
    let s = s.lock().unwrap();
    let on: Vec<_> = s.traccia.iter().filter(|t| t.4 > 0.0).collect();
    assert_eq!(on.len(), 4);
    assert!(on.iter().all(|t| t.4 == 400.0 && t.5 == 6000.0));
    let lung: f64 = on.iter().map(|t| (t.2 - t.0).hypot(t.3 - t.1)).sum();
    assert!((lung - 80.0).abs() < 0.01 && s.violazioni.is_empty());
}
#[test]
fn inviato_non_significa_completato() {
    let (m, _) = su(base(3.0));
    m.avvia(quadro(60.0, 400, 3000), av()).unwrap();
    attendi(3000, || m.lock().lavoro.as_ref().unwrap().inviate == 11);
    assert!(m.lock().lavoro.as_ref().unwrap().accettate < 11);
    assert_eq!(stato(&m), "in corso");
    attendi(9000, || stato(&m) == "finito");
}
#[test]
fn memoria_mai_superata() {
    for info in [true, false] {
        let (m, s) = su(Opzioni { info, ..base(100.0) });
        m.avvia(cerchio(9000), av()).unwrap();
        attendi(20000, || stato(&m) == "finito");
        let s = s.lock().unwrap();
        assert!(s.violazioni.is_empty(), "{:?}", s.violazioni);
        assert!(if info { s.max_rx > 60 && s.max_rx <= 128 } else { s.max_rx < 40 }, "{}", s.max_rx);
    }
}
#[test]
fn pausa_e_ripresa() {
    let (m, _) = avviato(1.0, quadro(40.0, 400, 1500));
    m.pausa();
    attendi(2000, || stato(&m) == "in pausa");
    let p = m.lock().posizione();
    std::thread::sleep(Duration::from_millis(100));
    assert_eq!(m.lock().posizione(), p);
    m.riprendi().unwrap();
    attendi(2000, || stato(&m) == "in corso");
    assert!(m.stop().unwrap());
}
#[test]
fn sportello_aperto_pausa_senza_ripresa_automatica() {
    let (m, s) = avviato(1.0, quadro(40.0, 400, 1500));
    s.lock().unwrap().sportello(true);
    attendi(2000, || stato(&m) == "in pausa");
    assert_eq!(m.foto()["features"]["lid"], "aperto");
    errore(m.riprendi(), "sportello");
    s.lock().unwrap().sportello(false);
    std::thread::sleep(Duration::from_millis(150));
    assert_eq!(stato(&m), "in pausa");
    m.riprendi().unwrap();
    attendi(2000, || stato(&m) == "in corso");
    m.stop().unwrap();
}
#[test]
fn stop_confermato() {
    let (m, s) = avviato(1.0, quadro(40.0, 400, 1500));
    assert!(m.stop().unwrap());
    assert_eq!((stato(&m), fase(&m)), ("interrotto", "allarme"));
    assert!(!m.lock().azzerata && s.lock().unwrap().coda.is_empty() && s.lock().unwrap().m == 5);
}
#[test]
fn stop_senza_risposta_stato_sconosciuto() {
    let (m, s) = avviato(1.0, quadro(40.0, 400, 1500));
    s.lock().unwrap().muta = true;
    std::thread::sleep(Duration::from_millis(30));
    assert!(!m.stop().unwrap());
    assert_eq!(stato(&m), "sconosciuto");
    assert!(motivo(&m).contains("arresto di emergenza"));
    assert_eq!(fase(&m), "sconosciuto");
}
#[test]
fn cavo_staccato_e_nessun_riavvio() {
    let (m, _) = avviato(1.0, quadro(40.0, 400, 1500));
    m.simula_cavo_staccato();
    assert_eq!(m.lock().link, "persa");
    assert_eq!((fase(&m), stato(&m)), ("sconosciuto", "sconosciuto"));
    m.collega("simulata", None, simulatore::apri(base(40.0))).unwrap();
    std::thread::sleep(Duration::from_millis(200));
    assert_eq!(stato(&m), "nessuno");
    assert!(m.simulatore().unwrap().lock().unwrap().traccia.is_empty());
}
#[test]
fn macchina_muta_durante_il_lavoro() {
    let (m, s) = avviato(1.0, cerchio(1500));
    s.lock().unwrap().muta = true;
    attendi(3000, || stato(&m) == "sconosciuto");
    let n = m.lock().lavoro.as_ref().unwrap().inviate;
    std::thread::sleep(Duration::from_millis(150));
    assert_eq!(m.lock().lavoro.as_ref().unwrap().inviate, n);
    assert_eq!(s.lock().unwrap().m, 5, "lo stop è comunque partito");
}
#[test]
fn allarme_errore_e_riavvio() {
    let (m, s) = avviato(1.0, quadro(40.0, 400, 1500));
    s.lock().unwrap().finecorsa();
    attendi(2000, || !m.lock().lavora());
    assert_eq!(stato(&m), "errore");
    assert!(motivo(&m).contains("Finecorsa"));
    let (m, s) = avviato(1.0, cerchio(1500));
    attendi(3000, || m.lock().lavoro.as_ref().unwrap().accettate > 8);
    s.lock().unwrap().di("error:20");
    attendi(2000, || !m.lock().lavora());
    assert!(motivo(&m).contains("rifiutato la riga"));
    attendi(2000, || m.lock().lavoro.as_ref().unwrap().stop_confermato == Some(true));
    assert_eq!(s.lock().unwrap().m, 5);
    let (m, s) = avviato(1.0, quadro(40.0, 400, 1500));
    s.lock().unwrap().di("Grbl 1.1f ['$' for help]");
    attendi(2000, || !m.lock().lavora());
    assert!(motivo(&m).contains("riavviata"));
}
#[test]
fn simulazione_e_realta_non_si_confondono() {
    let (m, _) = su(Opzioni { tipo: "reale", ..base(40.0) });
    errore(m.avvia(quadro(20.0, 400, 3000), av()), "simulazione");
    assert_eq!(stato(&m), "nessuno");
    let m = Motore::nuovo(veloci(), Arc::new(|_| {}));
    errore(m.collega("reale", None, simulatore::apri(base(1.0))), "non corrisponde");
    errore(m.collega("boh", None, simulatore::apri(base(1.0))), "non indicato");
}
#[test]
fn avvio_rifiutato() {
    let q = || quadro(20.0, 400, 3000);
    let (m, _) = su(Opzioni { impostazioni: vec![(32, 0.0)], ..base(40.0) });
    errore(m.avvia(q(), av()), "$32=0");
    let (m, _) = su(Opzioni { impostazioni: vec![(30, 255.0)], ..base(40.0) });
    errore(m.avvia(q(), av()), "scala di potenza");
    let (m, _) = su(base(40.0));
    m.lock().info.impostazioni.remove(&32);
    errore(m.avvia(q(), av()), "verificare la modalità laser");
    errore(m.avvia(quadro(140.0, 400, 3000), Avvio { accetta_ignota: true, ..av() }), "fuori dall’area");
    errore(m.avvia(vec!["$32=0".into()], Avvio { accetta_ignota: true, ..av() }), "Controllo del percorso");
    errore(m.avvia(vec![], Avvio { accetta_ignota: true, ..av() }), "vuoto");
    let (m, _) = su(Opzioni { allarme_iniziale: true, ..base(40.0) });
    assert_eq!(fase(&m), "allarme");
    errore(m.avvia(q(), av()), "allarme");
    m.a_zero().unwrap();
    assert!(m.lock().azzerata);
    assert_eq!(fase(&m), "pronta");
}
#[test]
fn potenza_costante_solo_se_verificata() {
    let mut g = quadro(20.0, 400, 6000);
    g[4] = "M3 S0".into();
    let (m, s) = su(base(40.0));
    errore(m.avvia(g.clone(), av()), "M3");
    m.avvia(g.clone(), Avvio { m3: true, ..av() }).unwrap();
    attendi(8000, || stato(&m) == "finito");
    assert_eq!(s.lock().unwrap().m, 5);
    m.lock().info.impostazioni.remove(&32);
    errore(m.avvia(g, Avvio { m3: true, accetta_ignota: true, ..av() }), "potenza costante");
}
#[test]
fn movimenti_a_laser_spento() {
    let (m, s) = su(base(40.0));
    errore(m.sposta(50.0, 0.0, 3000.0, Some(AREA)), "ritorno a zero");
    m.sposta(5.0, 0.0, 3000.0, Some(AREA)).unwrap();
    m.a_zero().unwrap();
    m.sposta(10.0, 0.0, 6000.0, Some(AREA)).unwrap();
    attendi(2000, || fase(&m) == "pronta");
    errore(m.sposta(-50.0, 0.0, 3000.0, Some(AREA)), "uscirebbe");
    errore(m.sposta(f64::NAN, 0.0, 3000.0, None), "non valido");
    m.perimetro(Riquadro { x0: 20.0, y0: 20.0, x1: 60.0, y1: 50.0 }, 6000.0).unwrap();
    m.prova_movimenti(AREA, 8000.0, 1).unwrap();
    m.sposta_z(2.0, 300.0).unwrap();
    errore(m.sposta_z(20.0, 300.0), "5 mm");
    attendi(2000, || fase(&m) == "pronta");
    let s = s.lock().unwrap();
    assert!(s.traccia.len() > 10 && s.traccia.iter().all(|t| t.4 == 0.0) && s.m == 5);
}
#[test]
fn autofocus_a_laser_spento() {
    let (m, s) = su(base(10.0));
    m.autofocus().unwrap();
    assert_eq!(fase(&m), "pronta");
    {
        let s = s.lock().unwrap();
        assert_eq!((s.autofocus, s.m, s.pos[2]), (1, 5, 6.0));
        assert!(s.traccia.iter().all(|t| t.4 == 0.0));
    }
    assert_eq!(m.comando("[ESP212]", false).unwrap_err().codice, Some("CONFERMA"));
    m.comando("[ESP212]", true).unwrap();
    assert_eq!(s.lock().unwrap().autofocus, 2);
}
#[test]
fn rotativo_coerente_con_il_lavoro() {
    let (m, s) = su(base(40.0));
    let q = || quadro(20.0, 400, 6000);
    errore(m.avvia(q(), Avvio { rotativo: true, ..av() }), "non è attivo");
    assert_eq!(m.imposta(45, 1.0).unwrap(), (0.0, 1.0));
    assert_eq!(s.lock().unwrap().scritture, ["$45=1"]);
    errore(m.a_zero(), "rotativo");
    errore(m.autofocus(), "rotativo");
    errore(m.avvia(q(), av()), "lavoro è piano");
    m.avvia(q(), Avvio { rotativo: true, limiti: None, ..av() }).unwrap();
    attendi(8000, || stato(&m) == "finito");
    m.imposta(45, 0.0).unwrap();
    m.a_zero().unwrap();
}
#[test]
fn aria_nel_lavoro_e_a_mano() {
    let (m, s) = su(base(40.0));
    m.aria(true).unwrap();
    assert!(s.lock().unwrap().aria);
    m.aria(false).unwrap();
    let mut g = quadro(20.0, 400, 6000);
    g.insert(3, "M8".into());
    errore(m.avvia(g.clone(), av()), "M8");
    g.insert(g.len() - 1, "M9".into());
    m.avvia(g, Avvio { aria: true, ..av() }).unwrap();
    attendi(8000, || stato(&m) == "finito");
    assert!(!s.lock().unwrap().aria);
}
#[test]
fn impostazione_riletta_e_verificata() {
    let (m, s) = su(base(40.0));
    assert_eq!(m.imposta(120, 600.0).unwrap(), (500.0, 600.0));
    assert_eq!(s.lock().unwrap().scritture, ["$120=600"]);
    errore(m.imposta(32, 0.0), "Bloccata");
    errore(m.imposta(454, 5.0), "non standard");
    assert_eq!(s.lock().unwrap().set[&32], 1.0);
    s.lock().unwrap().rifiuta = true;
    errore(m.imposta(121, 700.0), "non ha accettato");
}
#[test]
fn comandi_a_mano() {
    let (m, s) = su(base(40.0));
    assert_eq!(m.comando("M3 S20", false).unwrap_err().codice, Some("CONFERMA"));
    assert_eq!(s.lock().unwrap().m, 5);
    errore(m.comando("$32=0", true), "tabella");
    errore(m.comando("$safe=0", true), "sportello");
    m.comando("M3 S20", true).unwrap();
    assert_eq!(s.lock().unwrap().m, 3);
    attendi(3000, || s.lock().unwrap().m == 5);
    assert!(m.comando("$G", false).unwrap().join("").contains("[GC:"));
    errore(m.chiedi("$32=0"), "solo leggere");
    errore(m.chiedi("M3 S1000"), "solo leggere");
    m.chiedi("$g").unwrap();
    assert!(s.lock().unwrap().scritture.is_empty());
    let (m, _) = su(Opzioni { impostazioni: vec![(32, 0.0)], ..base(40.0) });
    errore(m.comando("M4 S20", true), "modalità laser");
}
#[test]
fn mira_accesa_solo_in_movimento() {
    let (m, s) = su(base(40.0));
    m.a_zero().unwrap();
    let r = [[10.0, 10.0], [30.0, 10.0], [30.0, 20.0], [10.0, 20.0], [10.0, 10.0]];
    m.traccia(&r, 1.5, 3000.0, 2).unwrap();
    {
        let s = s.lock().unwrap();
        let on: Vec<_> = s.traccia.iter().filter(|t| t.4 > 0.0).collect();
        assert_eq!(on.len(), 8);
        assert!(on.iter().all(|t| t.4 == 15.0) && s.m == 5 && s.m3 == 0);
    }
    assert_eq!(fase(&m), "pronta");
    errore(m.traccia(&r, 0.0, 100.0, 1), "non validi");
    let m2 = m.clone();
    let h = std::thread::spawn(move || m2.traccia(&[[10.0, 10.0], [140.0, 10.0], [10.0, 10.0]], 1.0, 600.0, 50));
    attendi(2000, || m.lock().occupata == Some("traccia"));
    m.ferma_movimento();
    h.join().unwrap().unwrap();
    assert_eq!(s.lock().unwrap().m, 5);
}
#[test]
fn correzioni_e_scoperta() {
    let (m, s) = su(Opzioni { impostazioni: vec![(400, 7.0)], ..base(1.0) });
    let r = m.scopri().join("\n");
    assert!(r.contains("$400=7") && r.contains("[GC:") && r.contains("$safe=1"));
    assert!(m.foto()["ov"].is_array());
    assert!(s.lock().unwrap().scritture.is_empty() && s.lock().unwrap().traccia.is_empty());
    errore(m.correggi("velocita", 10), "durante un lavoro");
    m.avvia(quadro(40.0, 400, 1500), Avvio { meta: serde_json::json!({}), ..av() }).unwrap();
    m.correggi("velocita", 10).unwrap();
    attendi(2000, || m.foto()["ov"][0] == 110.0);
    assert_eq!(m.foto()["job"]["meta"]["ov"], true);
    errore(m.scollega(), "lavoro in corso");
    m.stop().unwrap();
    m.scollega().unwrap();
    assert_eq!(m.lock().link, "scollegata");
}
