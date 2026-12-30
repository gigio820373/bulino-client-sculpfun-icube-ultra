#![cfg_attr(all(windows, not(feature = "prova")), windows_subsystem = "windows")]
//! Finestra di Bulino: ospita l'interfaccia incorporata e la collega al motore.
use bulino::api::{App, Filtri, Ui};
use serde_json::Value;
use std::path::PathBuf;
use std::sync::{atomic::Ordering::SeqCst, Arc, Mutex};
use tao::dpi::LogicalSize;
use tao::event::{Event, WindowEvent};
use tao::event_loop::{ControlFlow, EventLoop, EventLoopBuilder, EventLoopProxy};
use tao::window::{Theme, Window, WindowBuilder};
use wry::{http, WebViewBuilder};

const NOSTRE: [&str; 3] = ["app://bulino/", "https://app.bulino/", "http://app.bulino/"];

enum Mossa {
    Script(String),
    Titolo(String),
    Tema(String),
    Progresso(Option<f64>),
    Chiudi,
    /// L'interfaccia non ha risposto alla richiesta di chiusura.
    Insisti,
}
struct UiFinestra {
    p: Mutex<EventLoopProxy<Mossa>>,
    #[cfg(windows)]
    finestra: isize,
}
impl UiFinestra {
    fn manda(&self, m: Mossa) {
        let _ = self.p.lock().unwrap().send_event(m);
    }
    fn dialogo(&self, titolo: &str, (nome, est): Filtri, dir: Option<PathBuf>) -> rfd::FileDialog {
        let mut d = rfd::FileDialog::new().set_title(titolo).add_filter(nome, &est);
        if let Some(x) = dir {
            d = d.set_directory(x);
        }
        #[cfg(windows)]
        {
            d = d.set_parent(&Genitore(self.finestra));
        }
        d
    }
}
#[cfg(windows)]
struct Genitore(isize);
#[cfg(windows)]
impl wry::raw_window_handle::HasWindowHandle for Genitore {
    fn window_handle(&self) -> Result<wry::raw_window_handle::WindowHandle<'_>, wry::raw_window_handle::HandleError> {
        use wry::raw_window_handle::*;
        let h = std::num::NonZeroIsize::new(self.0).ok_or(HandleError::Unavailable)?;
        // La finestra principale vive quanto il programma.
        Ok(unsafe { WindowHandle::borrow_raw(RawWindowHandle::Win32(Win32WindowHandle::new(h))) })
    }
}
#[cfg(windows)]
impl wry::raw_window_handle::HasDisplayHandle for Genitore {
    fn display_handle(&self) -> Result<wry::raw_window_handle::DisplayHandle<'_>, wry::raw_window_handle::HandleError> {
        Ok(wry::raw_window_handle::DisplayHandle::windows())
    }
}
impl Ui for UiFinestra {
    fn invia(&self, canale: &str, v: Value) {
        // Dentro uno script questi due caratteri andrebbero a capo.
        let v = v.to_string().replace('\u{2028}', "\\u2028").replace('\u{2029}', "\\u2029");
        self.manda(Mossa::Script(format!("window.__evento&&window.__evento({},{v})", Value::from(canale))));
    }
    fn titolo(&self, t: &str) {
        self.manda(Mossa::Titolo(t.into()));
    }
    fn tema(&self, t: &str) {
        self.manda(Mossa::Tema(t.into()));
    }
    fn progresso(&self, p: Option<f64>) {
        self.manda(Mossa::Progresso(p));
    }
    fn chiudi(&self) {
        self.manda(Mossa::Chiudi);
    }
    fn apri_file(&self, titolo: &str, f: Filtri, molti: bool, dir: Option<PathBuf>) -> Vec<PathBuf> {
        let d = self.dialogo(titolo, f, dir);
        if molti { d.pick_files().unwrap_or_default() } else { d.pick_file().into_iter().collect() }
    }
    fn salva_file(&self, titolo: &str, f: Filtri, dir: Option<PathBuf>, nome: &str) -> Option<PathBuf> {
        self.dialogo(titolo, f, dir).set_file_name(nome).save_file()
    }
    /// Apre una cartella o una delle pagine previste con il programma predefinito.
    fn apri_fuori(&self, cosa: &str) {
        let _ = std::process::Command::new(if cfg!(windows) { "explorer.exe" } else { "xdg-open" }).arg(cosa).spawn();
    }
}
fn cartella_dati() -> PathBuf {
    if let Some(d) = std::env::var_os("BULINO_DATI") {
        return d.into();
    }
    let base = if cfg!(windows) { std::env::var_os("APPDATA").map(PathBuf::from) } else { std::env::var_os("HOME").map(|h| PathBuf::from(h).join(".config")) };
    base.unwrap_or_else(std::env::temp_dir).join("Bulino iCube Ultra")
}
fn avviso(titolo: &str, testo: &str, scelte: rfd::MessageButtons) -> rfd::MessageDialogResult {
    rfd::MessageDialog::new().set_level(rfd::MessageLevel::Warning).set_title(titolo).set_description(testo).set_buttons(scelte).show()
}
/// Controllo del programma senza finestra: Bulino.exe --prova risultato.txt
fn autoprova(file: Option<String>) -> i32 {
    let r = bulino::autoprova::esegui();
    let ok = r.iter().all(|x| x.1);
    let t: String = r.iter().map(|(n, ok, d)| format!("{} {n}{}\r\n", if *ok { "OK    " } else { "ERRORE" }, if d.is_empty() { String::new() } else { format!(": {d}") })).collect();
    println!("{t}");
    if let Some(f) = file {
        let _ = std::fs::write(f, t);
    }
    if ok { 0 } else { 1 }
}

fn main() {
    let arg: Vec<String> = std::env::args().skip(1).collect();
    if arg.first().map(String::as_str) == Some("--prova") {
        std::process::exit(autoprova(arg.get(1).cloned()));
    }
    let file = arg.iter().map(PathBuf::from).find(|p| p.extension().is_some_and(|e| e.eq_ignore_ascii_case("bulino")) && p.is_file());
    #[cfg(feature = "prova")]
    if arg.first().map(String::as_str) == Some("--servi") {
        return bulino::prova::servi(arg.get(1).and_then(|p| p.parse().ok()).unwrap_or(0), cartella_dati(), file);
    }
    #[cfg(feature = "prova")]
    if arg.first().map(String::as_str) == Some("--finta") {
        return bulino::prova::finta(arg[1].clone().into(), arg[2].parse().unwrap());
    }
    let dir = cartella_dati();
    let ev: EventLoop<Mossa> = EventLoopBuilder::with_user_event().build();
    let mut wb = WindowBuilder::new().with_title("Bulino").with_inner_size(LogicalSize::new(1360.0, 860.0)).with_min_inner_size(LogicalSize::new(1040.0, 680.0)).with_visible(false);
    if let Some(m) = ev.primary_monitor() {
        let s = m.size().to_logical::<f64>(m.scale_factor());
        wb = wb.with_maximized(s.width < 1400.0 || s.height < 920.0);
    }
    let w = Arc::new(wb.build(&ev).expect("finestra"));
    icona(&w);
    let ui = Arc::new(UiFinestra {
        p: Mutex::new(ev.create_proxy()),
        #[cfg(windows)]
        finestra: { use tao::platform::windows::WindowExtWindows; w.hwnd() },
    });
    let app = App::nuova(dir.clone(), ui.clone(), file);
    let mut ctx = wry::WebContext::new(Some(dir.join("Interfaccia")));
    let (a2, a3, u3) = (app.clone(), app.clone(), ui.clone());
    #[allow(unused_mut)]
    let mut b = WebViewBuilder::new_with_web_context(&mut ctx)
        .with_asynchronous_custom_protocol("app".into(), move |_, req, risp| {
            let app = a2.clone();
            std::thread::spawn(move || {
                let x = bulino::risorse::servi(&app, req.method().as_str(), req.uri().path(), req.body());
                let mut r = http::Response::builder().status(x.stato).header("Content-Type", x.tipo).header("Cache-Control", "no-store");
                if let Some(c) = x.csp {
                    r = r.header("Content-Security-Policy", c);
                }
                risp.respond(r.body(x.corpo).unwrap());
            });
        })
        .with_ipc_handler(move |req| {
            // Seconda strada per le richieste: "numero|corpo", accettata solo dalle pagine di Bulino.
            if !NOSTRE.iter().any(|p| req.uri().to_string().starts_with(p)) {
                return;
            }
            let (app, ui) = (a3.clone(), u3.clone());
            std::thread::spawn(move || {
                let Some((n, corpo)) = req.body().split_once('|') else { return };
                let Ok(n) = n.parse::<u64>() else { return };
                let r = String::from_utf8(app.rispondi(corpo.as_bytes())).unwrap_or_default().replace('\u{2028}', "\\u2028").replace('\u{2029}', "\\u2029");
                ui.manda(Mossa::Script(format!("window.__risposta({n},{r})")));
            });
        })
        .with_url("app://bulino/index.html")
        .with_navigation_handler(|u| NOSTRE.iter().any(|p| u.starts_with(p)))
        .with_new_window_req_handler(|_, _| wry::NewWindowResponse::Deny)
        .with_devtools(cfg!(feature = "prova"))
        .with_hotkeys_zoom(false);
    #[cfg(windows)]
    {
        use wry::WebViewBuilderExtWindows;
        b = b.with_https_scheme(true).with_browser_accelerator_keys(false).with_default_context_menus(false);
        b = b.with_additional_browser_args("--disable-features=msWebOOUI,msPdfOOUI --disable-background-networking --disable-domain-reliability --no-pings --autoplay-policy=no-user-gesture-required");
    }
    #[cfg(not(target_os = "linux"))]
    let vista = b.build(&*w);
    #[cfg(target_os = "linux")]
    let vista = {
        use tao::platform::unix::WindowExtUnix;
        use wry::WebViewBuilderExtUnix;
        b.build_gtk(w.default_vbox().unwrap())
    };
    let vista = match vista {
        Ok(v) => v,
        Err(e) => {
            avviso("Bulino non può mostrare la finestra", &format!("Manca un componente di Windows, “Microsoft Edge WebView2 Runtime”. In Windows 11 c’è già; in Windows 10 si scarica gratis dal sito di Microsoft (cerca “WebView2 Runtime”, versione Evergreen). Installalo e riapri Bulino.\n\nDettaglio: {e}"), rfd::MessageButtons::Ok);
            return;
        }
    };
    w.set_visible(true);
    w.set_focus();
    ev.run(move |e, _, c| {
        *c = ControlFlow::Wait;
        let mut esci = false;
        match e {
            Event::WindowEvent { event: WindowEvent::CloseRequested, .. } => {
                if app.puo_chiudere() {
                    esci = true;
                } else {
                    let (a, u) = (app.clone(), ui.clone());
                    std::thread::spawn(move || {
                        std::thread::sleep(std::time::Duration::from_millis(2500));
                        if !a.chiusura_vista.load(SeqCst) {
                            u.manda(Mossa::Insisti);
                        }
                    });
                }
            }
            Event::UserEvent(m) => match m {
                Mossa::Script(s) => {
                    let _ = vista.evaluate_script(&s);
                }
                Mossa::Titolo(t) => w.set_title(&t),
                Mossa::Tema(t) => w.set_theme(match t.as_str() {
                    "dark" => Some(Theme::Dark),
                    "light" => Some(Theme::Light),
                    _ => None,
                }),
                Mossa::Progresso(p) => {
                    use tao::window::{ProgressBarState, ProgressState};
                    w.set_progress_bar(ProgressBarState { progress: p.map(|x| (x * 100.0) as u64), state: Some(if p.is_some() { ProgressState::Normal } else { ProgressState::None }), desktop_filename: None });
                }
                Mossa::Chiudi => esci = true,
                Mossa::Insisti => {
                    let lavora = { let c = app.mot.lock(); c.lavora() && c.tipo == Some("reale") };
                    if lavora {
                        avviso("La macchina sta lavorando", "L’interfaccia di Bulino non risponde. Ferma la macchina con il suo arresto di emergenza, poi chiudi Bulino da Gestione attività.", rfd::MessageButtons::Ok);
                    } else if avviso("Chiudere Bulino?", "L’interfaccia non risponde. Se chiudi, le modifiche non salvate andranno perse.", rfd::MessageButtons::YesNo) == rfd::MessageDialogResult::Yes {
                        esci = true;
                    }
                }
            },
            _ => {}
        }
        if esci {
            w.set_visible(false);
            app.alla_fine();
            *c = ControlFlow::Exit;
        }
    });
}
#[cfg(windows)]
fn icona(w: &Window) {
    use tao::platform::windows::{IconExtWindows, WindowExtWindows};
    if let Ok(i) = tao::window::Icon::from_resource(1, None) {
        w.set_window_icon(Some(i.clone()));
        w.set_taskbar_icon(Some(i));
    }
}
#[cfg(not(windows))]
fn icona(_: &Window) {}
