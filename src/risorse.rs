//! Interfaccia incorporata nel programma: un solo .exe, nessun file da scaricare.
use crate::api::App;
use include_dir::{include_dir, Dir};
use std::borrow::Cow;

static UI: Dir = include_dir!("$CARGO_MANIFEST_DIR/ui/dist/ui");
/// Le estensioni non possono scaricare né inviare nulla.
const ISOLATA: &str = "default-src 'none'; script-src 'self'";

pub struct Risposta {
    pub stato: u16,
    pub tipo: &'static str,
    pub csp: Option<&'static str>,
    pub corpo: Cow<'static, [u8]>,
}
fn tipo(n: &str) -> &'static str {
    match n.rsplit('.').next().unwrap_or("") {
        "html" => "text/html; charset=utf-8",
        "js" | "mjs" => "text/javascript; charset=utf-8",
        "css" => "text/css; charset=utf-8",
        "json" => "application/json",
        "svg" => "image/svg+xml",
        "ttf" | "otf" => "font/ttf",
        "wasm" => "application/wasm",
        _ => "application/octet-stream",
    }
}
pub fn decodifica(p: &str) -> String {
    let b = p.as_bytes();
    let (mut o, mut i) = (Vec::with_capacity(b.len()), 0);
    while i < b.len() {
        let esa = (b[i] == b'%').then(|| p.get(i + 1..i + 3).and_then(|h| u8::from_str_radix(h, 16).ok())).flatten();
        match esa {
            Some(v) => {
                o.push(v);
                i += 3;
            }
            None => {
                o.push(b[i]);
                i += 1;
            }
        }
    }
    String::from_utf8_lossy(&o).into_owned()
}
pub fn servi(app: &std::sync::Arc<App>, metodo: &str, percorso: &str, corpo: &[u8]) -> Risposta {
    let p = decodifica(percorso.trim_start_matches('/'));
    let no = || Risposta { stato: 404, tipo: "text/plain", csp: None, corpo: Cow::Borrowed(b"") };
    if p == "api" {
        return if metodo == "POST" { Risposta { stato: 200, tipo: "application/json", csp: None, corpo: app.rispondi(corpo).into() } } else { no() };
    }
    if let Some(n) = p.strip_prefix("est/") {
        return app.estensione(n).map_or_else(no, |c| Risposta { stato: 200, tipo: "text/javascript; charset=utf-8", csp: Some(ISOLATA), corpo: c.into() });
    }
    let n = if p.is_empty() { "index.html" } else { &p };
    UI.get_file(n).map_or_else(no, |f| Risposta { stato: 200, tipo: tipo(n), csp: (n == "est-runner.js").then_some(ISOLATA), corpo: Cow::Borrowed(f.contents()) })
}
