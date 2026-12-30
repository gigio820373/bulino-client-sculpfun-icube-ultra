@echo off
rem Compila Bulino per Windows dai sorgenti. Serve Rust (rustup.rs) con gli strumenti C++ di Visual Studio.
rem L'interfaccia gia' pronta e' in ui\dist: Node.js serve solo se modifichi i file in ui\src.
cd /d "%~dp0"
where cargo >nul 2>nul || (echo Manca Rust. Installalo da https://rustup.rs e riprova. & pause & exit /b 1)
cargo build --release || (echo La compilazione non e' riuscita: copia qui sopra il primo errore. & pause & exit /b 1)
echo.
echo Fatto: target\release\Bulino.exe
pause
