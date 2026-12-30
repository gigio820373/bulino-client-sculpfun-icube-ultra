# Bulino for SCULPFUN iCube Ultra

**Design, prepare and engrave with your iCube Ultra from a single app: offline, no account, free and open source.**

[🇮🇹 Italiano](README.md) · [⬇️ Download for Windows](https://github.com/gigio820373/bulino-client-sculpfun-icube-ultra/raw/main/download/Bulino-installa.exe) · [🐞 Report an issue](https://github.com/gigio820373/bulino-client-sculpfun-icube-ultra/issues)

![Bulino editor with a finger-joint box](docs/img/editor.png)

> **Note:** the interface is currently in **Italian**. Help with translation is welcome.

Bulino is built for the **iCube Ultra with the 12 W blue diode and the 1.2 W infrared module**. It knows both modules, splits a job into two runs and tells you when to swap them.

> Independent community project. Not made or endorsed by SCULPFUN. Trademarks belong to their owners.

## Highlights

- **Both lasers in one project:** pick blue or infrared per layer, with offset correction between the two dots.
- **Camera:** see the workpiece under your design and auto-centre on it (iCAM, USB webcam or phone as webcam).
- **Ready-made generators:** finger-joint boxes, keychains, tags, puzzles, gears, living hinges, stencils, stamps and more.
- **Full simulator:** try everything without a machine; nothing is sent.
- **Everything local:** no registration, no subscription.

## Features

- **Drawing:** shapes, pen, node editing, boolean operations, offset, warp, text on path, 7,000+ symbols, QR codes and barcodes
- **Import:** JPG, PNG, WebP, GIF, BMP, TIFF, AVIF, HEIC, SVG, DXF, PDF, AI, G-code, LightBurn projects and material libraries
- **Export:** G-code, SVG, image
- **Images:** 9 tone modes (including Floyd–Steinberg, Jarvis, Stucki, Atkinson, grayscale), tracing, line art
- **Layers:** line, fill, offset fill, cut, image; kerf, tabs, lead-in, overscan, cross-hatch, dashed lines
- **Production:** CSV batch jobs, auto nesting, tiling of large jobs, print and cut, pre-flight check, resume, job log
- **Materials:** 47 entries with their sources, plus a speed/power calibration grid
- **Machine:** USB control, jog, homing, custom origin, framing, pause/resume/stop, live speed and power overrides, GRBL console, macros, settings backup
- **iCube Ultra:** two-run dual laser jobs, autofocus, Z steps, per-layer air assist, rotary, camera alignment

## Install

Windows 10 or 11, 64-bit. Get [Bulino-installa.exe](https://github.com/gigio820373/bulino-client-sculpfun-icube-ultra/raw/main/download/Bulino-installa.exe), or the portable [Bulino-Windows.zip](https://github.com/gigio820373/bulino-client-sculpfun-icube-ultra/raw/main/download/Bulino-Windows.zip). The app is not code-signed, so Windows SmartScreen may warn you: choose “More info”, then “Run anyway” only if you downloaded it from this page. It needs Microsoft Edge WebView2 Runtime (included in Windows 11).

## Project status

**2.0 beta.** Feedback from real iCube Ultra owners is very welcome: open an issue and attach the machine report (*Macchina › Controllo completo › Crea il rapporto*).

Autofocus (`[esp212]`) and rotary (`$45`) come from unofficial documentation; air assist uses standard `M8`/`M9`. Keep your hand on the emergency stop the first time. Connection is USB only. Default work area is 150 × 130 mm (dual version), adjustable in settings.

## Safety

Never leave the laser unattended and use fume extraction. Never process PVC, vinyl or unknown materials. **Infrared light is invisible** and blue-laser goggles do not protect against 1064 nm. The on-screen stop does **not** replace the physical emergency stop.

## Build from source

Install Rust from [rustup.rs](https://rustup.rs) and run `COMPILA.bat`. The prebuilt UI is in `ui/dist`; after editing `ui/src`, run `npm install` and `npm run build` in `ui`.

## License

[Apache 2.0](LICENSE). Third-party licenses are in [`build/Licenze`](build/Licenze).

---

Keywords: SCULPFUN iCube Ultra software, laser engraver, laser cutter, GRBL, 455 nm diode, 1064 nm infrared, LightBurn alternative, LaserGRBL alternative, Windows, Rust.
