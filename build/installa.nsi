Unicode true
!include "MUI2.nsh"
!include "FileFunc.nsh"
Name "Bulino"
OutFile "Bulino-installa.exe"
InstallDir "$LOCALAPPDATA\Programs\Bulino"
RequestExecutionLevel user
SetCompressor /SOLID lzma
VIProductVersion "2.0.0.0"
VIAddVersionKey /LANG=1040 "ProductName" "Bulino"
VIAddVersionKey /LANG=1040 "FileDescription" "Installazione di Bulino per iCube Ultra"
VIAddVersionKey /LANG=1040 "FileVersion" "2.0.0"
VIAddVersionKey /LANG=1040 "LegalCopyright" "Licenza Apache 2.0"
!define MUI_ICON "..\assets\icona.ico"
!define MUI_UNICON "..\assets\icona.ico"
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TITLE "Bulino per iCube Ultra"
!define MUI_WELCOMEPAGE_TEXT "Installa Bulino solo per il tuo utente: non servono permessi di amministratore.$\r$\n$\r$\nBulino è un programma indipendente, non prodotto né approvato da SCULPFUN.$\r$\n$\r$\nChiudi Bulino se è già aperto, poi premi Avanti."
!define MUI_FINISHPAGE_RUN "$INSTDIR\Bulino.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Apri Bulino"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Italian"
!define DISINST "Software\Microsoft\Windows\CurrentVersion\Uninstall\Bulino"
Section "Bulino"
  SetOutPath "$INSTDIR"
  ClearErrors
  File "..\pacchetto\Bulino\Bulino.exe"
  IfErrors 0 +3
    MessageBox MB_ICONEXCLAMATION|MB_OK "Bulino è ancora aperto. Chiudilo e ripeti l’installazione." /SD IDOK
    Abort
  File /nonfatal "..\pacchetto\Bulino\WebView2Loader.dll"
  File "..\pacchetto\Bulino\LEGGIMI.txt"
  SetOutPath "$INSTDIR\Licenze"
  File "..\pacchetto\Bulino\Licenze\*.*"
  SetOutPath "$INSTDIR"
  CreateShortcut "$SMPROGRAMS\Bulino.lnk" "$INSTDIR\Bulino.exe"
  CreateShortcut "$DESKTOP\Bulino.lnk" "$INSTDIR\Bulino.exe"
  WriteRegStr HKCU "Software\Classes\.bulino" "" "Bulino.Progetto"
  WriteRegStr HKCU "Software\Classes\Bulino.Progetto" "" "Progetto Bulino"
  WriteRegStr HKCU "Software\Classes\Bulino.Progetto\DefaultIcon" "" "$INSTDIR\Bulino.exe,0"
  WriteRegStr HKCU "Software\Classes\Bulino.Progetto\shell\open\command" "" '"$INSTDIR\Bulino.exe" "%1"'
  WriteUninstaller "$INSTDIR\Disinstalla.exe"
  WriteRegStr HKCU "${DISINST}" "DisplayName" "Bulino per iCube Ultra"
  WriteRegStr HKCU "${DISINST}" "DisplayVersion" "2.0.0"
  WriteRegStr HKCU "${DISINST}" "DisplayIcon" "$INSTDIR\Bulino.exe"
  WriteRegStr HKCU "${DISINST}" "UninstallString" '"$INSTDIR\Disinstalla.exe"'
  WriteRegDWORD HKCU "${DISINST}" "NoModify" 1
  WriteRegDWORD HKCU "${DISINST}" "NoRepair" 1
  ${GetSize} "$INSTDIR" "/S=0K" $0 $1 $2
  WriteRegDWORD HKCU "${DISINST}" "EstimatedSize" $0
SectionEnd
Section "Uninstall"
  Delete "$INSTDIR\Bulino.exe"
  Delete "$INSTDIR\WebView2Loader.dll"
  Delete "$INSTDIR\LEGGIMI.txt"
  Delete "$INSTDIR\Licenze\*.*"
  RMDir "$INSTDIR\Licenze"
  Delete "$INSTDIR\Disinstalla.exe"
  RMDir "$INSTDIR"
  Delete "$SMPROGRAMS\Bulino.lnk"
  Delete "$DESKTOP\Bulino.lnk"
  DeleteRegKey HKCU "Software\Classes\Bulino.Progetto"
  DeleteRegValue HKCU "Software\Classes\.bulino" ""
  DeleteRegKey HKCU "${DISINST}"
  ; progetti, materiali e impostazioni dell'utente restano al loro posto
SectionEnd
