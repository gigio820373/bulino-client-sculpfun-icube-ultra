//! Dati locali: impostazioni, materiali, progetti recenti, salvataggi automatici e copie di sicurezza.
use serde_json::{json, Value};
use std::fs;
use std::io::{self, Write};
use std::path::{Path, PathBuf};
use std::sync::Mutex;

pub fn scrivi_sicuro(file: &Path, dati: &[u8]) -> io::Result<()> {
    if let Some(d) = file.parent() {
        fs::create_dir_all(d)?;
    }
    let mut tmp = file.as_os_str().to_owned();
    tmp.push(format!(".tmp-{}", std::process::id()));
    let tmp = PathBuf::from(tmp);
    let r = (|| {
        let mut f = fs::File::create(&tmp)?;
        f.write_all(dati)?;
        f.sync_all()?;
        drop(f);
        fs::rename(&tmp, file)
    })();
    if r.is_err() {
        let _ = fs::remove_file(&tmp);
    }
    r
}
/// Data e ora (UTC) adatte ai nomi dei file: 2026-12-30 14-05-09-123
pub fn data_nome(ms: u64) -> String {
    let (s, giorni) = (ms / 1000 % 86400, (ms / 86_400_000) as i64);
    let z = giorni + 719468;
    let era = z.div_euclid(146097);
    let doe = z.rem_euclid(146097);
    let yoe = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153;
    let (g, m) = (doy - (153 * mp + 2) / 5 + 1, if mp < 10 { mp + 3 } else { mp - 9 });
    let a = yoe + era * 400 + (m <= 2) as i64;
    format!("{a:04}-{m:02}-{g:02} {:02}-{:02}-{:02}-{:03}", s / 3600, s / 60 % 60, s % 60, ms % 1000)
}
/// Toglie da un nome ciò che Windows non accetta.
pub fn nome_file(n: &str) -> String {
    let s: String = n.chars().map(|c| if c.is_control() || "<>:\"/\\|?*".contains(c) { '-' } else { c }).take(120).collect();
    let s = s.trim().trim_end_matches(['.', ' ']).to_string();
    let base = s.split('.').next().unwrap_or("").to_ascii_uppercase();
    let riservato = ["CON", "PRN", "AUX", "NUL"].contains(&base.as_str()) || (base.len() == 4 && (base.starts_with("COM") || base.starts_with("LPT")) && base.ends_with(|c: char| c.is_ascii_digit()));
    if s.is_empty() { "Senza titolo".into() } else if riservato { format!("_{s}") } else { s }
}

pub struct Dati {
    pub dir: PathBuf,
    blocco: Mutex<()>,
}
impl Dati {
    pub fn nuovo(dir: PathBuf) -> Dati {
        Dati { dir, blocco: Mutex::new(()) }
    }
    pub fn p(&self, n: &str) -> PathBuf {
        self.dir.join(n)
    }
    fn leggi(&self, n: &str) -> Option<Value> {
        let f = self.p(n);
        let t = fs::read(&f).ok()?;
        match serde_json::from_slice(&t) {
            Ok(v) => Some(v),
            Err(_) => {
                let _ = fs::rename(&f, self.p(&format!("{n}.danneggiato-{}", crate::motore::adesso())));
                None
            }
        }
    }
    pub fn json(&self, n: &str) -> Option<Value> {
        let _b = self.blocco.lock().unwrap_or_else(|e| e.into_inner());
        self.leggi(n)
    }
    pub fn metti(&self, n: &str, v: &Value) -> io::Result<()> {
        let _b = self.blocco.lock().unwrap_or_else(|e| e.into_inner());
        scrivi_sicuro(&self.p(n), serde_json::to_string_pretty(v)?.as_bytes())
    }
    /// Legge, modifica e riscrive senza che un'altra operazione si infili in mezzo.
    pub fn cambia(&self, n: &str, def: Value, f: impl FnOnce(&mut Value)) -> io::Result<Value> {
        let _b = self.blocco.lock().unwrap_or_else(|e| e.into_inner());
        let mut v = self.leggi(n).unwrap_or(def);
        f(&mut v);
        scrivi_sicuro(&self.p(n), serde_json::to_string_pretty(&v)?.as_bytes())?;
        Ok(v)
    }
    /// Salva un progetto conservando le ultime versioni precedenti.
    pub fn salva_progetto(&self, file: &Path, testo: &str, tieni: usize) -> io::Result<()> {
        if let Ok(vecchio) = fs::read(file) {
            let base = nome_file(&file.file_stem().unwrap_or_default().to_string_lossy());
            let dir = self.p("Copie di sicurezza").join(&base);
            let copia = || -> io::Result<()> {
                fs::create_dir_all(&dir)?;
                fs::write(dir.join(format!("{base} {}.bulino", data_nome(crate::motore::adesso()))), vecchio)?;
                let mut tutte: Vec<PathBuf> = fs::read_dir(&dir)?.filter_map(|e| Some(e.ok()?.path())).collect();
                tutte.sort();
                for f in tutte.iter().take(tutte.len().saturating_sub(tieni)) {
                    fs::remove_file(f)?;
                }
                Ok(())
            };
            let _ = copia(); // se la copia non riesce il salvataggio vero deve comunque andare a buon fine
        }
        scrivi_sicuro(file, testo.as_bytes())
    }
    pub fn aggiungi_recente(&self, file: &str, nome: &str, mini: Value) -> io::Result<()> {
        self.cambia("recenti.json", json!([]), |v| {
            let mut l = vec![json!({ "path": file, "name": nome, "at": crate::motore::adesso(), "thumb": mini })];
            l.extend(v.as_array().cloned().unwrap_or_default().into_iter().filter(|x| x["path"] != file));
            l.truncate(12);
            *v = Value::Array(l);
        })
        .map(|_| ())
    }
    pub fn recenti(&self) -> Value {
        let l = self.json("recenti.json").and_then(|v| v.as_array().cloned()).unwrap_or_default();
        Value::Array(l.into_iter().filter(|x| x["path"].as_str().is_some_and(|p| Path::new(p).is_file())).collect())
    }
}

#[cfg(test)]
mod prove {
    use super::*;
    #[test]
    fn date_e_nomi() {
        assert_eq!(data_nome(0), "1970-01-01 00-00-00-000");
        assert_eq!(data_nome(1_709_210_096_789), "2024-02-29 12-34-56-789");
        assert_eq!(nome_file("a/b:c?"), "a-b-c-");
        assert_eq!(nome_file("con.txt"), "_con.txt");
        assert_eq!(nome_file("COM5"), "_COM5");
        assert_eq!(nome_file("  . "), "Senza titolo");
        assert_eq!(nome_file("Targa n° 1."), "Targa n° 1");
    }
    #[test]
    fn salvataggi() {
        let d = std::env::temp_dir().join(format!("bulino-prova-{}", std::process::id()));
        let s = Dati::nuovo(d.clone());
        assert!(s.json("x.json").is_none());
        s.metti("x.json", &json!({"a": 1})).unwrap();
        assert_eq!(s.json("x.json").unwrap()["a"], 1);
        fs::write(s.p("x.json"), "{rotto").unwrap();
        assert!(s.json("x.json").is_none());
        assert!(fs::read_dir(&d).unwrap().any(|e| e.unwrap().file_name().to_string_lossy().contains("danneggiato")));
        let f = d.join("p.bulino");
        for i in 0..6 {
            s.salva_progetto(&f, &format!("v{i}"), 3).unwrap();
            std::thread::sleep(std::time::Duration::from_millis(3));
        }
        assert_eq!(fs::read_to_string(&f).unwrap(), "v5");
        assert_eq!(fs::read_dir(d.join("Copie di sicurezza/p")).unwrap().count(), 3);
        for i in 0..15 {
            s.aggiungi_recente(&f.to_string_lossy(), &format!("n{i}"), Value::Null).unwrap();
        }
        s.aggiungi_recente("/non/esiste", "z", Value::Null).unwrap();
        assert_eq!(s.recenti().as_array().unwrap().len(), 1);
        let _ = fs::remove_dir_all(&d);
    }
}
