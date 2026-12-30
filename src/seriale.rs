//! Porta USB seriale: elenco, scelta automatica, diagnosi e trasporto verso la macchina.
use crate::motore::{Apri, Motore, Trasporto};
use serde_json::{json, Value};
use serialport::{ClearBuffer, SerialPort, SerialPortType};
use std::io::{Read, Write};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;
use std::time::Duration;

fn chip(vid: u16) -> Option<&'static str> {
    Some(match vid {
        0x1a86 => "WCH CH34x",
        0x10c4 => "Silicon Labs CP210x",
        0x0403 => "FTDI",
        0x303a => "Espressif USB",
        0x0483 => "STMicroelectronics",
        _ => return None,
    })
}
pub struct Porta {
    pub nome: String,
    pub vid: Option<u16>,
    pub pid: Option<u16>,
    pub marca: Option<String>,
    pub bluetooth: bool,
}
impl Porta {
    fn usb(&self) -> bool {
        self.vid.is_some()
    }
    fn probabile(&self) -> bool {
        self.vid == Some(0x1a86)
    }
    fn json(&self) -> Value {
        json!({ "path": self.nome, "vendorId": self.vid.map(|v| format!("{v:04x}")), "productId": self.pid.map(|v| format!("{v:04x}")), "chip": self.vid.and_then(chip).or(if self.bluetooth { Some("Bluetooth") } else { None }), "manufacturer": self.marca, "usb": self.usb(), "bluetooth": self.bluetooth, "likely": self.probabile() })
    }
}
pub fn elenco() -> Result<Vec<Porta>, String> {
    let mut out: Vec<Porta> = serialport::available_ports()
        .map_err(|e| format!("Non riesco a leggere l’elenco delle porte: {e}"))?
        .into_iter()
        .filter_map(|p| match p.port_type {
            SerialPortType::UsbPort(u) => Some(Porta { nome: p.port_name, vid: Some(u.vid), pid: Some(u.pid), marca: u.manufacturer, bluetooth: false }),
            SerialPortType::BluetoothPort => Some(Porta { nome: p.port_name, vid: None, pid: None, marca: None, bluetooth: true }),
            _ if cfg!(windows) => Some(Porta { nome: p.port_name, vid: None, pid: None, marca: None, bluetooth: false }),
            _ => None,
        })
        .collect();
    if let Ok(p) = std::env::var("BULINO_PORTA_PROVA") {
        if cfg!(any(feature = "prova", test)) {
            out.push(Porta { nome: p, vid: Some(0x1a86), pid: Some(0x7523), marca: Some("porta di prova".into()), bluetooth: false });
        }
    }
    out.sort_by_key(|p| (!p.probabile(), !p.usb(), p.nome.len(), p.nome.clone()));
    Ok(out)
}
/// Una sola candidata certa: scelta automatica; altrimenti decide l'utente.
pub fn scegli(p: &[Porta]) -> Option<String> {
    let una = |v: Vec<&Porta>| if v.len() == 1 { Some(v[0].nome.clone()) } else { None };
    let a: Vec<_> = p.iter().filter(|q| q.probabile()).collect();
    if a.is_empty() { una(p.iter().filter(|q| q.usb()).collect()) } else { una(a) }
}
/// Dispositivo USB con il chip della macchina visto da Windows ma senza porta: manca il driver.
#[cfg(windows)]
fn chip_senza_porta() -> bool {
    use std::os::windows::process::CommandExt;
    let mut c = std::process::Command::new("pnputil");
    c.args(["/enum-devices", "/connected"]).creation_flags(0x0800_0000);
    c.output().map(|o| String::from_utf8_lossy(&o.stdout).to_uppercase().contains("VID_1A86")).unwrap_or(false)
}
#[cfg(not(windows))]
fn chip_senza_porta() -> bool {
    false
}
/// Stabilisce se serve un driver prima di suggerirlo.
pub fn diagnosi() -> Result<Value, String> {
    let p = elenco()?;
    let (codice, titolo, testo) = if p.iter().any(|q| q.probabile()) {
        ("ok", "Porta trovata", "Windows vede già la porta della macchina: non serve installare alcun driver.")
    } else if chip_senza_porta() {
        ("driver", "La macchina è collegata, ma manca la porta", "Windows vede il chip USB della macchina ma non crea la porta COM. Stacca e riattacca il cavo e aspetta un minuto: di solito Windows installa il driver da solo. Se non basta, serve il driver CH340 indicato da SCULPFUN.")
    } else if p.iter().any(|q| q.usb()) {
        ("altra", "Trovata un’altra porta USB", "C’è una porta USB, ma non è del tipo atteso (CH340). Se è la iCube Ultra, selezionala a mano e collega.")
    } else {
        ("niente", "La macchina non risulta collegata", "Windows non vede nessuna porta della macchina. Controlla che la iCube Ultra sia accesa, con la chiave USB di sicurezza inserita e l’arresto di emergenza rilasciato, e che il cavo sia un cavo dati. Se è tutto a posto, può mancare il driver CH340.")
    };
    Ok(json!({ "ports": p.iter().map(Porta::json).collect::<Vec<_>>(), "pick": scegli(&p), "platform": std::env::consts::OS, "code": codice, "title": titolo, "text": testo }))
}
pub fn elenco_json() -> Result<Value, String> {
    Ok(Value::Array(elenco()?.iter().map(Porta::json).collect()))
}
pub fn spiega(e: &serialport::Error) -> String {
    let t = e.to_string();
    let b = t.to_lowercase();
    if matches!(e.kind(), serialport::ErrorKind::Io(std::io::ErrorKind::PermissionDenied)) || ["access is denied", "accesso negato", "busy", "lock", "occupat"].iter().any(|q| b.contains(q)) {
        "La porta è occupata da un altro programma. Chiudi LightBurn, LaserGRBL, Sculpfun Space o altri programmi collegati alla macchina e riprova.".into()
    } else if matches!(e.kind(), serialport::ErrorKind::NoDevice | serialport::ErrorKind::Io(std::io::ErrorKind::NotFound)) {
        "La porta non c’è più: controlla il cavo e che la macchina sia accesa, poi aggiorna l’elenco.".into()
    } else {
        format!("Non riesco ad aprire la porta ({t}).")
    }
}

struct TrasportoUsb {
    p: Box<dyn SerialPort>,
    vivo: Arc<AtomicBool>,
}
impl Trasporto for TrasportoUsb {
    fn tipo(&self) -> &'static str {
        "reale"
    }
    fn scrivi(&mut self, d: &[u8]) -> Result<(), String> {
        self.p.write_all(d).map_err(|e| e.to_string())
    }
    fn chiudi(&mut self) {
        self.vivo.store(false, Ordering::SeqCst);
    }
}
pub fn apri(porta: String, baud: u32) -> Apri {
    Box::new(move |mot: Arc<Motore>, gen| {
        let mut p = serialport::new(&porta, baud).timeout(Duration::from_millis(1500)).open().map_err(|e| spiega(&e))?;
        // Alcune schede USB trasmettono solo con questi segnali attivi. Una porta virtuale può non averli: non è un errore.
        let _ = p.write_data_terminal_ready(true);
        let _ = p.write_request_to_send(true);
        let _ = p.clear(ClearBuffer::Input);
        let mut l = p.try_clone().map_err(|e| spiega(&e))?;
        let vivo = Arc::new(AtomicBool::new(true));
        let v = vivo.clone();
        std::thread::spawn(move || {
            let mut b = [0u8; 4096];
            // Su Windows una lettura in attesa bloccherebbe la scrittura: si legge solo quando c'è qualcosa.
            while v.load(Ordering::SeqCst) {
                let r = match l.bytes_to_read() {
                    Ok(0) => {
                        std::thread::sleep(Duration::from_millis(3));
                        continue;
                    }
                    Ok(n) => l.read(&mut b[..(n as usize).min(4096)]),
                    Err(e) => Err(e.into()),
                };
                match r {
                    Ok(n) if n > 0 => mot.dati(gen, &b[..n]),
                    Ok(_) => {}
                    Err(e) if matches!(e.kind(), std::io::ErrorKind::TimedOut | std::io::ErrorKind::Interrupted | std::io::ErrorKind::WouldBlock) => {}
                    Err(e) => {
                        if v.swap(false, Ordering::SeqCst) {
                            mot.caduta(gen, Some(e.to_string()));
                        }
                        return;
                    }
                }
            }
        });
        Ok(Box::new(TrasportoUsb { p, vivo }) as Box<dyn Trasporto>)
    })
}

#[cfg(test)]
mod prove {
    use super::*;
    fn p(n: &str, vid: Option<u16>) -> Porta {
        Porta { nome: n.into(), vid, pid: None, marca: None, bluetooth: false }
    }
    #[test]
    fn scelta_automatica() {
        assert_eq!(scegli(&[p("COM3", Some(0x1a86)), p("COM4", Some(0x0403)), p("COM1", None)]).as_deref(), Some("COM3"));
        assert_eq!(scegli(&[p("COM3", Some(0x1a86)), p("COM4", Some(0x1a86))]), None);
        assert_eq!(scegli(&[p("COM4", Some(0x0483)), p("COM1", None)]).as_deref(), Some("COM4"));
        assert_eq!(scegli(&[p("COM1", None)]), None);
    }
    #[test]
    fn errori_chiari() {
        let e = |k| spiega(&serialport::Error::new(k, "x"));
        assert!(e(serialport::ErrorKind::Io(std::io::ErrorKind::PermissionDenied)).contains("occupata"));
        assert!(e(serialport::ErrorKind::NoDevice).contains("cavo"));
    }
}
