//! Foto HEIC dell'iPhone: le converte Windows, se è installata l'estensione gratuita "Estensioni immagini HEIF".
const AIUTO: &str = "Windows non sa aprire questa foto HEIC. Installa “Estensioni immagini HEIF” dal Microsoft Store, oppure aprila in Foto e salvala in JPEG.";

#[cfg(not(windows))]
pub fn heic_in_jpeg(_: &[u8]) -> Result<Vec<u8>, String> {
    Err(AIUTO.into())
}
#[cfg(windows)]
pub fn heic_in_jpeg(dati: &[u8]) -> Result<Vec<u8>, String> {
    use windows::core::{HSTRING, PCWSTR};
    use windows::Win32::Foundation::{GENERIC_READ, GENERIC_WRITE};
    use windows::Win32::Graphics::Imaging::*;
    use windows::Win32::System::Com::*;
    let base = std::env::temp_dir().join(format!("bulino-{}-{}", std::process::id(), crate::motore::adesso()));
    let (a, b) = (base.with_extension("heic"), base.with_extension("jpg"));
    let r = (|| -> Result<Vec<u8>, String> {
        std::fs::write(&a, dati).map_err(|e| e.to_string())?;
        let conv = || -> windows::core::Result<()> {
            unsafe {
                let _ = CoInitializeEx(None, COINIT_MULTITHREADED);
                let f: IWICImagingFactory = CoCreateInstance(&CLSID_WICImagingFactory, None, CLSCTX_INPROC_SERVER)?;
                let (na, nb) = (HSTRING::from(a.as_os_str()), HSTRING::from(b.as_os_str()));
                let dec = f.CreateDecoderFromFilename(PCWSTR(na.as_ptr()), None, GENERIC_READ, WICDecodeMetadataCacheOnDemand)?;
                let q = dec.GetFrame(0)?;
                let fmt = GUID_WICPixelFormat24bppBGR;
                let c = f.CreateFormatConverter()?;
                c.Initialize(&q, &fmt, WICBitmapDitherTypeNone, None, 0.0, WICBitmapPaletteTypeCustom)?;
                let s = f.CreateStream()?;
                s.InitializeFromFilename(PCWSTR(nb.as_ptr()), GENERIC_WRITE.0)?;
                let e = f.CreateEncoder(&GUID_ContainerFormatJpeg, std::ptr::null())?;
                e.Initialize(&s, WICBitmapEncoderNoCache)?;
                let mut fr = None;
                e.CreateNewFrame(&mut fr, std::ptr::null_mut())?;
                let fr = fr.ok_or_else(windows::core::Error::from_win32)?;
                fr.Initialize(None)?;
                let mut fmt = fmt;
                fr.SetPixelFormat(&mut fmt)?;
                fr.WriteSource(&c, std::ptr::null())?;
                fr.Commit()?;
                e.Commit()
            }
        };
        conv().map_err(|_| AIUTO.to_string())?;
        std::fs::read(&b).map_err(|_| AIUTO.into())
    })();
    let _ = std::fs::remove_file(&a);
    let _ = std::fs::remove_file(&b);
    r
}
