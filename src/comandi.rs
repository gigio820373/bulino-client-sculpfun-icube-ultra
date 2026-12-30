//! Classifica i comandi scritti a mano e controlla le modifiche alle impostazioni permanenti.
use crate::gcode::parole;
use std::collections::BTreeMap;

#[derive(Debug, Clone, PartialEq)]
pub struct Comando {
    /// lettura | movimento | laser | impostazione | sensibile | vietato | tempo-reale
    pub tipo: &'static str,
    pub testo: String,
    pub motivo: &'static str,
    pub zero: bool,
}
/// Autofocus: scritto minuscolo, come nella documentazione disponibile.
pub const AUTOFOCUS: &str = "[esp212]";

pub fn classifica(testo: &str) -> Comando {
    let c = |tipo, testo: &str, motivo| Comando { tipo, testo: testo.into(), motivo, zero: false };
    let pulito = testo.trim();
    if pulito.contains(['\r', '\n']) || pulito.chars().count() > 78 {
        return c("vietato", "", "Scrivi un comando per volta, al massimo 78 caratteri.");
    }
    if pulito.chars().any(|x| !(' '..='~').contains(&x)) {
        return c("vietato", "", "Il comando contiene caratteri non ammessi.");
    }
    let t = pulito.to_ascii_uppercase().split_whitespace().collect::<Vec<_>>().join(" ");
    if t.is_empty() {
        return c("vietato", "", "Scrivi un comando.");
    }
    if t == "?" {
        return c("tempo-reale", "?", "");
    }
    if t.contains(['!', '~', '?']) {
        return c("vietato", "", "Per pausa, ripresa e stop usa i pulsanti.");
    }
    if t == "[ESP212]" {
        return c("sensibile", AUTOFOCUS, "Avvia l’autofocus: la testa scende fino a toccare il materiale. Mettila prima sopra una parte piana e solida.");
    }
    if t.starts_with('[') {
        return c("vietato", "", "I comandi tra parentesi configurano la scheda della macchina: Bulino invia solo quello dell’autofocus.");
    }
    if ["$", "$$", "$I", "$G", "$#", "$N"].contains(&t.as_str()) {
        return c("lettura", &t, "");
    }
    if let Some(r) = t.strip_prefix('$') {
        if let Some((k, v)) = r.split_once('=') {
            let k = k.trim();
            if !k.is_empty() && k.chars().all(|x| x.is_ascii_digit()) && v.trim().parse::<f64>().is_ok() {
                return c("impostazione", &t, "");
            }
            if k == "J" {
                return c("movimento", &t, "");
            }
            if k == "SAFE" {
                return c("vietato", "", "Regola la protezione dello sportello: Bulino non la modifica.");
            }
            if k.starts_with("RST") {
                return c("vietato", "", "Azzera le impostazioni di fabbrica: usa “Confronta o ripristina”, che si può controllare e annullare.");
            }
            if k.starts_with('N') && k[1..].chars().all(|x| x.is_ascii_digit()) {
                return c("vietato", "", "I comandi di avvio automatico partono da soli all’accensione: per sicurezza non si impostano da qui.");
            }
            return c("vietato", "", "Impostazione non standard: Bulino la mostra ma non la modifica, perché non ne conosce l’effetto.");
        }
        return match r {
            "H" => Comando { zero: true, ..c("movimento", &t, "") },
            "X" => c("sensibile", &t, "Sblocca la macchina senza conoscere la posizione."),
            "C" => c("sensibile", &t, "Attiva la modalità di prova: la macchina controlla i comandi senza eseguirli. Riscrivilo per uscire."),
            _ if r.starts_with("RST") => c("vietato", "", "Azzera le impostazioni di fabbrica."),
            _ => c("sensibile", &t, "Comando di sistema non standard: Bulino non ne conosce l’effetto."),
        };
    }
    let Some(ps) = parole(&t) else { return c("vietato", "", "Comando non riconosciuto.") };
    let ha = |l: char, v: f64| ps.iter().any(|&(c, x)| c == l && (x - v).abs() < 1e-9);
    if ha('G', 10.0) || ha('G', 28.1) || ha('G', 30.1) {
        return c("sensibile", &t, "Salva una nuova origine nella memoria permanente della macchina.");
    }
    if ps.iter().any(|&(c, x)| c == 'G' && x.floor() == 92.0) {
        return c("sensibile", &t, "Sposta l’origine finché non spegni la macchina.");
    }
    if ha('M', 3.0) {
        return c("laser", &t, "Può accendere il laser anche a testa ferma.");
    }
    if ha('M', 4.0) || ps.iter().any(|&(c, x)| c == 'S' && x > 0.0) {
        return c("laser", &t, "Può accendere il laser.");
    }
    if ps.iter().any(|&(c, _)| c == 'Z') {
        return c("sensibile", &t, "Muove la testa in altezza: l’asse Z non ha finecorsa e a fondo corsa sforza.");
    }
    if ps.iter().any(|&(c, _)| c == 'X' || c == 'Y') || ha('G', 28.0) || ha('G', 30.0) {
        return c("movimento", &t, "");
    }
    c("sensibile", &t, "Cambia lo stato della macchina.")
}

fn protetta(k: u32) -> Option<&'static str> {
    Some(match k {
        5 => "cambia il senso dei finecorsa e può renderli ciechi",
        20 => "spegne i limiti software",
        21 => "spegne i finecorsa di sicurezza",
        22 => "spegne il ritorno a zero",
        32 => "spegne la modalità laser, e il raggio potrebbe restare acceso a testa ferma",
        43 => "spegne l’allarme incendio",
        _ => return None,
    })
}
fn intervallo(k: u32) -> Option<(f64, f64)> {
    Some(match k {
        0 => (3.0, 255.0),
        1 | 10 => (0.0, 255.0),
        2 | 3 | 23 => (0.0, 7.0),
        4 | 6 | 20 | 21 | 32 | 41 | 43 | 44 | 45 => (0.0, 1.0),
        11 => (0.001, 1.0),
        12 => (0.0005, 0.1),
        13 => (0.0, 0.0),
        22 => (0.0, 3.0),
        24 => (10.0, 1000.0),
        25 => (50.0, 6000.0),
        26 => (5.0, 1000.0),
        27 => (0.5, 10.0),
        30 => (100.0, 10000.0),
        31 => (0.0, 1000.0),
        100..=102 => (1.0, 5000.0),
        110 | 111 => (100.0, 10000.0),
        112 => (10.0, 10000.0),
        120..=122 => (10.0, 5000.0),
        130 | 131 => (10.0, 150.0),
        132 => (0.0, 200.0),
        _ => return None,
    })
}

pub fn controlla_impostazione(k: u32, v: f64, ora: &BTreeMap<u32, f64>) -> Result<(), String> {
    let Some(&cur) = ora.get(&k) else { return Err(format!("La macchina non ha dichiarato l’impostazione ${k}.")) };
    if !v.is_finite() {
        return Err("Scrivi un numero.".into());
    }
    if let Some(p) = protetta(k) {
        if (k == 5 && v != cur) || (cur != 0.0 && v == 0.0) {
            return Err(format!("Bloccata: {p}."));
        }
    }
    let Some((lo, hi)) = intervallo(k) else {
        return Err("Impostazione non standard: Bulino la mostra ma non la modifica, perché non ne conosce l’effetto.".into());
    };
    let (lo, hi) = (lo.min(cur), hi.max(cur));
    if v < lo || v > hi {
        return Err(format!("Valori ammessi: da {lo} a {hi}."));
    }
    if (100..=102).contains(&k) && (v / cur - 1.0).abs() > 0.1 {
        return Err("I passi per millimetro si possono correggere al massimo del 10% alla volta.".into());
    }
    Ok(())
}

#[cfg(test)]
mod prove {
    use super::*;
    #[test]
    fn categorie() {
        let t = |c: &str, atteso: &str| assert_eq!(classifica(c).tipo, atteso, "{c:?}");
        for c in ["$$", "$i", "$#", "$G", "$N", "$"] { t(c, "lettura") }
        for c in ["G0 X10", "$J=G91X5F1000", "$H", "G1X5Y5F500", "G28"] { t(c, "movimento") }
        for c in ["M3 S10", "m4s500", "G1X5S100F500", "S5"] { t(c, "laser") }
        t("$32=0", "impostazione");
        for c in ["$X", "G92X0Y0", "G10L20P1X0", "M8", "$C", "$SLP", "[ESP212]", "G0Z5"] { t(c, "sensibile") }
        for c in ["$RST=*", "$N0=M3S1000", "ciao mondo", "G0X1\nM3S1000", "!", "\x18", "", "$safe=0", "$SAFE = 0", "[ESP400]", "[esp100]x", "$foo=1", "è"] { t(c, "vietato") }
        assert!(classifica("$h").zero);
        assert_eq!(classifica("[ESP212]").testo, "[esp212]");
    }
    #[test]
    fn protezioni() {
        let s: BTreeMap<u32, f64> = [(5, 0.0), (20, 0.0), (21, 1.0), (22, 1.0), (32, 1.0), (43, 1.0), (45, 0.0), (100, 80.0), (110, 10000.0), (120, 500.0), (131, 130.0), (454, 3.0)].into();
        for k in [21, 22, 32, 43] { assert!(controlla_impostazione(k, 0.0, &s).unwrap_err().contains("Bloccata")) }
        assert!(controlla_impostazione(5, 1.0, &s).is_err());
        assert!(controlla_impostazione(20, 1.0, &s).is_ok());
        assert!(controlla_impostazione(45, 1.0, &s).is_ok());
        for (k, v) in [(110, 50000.0), (131, 400.0), (100, 100.0), (100, f64::NAN), (77, 1.0), (454, 5.0), (45, 3.0)] { assert!(controlla_impostazione(k, v, &s).is_err(), "{k}") }
        assert!(controlla_impostazione(100, 80.4, &s).is_ok());
    }
}
