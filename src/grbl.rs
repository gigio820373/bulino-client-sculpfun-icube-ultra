//! Lettura dei messaggi GRBL 1.1 e spiegazioni in italiano.

#[derive(Debug, Clone, Default, PartialEq)]
pub struct Stato {
    pub stato: String,
    pub sub: Option<i32>,
    pub fase: &'static str,
    pub mpos: Option<Vec<f64>>,
    pub wpos: Option<Vec<f64>>,
    pub wco: Option<Vec<f64>>,
    pub ov: Option<Vec<f64>>,
    pub velocita: Option<f64>,
    pub s: Option<f64>,
    pub pin: String,
    /// Stato ricevuto prima della fine del lavoro: non basta a dichiararlo finito.
    pub vecchio: bool,
}

#[derive(Debug, Clone, PartialEq)]
pub enum Riga {
    Ok,
    Errore(u32),
    ErroreTesto(String),
    Allarme(u32),
    Stato(Stato),
    Impostazione(u32, f64),
    /// Impostazioni con nome dei firmware non standard, per esempio `$safe=1`.
    ImpostazioneNome(String, String),
    Avvio(String),
    Versione(String),
    Opzioni { planner: Option<u32>, rx: Option<u32> },
    Messaggio(String),
    Altro(String),
}

pub fn fase(stato: &str) -> &'static str {
    match stato {
        "Idle" => "pronta",
        "Run" => "lavorazione",
        "Hold" => "pausa",
        "Jog" => "movimento",
        "Alarm" => "allarme",
        "Door" => "coperchio",
        "Check" => "prova",
        "Home" => "homing",
        "Sleep" => "riposo",
        _ => "sconosciuto",
    }
}

fn numeri(s: &str) -> Vec<f64> {
    s.split(',').map(|x| x.trim().parse().unwrap_or(f64::NAN)).collect()
}

pub fn leggi_stato(riga: &str) -> Option<Stato> {
    let corpo = riga.strip_prefix('<')?.strip_suffix('>')?;
    let mut parti = corpo.split('|');
    let testa = parti.next()?;
    let (nome, sub) = match testa.split_once(':') {
        Some((a, b)) => (a, b.parse().ok()),
        None => (testa, None),
    };
    let mut r = Stato { stato: nome.to_string(), sub, fase: fase(nome), ..Default::default() };
    for p in parti {
        let Some((a, b)) = p.split_once(':') else { continue };
        let tre = |b: &str| Some(numeri(b)).filter(|v| v.len() >= 2 && v.iter().all(|x| x.is_finite()));
        match a {
            "MPos" => r.mpos = tre(b),
            "WPos" => r.wpos = tre(b),
            "WCO" => r.wco = tre(b),
            "Ov" => r.ov = tre(b),
            "FS" => {
                let v = numeri(b);
                r.velocita = v.first().copied().filter(|x| x.is_finite());
                r.s = v.get(1).copied().filter(|x| x.is_finite());
            }
            "F" => r.velocita = b.parse().ok(),
            "Pn" => r.pin = b.to_string(),
            _ => {}
        }
    }
    Some(r)
}

fn dopo<'a>(s: &'a str, pre: &str) -> Option<&'a str> {
    let testa = s.get(..pre.len())?;
    testa.eq_ignore_ascii_case(pre).then(|| &s[pre.len()..])
}
fn cifre(s: &str) -> Option<u32> {
    let t = s.trim_start();
    let n = t.find(|c: char| !c.is_ascii_digit()).unwrap_or(t.len());
    t[..n].parse().ok()
}

pub fn leggi_riga(grezza: &str) -> Option<Riga> {
    let l = grezza.trim();
    if l.is_empty() {
        return None;
    }
    if l == "ok" {
        return Some(Riga::Ok);
    }
    if let Some(r) = dopo(l, "error:") {
        return Some(cifre(r).map(Riga::Errore).unwrap_or_else(|| Riga::ErroreTesto(l.into())));
    }
    if dopo(l, "error").is_some() {
        return Some(Riga::ErroreTesto(l.into()));
    }
    if let Some(n) = dopo(l, "ALARM:").and_then(cifre) {
        return Some(Riga::Allarme(n));
    }
    if l.starts_with('<') {
        return Some(leggi_stato(l).map(Riga::Stato).unwrap_or_else(|| Riga::Altro(l.into())));
    }
    if let Some((k, v)) = l.strip_prefix('$').and_then(|r| r.split_once('=')) {
        let (k, v) = (k.trim(), v.trim());
        if let Ok(n) = k.parse::<u32>() {
            let fine = v.find(|c: char| !(c.is_ascii_digit() || c == '.' || c == '-')).unwrap_or(v.len());
            if let Ok(x) = v[..fine].parse::<f64>() {
                return Some(Riga::Impostazione(n, x));
            }
        } else if !k.is_empty() && k.len() < 32 && k.chars().next().unwrap().is_ascii_alphabetic() && k.chars().all(|c| c.is_ascii_alphanumeric() || "_/-".contains(c)) {
            return Some(Riga::ImpostazioneNome(k.to_string(), v.chars().take(80).collect()));
        }
    }
    if let Some(r) = dopo(l, "Grbl") {
        // "Grbl 1.1f [...]", "GrblHAL 1.1f", "Grbl_ESP32 v1.3"
        if let Some(sp) = r.find(char::is_whitespace) {
            let v = r[sp..].trim_start();
            let v = v.strip_prefix(['v', 'V']).unwrap_or(v);
            let mut n = v.find(|c: char| !(c.is_ascii_digit() || c == '.')).unwrap_or(v.len());
            if n > 0 {
                if v[n..].chars().next().is_some_and(|c| c.is_ascii_alphanumeric()) {
                    n += 1;
                }
                return Some(Riga::Avvio(v[..n].to_string()));
            }
        }
    }
    if let Some(r) = l.strip_prefix("[VER:") {
        return Some(Riga::Versione(r.split([':', ']']).next().unwrap_or("").to_string()));
    }
    if let Some(r) = l.strip_prefix("[OPT:") {
        let mut p = r.trim_end_matches(']').split(',').skip(1).map(cifre);
        return Some(Riga::Opzioni { planner: p.next().flatten(), rx: p.next().flatten() });
    }
    if l.starts_with('[') {
        return Some(Riga::Messaggio(l.into()));
    }
    Some(Riga::Altro(l.into()))
}

pub fn testo_errore(n: u32) -> String {
    match n {
        1 => "Comando incompleto.",
        2 => "Numero scritto male in un comando.",
        3 => "Comando $ non riconosciuto dalla macchina.",
        4 => "Valore negativo non ammesso.",
        5 => "Ritorno a zero (homing) non attivo nella macchina.",
        7 => "La memoria delle impostazioni della macchina non è leggibile: ha ripristinato i valori di fabbrica.",
        8 => "Comando possibile solo a macchina ferma e pronta.",
        9 => "Macchina bloccata da un allarme o da un movimento: sbloccala o torna a zero.",
        10 => "Limiti software attivi senza homing.",
        11 => "Riga troppo lunga.",
        13 => "Coperchio o sicurezza aperti.",
        14 => "Riga troppo lunga per la memoria della macchina.",
        15 => "Spostamento oltre l’area della macchina.",
        16 => "Spostamento manuale non valido.",
        17 => "La modalità laser richiede un’uscita regolabile.",
        20 => "Comando non supportato dalla macchina.",
        21 | 24 => "Comandi in conflitto nella stessa riga.",
        22 => "Velocità non impostata.",
        23 => "Valore intero richiesto.",
        33 => "Destinazione del movimento non valida.",
        34 => "Raggio dell’arco non valido.",
        _ => return format!("La macchina ha segnalato l’errore {n}, non previsto dallo standard GRBL."),
    }
    .to_string()
}

pub fn testo_allarme(n: u32) -> (String, String) {
    let (a, b) = match n {
        1 => ("Finecorsa toccato", "La testa ha raggiunto un limite fisico e la posizione potrebbe non essere più esatta. Controlla che nulla blocchi la testa, poi torna a zero."),
        2 => ("Destinazione fuori dall’area", "Il movimento richiesto supera l’area della macchina. Controlla origine e posizione del disegno."),
        3 => ("Arresto durante il movimento", "La macchina è stata fermata mentre si muoveva: la posizione non è più affidabile. Torna a zero prima di continuare."),
        4 => ("Sonda non pronta", "Il sensore dell’autofocus non era nello stato previsto."),
        5 => ("Sonda non trovata", "Il sensore dell’autofocus non ha toccato il materiale."),
        6 => ("Ritorno a zero interrotto", "Il ritorno a zero è stato interrotto. Ripetilo."),
        7 => ("Coperchio aperto durante il ritorno a zero", "Chiudi il coperchio e ripeti il ritorno a zero."),
        8 => ("Ritorno a zero non riuscito", "La testa non si è staccata dal finecorsa. Controlla che scorra liberamente."),
        9 => ("Ritorno a zero non riuscito", "Il finecorsa non è stato trovato. Controlla che la testa scorra liberamente e che il rotativo sia disattivato."),
        _ => return (format!("Allarme {n}"), "La macchina ha segnalato un allarme non previsto dallo standard GRBL. Consulta il manuale SCULPFUN.".into()),
    };
    (a.into(), b.into())
}

#[cfg(test)]
mod prove {
    use super::*;
    #[test]
    fn messaggi() {
        assert_eq!(leggi_riga("ok"), Some(Riga::Ok));
        assert_eq!(leggi_riga("error:9"), Some(Riga::Errore(9)));
        assert_eq!(leggi_riga("ALARM:1"), Some(Riga::Allarme(1)));
        assert_eq!(leggi_riga("$32=1"), Some(Riga::Impostazione(32, 1.0)));
        assert_eq!(leggi_riga("$110=10000.000 (x max rate)"), Some(Riga::Impostazione(110, 10000.0)));
        assert_eq!(leggi_riga("$safe=1"), Some(Riga::ImpostazioneNome("safe".into(), "1".into())));
        assert_eq!(leggi_riga("Grbl 1.1h ['$' for help]"), Some(Riga::Avvio("1.1h".into())));
        assert_eq!(leggi_riga("[OPT:V,15,128]"), Some(Riga::Opzioni { planner: Some(15), rx: Some(128) }));
        assert!(matches!(leggi_riga("xyz"), Some(Riga::Altro(_))));
        assert!(leggi_riga("  ").is_none());
        assert!(matches!(leggi_riga("è→$"), Some(Riga::Altro(_))));
        let s = leggi_stato("<Hold:0|MPos:1.000,2.000,0.000|FS:500,300|WCO:0.500,0.000,0.000|Bf:15,128|Pn:XD>").unwrap();
        assert_eq!((s.fase, s.pin.as_str(), s.sub), ("pausa", "XD", Some(0)));
        assert_eq!(s.mpos, Some(vec![1.0, 2.0, 0.0]));
        assert_eq!(leggi_stato("<Boh|MPos:0,0,0>").unwrap().fase, "sconosciuto");
        assert!(leggi_stato("<Idle|MPos:a,b>").unwrap().mpos.is_none());
    }
}
