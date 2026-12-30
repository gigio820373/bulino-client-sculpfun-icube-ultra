# Bulino per SCULPFUN iCube Ultra

**Disegna, prepara e incidi con la tua iCube Ultra da un solo programma: in italiano, senza internet, senza account, gratis e open source.**

[🇬🇧 English](README.en.md) · [⬇️ Scarica per Windows](https://github.com/gigio820373/bulino-client-sculpfun-icube-ultra/raw/main/download/Bulino-installa.exe) · [🐞 Segnala un problema](https://github.com/gigio820373/bulino-client-sculpfun-icube-ultra/issues)

[![Compilazione](https://github.com/gigio820373/bulino-client-sculpfun-icube-ultra/actions/workflows/compila.yml/badge.svg)](https://github.com/gigio820373/bulino-client-sculpfun-icube-ultra/actions/workflows/compila.yml) ![Licenza](https://img.shields.io/badge/licenza-Apache%202.0-blue) ![Windows](https://img.shields.io/badge/Windows-10%20%7C%2011-0078D6) ![Rust](https://img.shields.io/badge/Rust-%2B%20JavaScript-orange) ![Stato](https://img.shields.io/badge/stato-beta-yellow)

![Editor di Bulino con una scatola a incastro](docs/img/editor.png)

Bulino è pensato per la **iCube Ultra con diodo blu da 12 W e infrarosso da 1,2 W**: conosce i due moduli, divide il lavoro in due passate e ti dice quando scambiarli. È semplice se hai appena iniziato e ha le impostazioni avanzate per chi vuole controllare tutto.

> Programma indipendente della community. Non è prodotto né approvato da SCULPFUN. I marchi appartengono ai rispettivi proprietari.

## Perché provarlo

- **Due laser in un progetto:** ogni livello sceglie blu o infrarosso, con correzione dello scarto tra i due punti.
- **Fotocamera:** vedi il pezzo sotto il disegno e lo centri sull'oggetto in automatico.
- **Oggetti pronti:** scatole a incastro, targhette, puzzle, ingranaggi e molto altro, da personalizzare.
- **Simulazione completa:** provi tutto senza macchina; nessun comando esce dal PC.
- **Tutto in locale:** nessuna registrazione, nessun abbonamento, i tuoi file restano tuoi.

## Installazione

1. Scarica [**Bulino-installa.exe**](https://github.com/gigio820373/bulino-client-sculpfun-icube-ultra/raw/main/download/Bulino-installa.exe), oppure [Bulino-Windows.zip](https://github.com/gigio820373/bulino-client-sculpfun-icube-ultra/raw/main/download/Bulino-Windows.zip) senza installazione.
2. Serve Windows 10 o 11 a 64 bit. Non servono permessi di amministratore.
3. Il programma non ha una firma digitale a pagamento, quindi Windows può mostrare “PC protetto da Windows”. Se l'hai scaricato da questa pagina, scegli “Ulteriori informazioni” e “Esegui comunque”.
4. Se compare “Manca un componente di Windows”, installa Microsoft Edge WebView2 Runtime (in Windows 11 c'è già).

I tuoi dati stanno in `%APPDATA%\Bulino iCube Ultra`.

## Primi passi

1. Prova con **Macchina › Avvia simulazione**.
2. Accendi la iCube Ultra con la chiave di sicurezza inserita e lo sportello chiuso. Chiudi LightBurn, LaserGRBL e Sculpfun Space.
3. **Macchina › Cerca la macchina › Collega**. Il collegamento fa solo letture: il laser non si accende e nessuna impostazione cambia.
4. **Controllo completo › Crea il rapporto** per vedere cosa dichiara il tuo firmware.
5. Ritorno a zero, piccoli movimenti, perimetro a laser spento.
6. Incidi una prova piccola su un ritaglio.

## Tutte le funzioni

### Disegno
- Rettangoli, cerchi, linee, poligoni, stelle, penna a mano e modifica dei nodi
- Testo con 8 caratteri pieni e 9 a linea singola, più i caratteri del PC
- Oltre 7.000 simboli con ricerca in italiano
- Codici QR e codici a barre
- Unisci, sottrai, interseca, contorno attorno, semplifica, converti in tracciato
- Deforma, testo e oggetti lungo un tracciato, ripetizioni in cerchio o a griglia
- Misure esatte, aggancio, allineamento, gruppi, annulla e ripeti

### File
- Immagini: JPG, PNG, WebP, GIF, BMP, TIFF, AVIF, HEIC (con l'estensione HEIF di Windows)
- Vettoriali: SVG, DXF, PDF e AI compatibili PDF
- G-code, progetti LightBurn (`.lbrn`, `.lbrn2`) e librerie materiali LightBurn (`.clb`)
- Esportazione in G-code, SVG e immagine
- Copie di sicurezza automatiche dei progetti

### Immagini e foto
- Luminosità, contrasto, gamma, nitidezza, ritaglio, negativo
- 9 rese dei toni: soglia, Floyd–Steinberg, Jarvis, Stucki, Atkinson, ordinata, retino, scala di grigi, rilievo a strati
- Ricalco da immagine a tracciato e foto artistica a linee
- Preimpostazioni per legno, ardesia e altri materiali

![Anteprima del percorso su legno](docs/img/anteprima.png)

### Livelli e lavorazioni
- Contorno, riempimento, riempimento a contorni, taglio, immagine
- Più operazioni sugli stessi oggetti, passate multiple, interlinea o linee per millimetro
- Compensazione del taglio (kerf), ponticelli, ingresso dallo scarto, chiusura del taglio
- Corsa extra (overscan), doppia direzione, linee incrociate, tratteggio
- Forme interne per prime, eliminazione delle linee doppie
- Anteprima animata del percorso e stima del tempo

### Idee pronte
Scatola a incastro, portachiavi e targhette, targhette numerate, dima per lavori in serie, puzzle, cerniera viva, stencil, timbro, ingranaggi, pannello traforato, righello, quadrante e orologio, spirografo, fiocco di neve, cornice, labirinto, scatolina di cartoncino, calibro, prove di taglio, di interlinea e di fuoco. Puoi aggiungere le tue con le **estensioni** in JavaScript.

![Le idee pronte](docs/img/idee.png)

### Produzione
- Lavori in serie da un elenco CSV (nomi, numeri, codici)
- Disposizione automatica e incastro delle sagome
- Lavori più grandi dell'area, divisi in riquadri
- Stampa e taglia con riferimenti
- Controllo automatico del lavoro prima di partire
- Ripresa di un lavoro interrotto, solo quando la scegli tu
- Registro dei lavori e promemoria di manutenzione

### Materiali
Libreria con 47 voci per blu e infrarosso, ognuna con la sua fonte, più la **griglia di calibrazione** velocità/potenza. Sono punti di partenza: prova sempre su uno scarto.

![La libreria dei materiali](docs/img/materiali.png)

### Macchina
- Collegamento USB e simulazione
- Movimenti a passi, ritorno a zero, origine personale, posizioni salvate
- Perimetro del lavoro e mira con il raggio
- Partenza dalla posizione del disegno, dalla testa o dall'origine fissata
- Pausa, ripresa, stop e correzione di velocità e potenza durante il lavoro
- Comandi GRBL liberi con conferme, macro, lettura e modifica delle impostazioni con copia di sicurezza
- Taratura delle misure e allineamento andata e ritorno
- Rapporto completo della macchina

![La schermata Macchina](docs/img/macchina.png)

### Specifiche per la iCube Ultra
| Funzione | Dove |
|---|---|
| Due laser, lavoro in due passate | Editor, “Laser di questo livello” |
| Allineamento tra blu e infrarosso | Macchina › Allinea i due laser |
| Autofocus e altezza Z a passi brevi | Macchina, Testa e accessori |
| Aria solo nei livelli che la chiedono | Editor, “Aria accesa in questo livello” |
| Rotativo con taratura dei rulli | Macchina › Rotativo |
| Fotocamera (iCAM, webcam USB o telefono come webcam) | Fotocamera |
| Centraggio automatico sull'oggetto | Centra |

![Cambio del modulo tra le due passate](docs/img/due-laser.png)

## Stato del progetto

Versione **2.0 beta**. Se hai una iCube Ultra, il tuo riscontro è prezioso: [apri una segnalazione](https://github.com/gigio820373/bulino-client-sculpfun-icube-ultra/issues) e allega il rapporto della macchina.

- Autofocus (`[esp212]`) e rotativo (`$45`) vengono da documentazione non ufficiale; l'aria usa i comandi standard `M8`/`M9`. La prima volta provali con la mano sull'arresto di emergenza.
- L'area parte da 150 × 130 mm (versione doppia). La scheda prodotto indica anche 150 × 135: si cambia in Impostazioni.
- Il collegamento è solo via USB: il protocollo Bluetooth non è documentato.
- L'interfaccia è in italiano. Chi vuole aiutare a tradurla è il benvenuto.

## Sicurezza

- **Resta sempre davanti alla macchina** e tieni accesa l'aspirazione.
- **Mai PVC, vinile o materiali sconosciuti.** Lo sportello non rende sicuro ogni materiale.
- **L'infrarosso non si vede.** Gli occhiali per il blu (455 nm) non proteggono dai 1064 nm.
- Lo stop nel programma **non sostituisce** l'arresto di emergenza fisico.
- Bulino chiede conferma prima di ogni avvio, non riparte da solo dopo un errore e non disattiva le protezioni della macchina.

## Compilare dai sorgenti

Installa Rust da [rustup.rs](https://rustup.rs) e apri `COMPILA.bat`. L'interfaccia pronta è in `ui/dist`; se modifichi `ui/src`, esegui prima `npm install` e `npm run build` dentro `ui`.

- `src/`: programma Rust (finestra, USB, controllo macchina, sicurezza, simulatore, file)
- `ui/src/`: interfaccia e calcolo dei disegni in JavaScript
- `tests/`, `ui/test/`: prove automatiche (`cargo test`, e in `ui` `npm test`)

## Licenza

[Apache 2.0](LICENSE). I componenti di terze parti hanno le loro licenze in [`build/Licenze`](build/Licenze).

---

Parole chiave: SCULPFUN iCube Ultra, software incisore laser, taglio laser, GRBL, diodo 455 nm, infrarosso 1064 nm, alternativa a LightBurn e LaserGRBL, Windows.
