//! Caratteri installati: nome leggibile dalla tabella interna, comprese le raccolte .ttc.
use serde_json::{json, Value};
use std::fs::File;
use std::io::{Read, Seek, SeekFrom};
use std::path::{Path, PathBuf};

pub fn cartelle() -> Vec<PathBuf> {
    if cfg!(windows) {
        let v = |k: &str| std::env::var_os(k).map(PathBuf::from);
        [v("WINDIR").or_else(|| v("SystemRoot")).map(|p| p.join("Fonts")), v("LOCALAPPDATA").map(|p| p.join("Microsoft").join("Windows").join("Fonts"))].into_iter().flatten().collect()
    } else {
        vec!["/usr/share/fonts/truetype".into()]
    }
}
fn u16b(b: &[u8], i: usize) -> Option<usize> {
    Some(u16::from_be_bytes(b.get(i..i + 2)?.try_into().ok()?) as usize)
}
fn u32b(b: &[u8], i: usize) -> Option<usize> {
    Some(u32::from_be_bytes(b.get(i..i + 4)?.try_into().ok()?) as usize)
}
fn pezzo(f: &mut File, pos: usize, len: usize) -> Option<Vec<u8>> {
    if len > 4 << 20 {
        return None;
    }
    f.seek(SeekFrom::Start(pos as u64)).ok()?;
    let mut b = vec![0; len];
    f.read_exact(&mut b).ok()?;
    Some(b)
}
/// Nome completo (voce 4) dalla tabella "name"; preferisce i nomi Windows in Unicode.
pub fn nome_tabella(b: &[u8]) -> Option<String> {
    let (n, base) = (u16b(b, 2)?, u16b(b, 4)?);
    let mut meglio: Option<(u8, String)> = None;
    for i in 0..n {
        let o = 6 + 12 * i;
        let (piatt, lingua, id, len, off) = (u16b(b, o)?, u16b(b, o + 4)?, u16b(b, o + 6)?, u16b(b, o + 8)?, u16b(b, o + 10)?);
        if id != 4 {
            continue;
        }
        let Some(t) = b.get(base + off..base + off + len) else { continue };
        let (voto, s) = if piatt == 3 || piatt == 0 {
            let u: Vec<u16> = t.chunks_exact(2).map(|c| u16::from_be_bytes([c[0], c[1]])).collect();
            (if lingua == 0x410 { 4 } else if lingua == 0x409 { 3 } else { 1 }, String::from_utf16_lossy(&u))
        } else {
            (2, t.iter().map(|c| *c as char).collect())
        };
        if !s.trim().is_empty() && meglio.as_ref().is_none_or(|m| voto > m.0) {
            meglio = Some((voto, s.trim().to_string()));
        }
    }
    meglio.map(|m| m.1)
}
fn nome_a(f: &mut File, o: usize) -> Option<String> {
    let t = u16b(&pezzo(f, o, 12)?, 4)?;
    let dir = pezzo(f, o + 12, 16 * t.min(200))?;
    let v = dir.chunks_exact(16).find(|v| &v[..4] == b"name")?;
    nome_tabella(&pezzo(f, u32b(v, 8)?, u32b(v, 12)?)?)
}
/// [(indice, nome)] di un file di caratteri, leggendo solo le parti che servono.
fn nomi(p: &Path) -> Option<Vec<(usize, String)>> {
    let mut f = File::open(p).ok()?;
    let h = pezzo(&mut f, 0, 12)?;
    if &h[..4] != b"ttcf" {
        return Some(vec![(0, nome_a(&mut f, 0)?)]);
    }
    let n = u32b(&h, 8)?.min(64);
    let off = pezzo(&mut f, 12, 4 * n)?;
    Some((0..n).filter_map(|i| Some((i, nome_a(&mut f, u32b(&off, 4 * i)?)?))).collect())
}
fn est(p: &Path) -> String {
    p.extension().unwrap_or_default().to_string_lossy().to_lowercase()
}
fn gira(d: &Path, livello: u8, out: &mut Vec<(String, PathBuf, usize)>) {
    let Ok(l) = std::fs::read_dir(d) else { return };
    for e in l.flatten() {
        let p = e.path();
        if p.is_dir() {
            if livello < 3 {
                gira(&p, livello + 1, out);
            }
        } else if ["ttf", "otf", "ttc"].contains(&est(&p).as_str()) {
            for (i, n) in nomi(&p).unwrap_or_default() {
                if !n.starts_with(['.', '@']) {
                    out.push((n, p.clone(), i));
                }
            }
        }
    }
}
pub fn elenco() -> Value {
    let mut v = vec![];
    for d in cartelle() {
        gira(&d, 0, &mut v);
    }
    v.sort_by_key(|a| a.0.to_lowercase());
    v.dedup_by(|a, b| a.0 == b.0);
    Value::Array(v.into_iter().map(|(n, p, i)| json!({ "name": n, "path": p, "idx": i })).collect())
}
/// Un carattere come file singolo; dalle raccolte .ttc ne ricostruisce uno solo.
pub fn leggi(p: &str, idx: usize) -> Result<Vec<u8>, String> {
    let no = || "Carattere non accessibile.".to_string();
    let vero = std::fs::canonicalize(p).map_err(|_| no())?;
    if !cartelle().iter().filter_map(|d| std::fs::canonicalize(d).ok()).any(|d| vero.starts_with(d)) || !["ttf", "otf", "ttc"].contains(&est(&vero).as_str()) {
        return Err(no());
    }
    let b = std::fs::read(&vero).map_err(|e| e.to_string())?;
    estrai(&b, idx).ok_or_else(|| "Il carattere è rovinato.".into())
}
pub fn estrai(b: &[u8], idx: usize) -> Option<Vec<u8>> {
    if b.get(..4)? != b"ttcf" {
        return Some(b.to_vec());
    }
    if idx >= u32b(b, 8)? {
        return None;
    }
    let o = u32b(b, 12 + 4 * idx)?;
    let n = u16b(b, o + 4)?;
    let mut out = b.get(o..o + 12 + 16 * n)?.to_vec();
    for i in 0..n {
        let v = o + 12 + 16 * i;
        let (off, len) = (u32b(b, v + 8)?, u32b(b, v + 12)?);
        let qui = out.len();
        out.extend_from_slice(b.get(off..off + len)?);
        while out.len() % 4 != 0 {
            out.push(0);
        }
        out[12 + 16 * i + 8..12 + 16 * i + 12].copy_from_slice(&(qui as u32).to_be_bytes());
    }
    Some(out)
}

#[cfg(test)]
mod prove {
    use super::*;
    /// Raccolta con due caratteri che condividono una tabella.
    #[test]
    fn raccolta() {
        let nome = |s: &str| {
            let u: Vec<u8> = s.encode_utf16().flat_map(|c| c.to_be_bytes()).collect();
            let mut t: Vec<u8> = [0u16, 1, 18, 3, 1, 0x409, 4, u.len() as u16, 0].iter().flat_map(|v| v.to_be_bytes()).collect();
            t.extend(u);
            t
        };
        let (a, c) = (nome("Prova Uno"), nome("Prova Due"));
        assert_eq!(nome_tabella(&a).as_deref(), Some("Prova Uno"));
        let mut b = b"ttcf\0\x01\0\0\0\0\0\x02".to_vec();
        let (o1, o2) = (20usize, 20 + 28);
        let t = o2 + 28;
        for o in [o1, o2] { b.extend((o as u32).to_be_bytes()) }
        for (off, len) in [(t, a.len()), (t + a.len(), c.len())] {
            b.extend([0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0]);
            b.extend(b"name\0\0\0\0");
            b.extend((off as u32).to_be_bytes());
            b.extend((len as u32).to_be_bytes());
        }
        b.extend(&a);
        b.extend(&c);
        let u = estrai(&b, 1).unwrap();
        assert_eq!(nome_tabella(&u[28..]).as_deref(), Some("Prova Due"));
        assert!(estrai(&b, 2).is_none() && estrai(&b[..30], 1).is_none());
        let f = std::env::temp_dir().join(format!("bulino-{}.ttc", std::process::id()));
        std::fs::write(&f, &b).unwrap();
        assert_eq!(nomi(&f).unwrap(), [(0, "Prova Uno".to_string()), (1, "Prova Due".to_string())]);
        std::fs::remove_file(f).unwrap();
        assert!(leggi("/etc/passwd", 0).is_err());
    }
}
