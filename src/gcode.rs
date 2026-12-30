//! Rilettura indipendente del G-code, un attimo prima dell'invio: se trova qualcosa di imprevisto il lavoro non parte.

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Riquadro {
    pub x0: f64,
    pub y0: f64,
    pub x1: f64,
    pub y1: f64,
}
#[derive(Debug, Clone)]
pub struct Regole {
    pub limiti: Option<Riquadro>,
    pub s_max: f64,
    pub vel_max: f64,
    pub m3: bool,
    pub aria: bool,
}
impl Default for Regole {
    fn default() -> Self {
        Regole { limiti: None, s_max: 1000.0, vel_max: f64::INFINITY, m3: false, aria: false }
    }
}

/// Divide "G1X2.5" in [('G',1.0),('X',2.5)]; None se c'è del testo che non è una parola G-code.
pub fn parole(riga: &str) -> Option<Vec<(char, f64)>> {
    let t: Vec<char> = riga.chars().filter(|c| !c.is_whitespace()).collect();
    let (mut i, mut out) = (0, Vec::with_capacity(6));
    while i < t.len() {
        let c = t[i];
        if !c.is_ascii_uppercase() {
            return None;
        }
        let a = i + 1;
        i = a;
        while i < t.len() && (t[i].is_ascii_digit() || "+-.".contains(t[i])) {
            i += 1;
        }
        if i == a {
            return None;
        }
        let v: f64 = t[a..i].iter().collect::<String>().parse().ok()?;
        if !v.is_finite() {
            return None;
        }
        out.push((c, v));
    }
    Some(out)
}

pub fn verifica(righe: &[String], r: &Regole) -> Vec<String> {
    let mut errori: Vec<String> = Vec::new();
    let (mut x, mut y, mut s, mut f, mut g, mut m) = (0.0f64, 0.0f64, 0.0f64, 0.0f64, 0i32, 5i32);
    let (mut noto, mut fuori, mut aria) = (false, false, false);
    for (i, riga) in righe.iter().enumerate() {
        let mut err = |t: String| {
            if errori.len() < 20 {
                errori.push(format!("Riga {}: {t}", i + 1));
            }
        };
        if riga.len() > 78 {
            err("riga troppo lunga".into());
        }
        let Some(ps) = parole(riga) else {
            err("testo non riconosciuto".into());
            continue;
        };
        let (mut nx, mut ny, mut muove) = (x, y, false);
        let attesa = ps.iter().any(|&(c, v)| c == 'G' && v == 4.0);
        for (c, v) in ps {
            match c {
                'G' if v == 0.0 || v == 1.0 => g = v as i32,
                'G' if [4.0, 17.0, 21.0, 90.0, 94.0].contains(&v) => {}
                'G' => err(format!("comando G{v} non previsto")),
                'M' if v == 4.0 || v == 5.0 || (v == 3.0 && r.m3) => m = v as i32,
                'M' if (v == 8.0 || v == 9.0) && r.aria => aria = v == 8.0,
                'M' => err(format!("comando M{v} non previsto")),
                'X' => {
                    nx = v;
                    muove = true
                }
                'Y' => {
                    ny = v;
                    muove = true
                }
                'S' => s = v,
                'F' => f = v,
                'P' if attesa => {}
                _ => err(format!("parola {c} non prevista")),
            }
        }
        if s < 0.0 || s > r.s_max {
            err(format!("potenza S{s} fuori scala"));
        }
        if f > r.vel_max + 0.5 {
            err(format!("velocità F{f} oltre il massimo"));
        }
        if muove {
            if g == 0 && s > 0.0 {
                err("spostamento rapido con potenza diversa da zero".into());
            }
            if g == 1 && f <= 0.0 {
                err("movimento senza velocità".into());
            }
            if g == 1 && s > 0.0 {
                if m != 3 && m != 4 {
                    err("potenza richiesta con laser non abilitato".into());
                }
                if !noto {
                    err("laser acceso prima di raggiungere il punto iniziale".into());
                }
            }
            x = nx;
            y = ny;
            noto = true;
            if let Some(b) = r.limiti {
                if !fuori && (x < b.x0 - 0.002 || x > b.x1 + 0.002 || y < b.y0 - 0.002 || y > b.y1 + 0.002) {
                    fuori = true;
                    err(format!("posizione X{x} Y{y} fuori dall’area"));
                }
            }
        }
    }
    if m != 5 {
        errori.push("Il programma non termina con il laser spento.".into());
    }
    if aria {
        errori.push("Il programma non termina con l’aria spenta.".into());
    }
    errori
}

#[cfg(test)]
mod prove {
    use super::*;
    fn v(t: &str, r: Regole) -> Vec<String> {
        verifica(&t.lines().map(String::from).collect::<Vec<_>>(), &r)
    }
    const AREA: Riquadro = Riquadro { x0: 0.0, y0: 0.0, x1: 150.0, y1: 130.0 };
    #[test]
    fn accetta_e_rifiuta() {
        let l = Regole { limiti: Some(AREA), vel_max: 10000.0, ..Default::default() };
        let buono = "G21\nG90\nM5 S0\nG0X10Y10S0\nM4 S0\nG1X20S500F3000\nM5 S0\nG4 P0.01";
        assert!(v(buono, l.clone()).is_empty());
        for (cattivo, motivo) in [
            ("G0X10Y10S0\nM4 S0\nG1X20Y140S5F100\nM5", "fuori dall’area"),
            ("G0X10Y10S0\nM4\nG1X20S5000F100\nM5 S0", "fuori scala"),
            ("G0X10Y10S0\nM4\nG1X20S5F20000\nM5 S0", "oltre il massimo"),
            ("G0X10Y10S0\nG1X20S5F200\nM5 S0", "non abilitato"),
            ("G0X10Y10S0\nM4\nG1X20S5F200", "laser spento"),
            ("G0X10Y10S0\nM3\nG1X20S5F200\nM5 S0", "M3"),
            ("M8\nG0X10Y10S0\nM5 S0\nM9", "M8"),
            ("G0X10Y10S0\nM4\nG0X20S5\nM5 S0", "rapido"),
            ("M4\nG1X20S5F200\nM5 S0", "punto iniziale"),
            ("G0X10Z3\nM5", "parola Z"),
            ("$32=0\nM5", "non riconosciuto"),
            ("G0X1.2.3\nM5", "non riconosciuto"),
            ("G2X10Y10\nM5", "G2"),
        ] {
            let e = v(cattivo, l.clone());
            assert!(e.iter().any(|q| q.contains(motivo)), "{cattivo:?} -> {e:?}");
        }
        assert!(v("M8\nG0X1Y1S0\nM5 S0\nM9", Regole { aria: true, ..l.clone() }).is_empty());
        assert!(v("M8\nG0X1Y1S0\nM5 S0", Regole { aria: true, ..l }).iter().any(|q| q.contains("aria")));
    }
}
