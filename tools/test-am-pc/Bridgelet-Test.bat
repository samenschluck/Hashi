@echo off
setlocal EnableDelayedExpansion
title Bridgelet - Test am PC

rem ---------------------------------------------------------------------------
rem  Bridgelet am PC testen.
rem
rem  Holt den neuesten Stand von GitHub (standardmaessig den zuletzt geaenderten
rem  Arbeitsbranch von Claude), startet die Entwicklerversion und oeffnet sie
rem  in einem Fenster in Handygroesse. Die Testkopie liegt getrennt von allem
rem  anderen in %USERPROFILE%\Bridgelet-Test.
rem
rem  Aufruf:  Doppelklick                -> neuester Claude-Branch
rem           Bridgelet-Test.bat main     -> ein bestimmter Branch
rem ---------------------------------------------------------------------------

set "ZIEL=%USERPROFILE%\Bridgelet-Test"
set "REPO=https://github.com/samenschluck/Hashi.git"
set "ADRESSE=http://127.0.0.1:5173"
set "BRANCH=%~1"
set "SERVER=0"

echo.
echo  ==============================================
echo     Bridgelet - Test am PC
echo  ==============================================
echo.

where git >nul 2>nul
if errorlevel 1 (
  echo  Git fehlt. Einmal installieren, dann dieses Fenster neu starten:
  echo     winget install --id Git.Git -e
  goto fehler
)
where node >nul 2>nul
if errorlevel 1 (
  echo  Node.js fehlt. Einmal installieren, dann dieses Fenster neu starten:
  echo     winget install --id OpenJS.NodeJS -e
  goto fehler
)
for /f "tokens=1 delims=." %%v in ('node -v') do set "NODEVERSION=%%v"
set "NODEVERSION=!NODEVERSION:v=!"
if !NODEVERSION! LSS 24 (
  echo  Node.js ist zu alt ^(Version !NODEVERSION!^). Gebraucht wird 24 oder neuer:
  echo     winget upgrade --id OpenJS.NodeJS -e
  goto fehler
)

if not exist "%ZIEL%\.git" (
  echo  Erster Start: lade das Spiel nach %ZIEL% ...
  echo  ^(Fragt GitHub nach der Anmeldung, im Browser bestaetigen.^)
  git clone "%REPO%" "%ZIEL%"
  if errorlevel 1 goto fehler
)
cd /d "%ZIEL%"

call :holen
if errorlevel 1 goto fehler

echo  Starte das Spiel ...
start "Bridgelet Server (offen lassen)" /min cmd /k "npx vite --host 127.0.0.1 --port 5173 --strictPort"
set "SERVER=1"
powershell -NoProfile -Command "for($i=0;$i -lt 90;$i++){try{Invoke-WebRequest -UseBasicParsing '%ADRESSE%' -TimeoutSec 1 | Out-Null; exit 0}catch{Start-Sleep 1}}; exit 1"
if errorlevel 1 (
  echo  Das Spiel startet nicht. Im Fenster "Bridgelet Server" steht der Grund.
  goto fehler
)
call :fenster 412 915

:menu
echo.
echo  ----------------------------------------------
echo   Enter  = neueste Aenderung holen ^(Spiel laedt neu^)
echo   H      = Handy-Fenster      Q = Handy quer
echo   T      = Tablet-Fenster     X = beenden
echo  ----------------------------------------------
set "WAHL="
set /p "WAHL=  Auswahl: "
if /i "!WAHL!"=="x" goto ende
if /i "!WAHL!"=="h" ( call :fenster 412 915 & goto menu )
if /i "!WAHL!"=="q" ( call :fenster 915 412 & goto menu )
if /i "!WAHL!"=="t" ( call :fenster 600 960 & goto menu )
call :holen
goto menu

rem ---------------------------------------------------------------------------
:holen
echo  Hole den neuesten Stand ...
git fetch --prune -q origin
if errorlevel 1 exit /b 1
set "QUELLE="
if "%BRANCH%"=="" (
  for /f "delims=" %%b in ('git for-each-ref --sort=-committerdate --count=1 --format="%%(refname:short)" refs/remotes/origin/claude') do set "QUELLE=%%b"
  if "!QUELLE!"=="" set "QUELLE=origin/main"
) else (
  set "QUELLE=origin/%BRANCH%"
)
set "ALT="
for /f %%h in ('git rev-parse -q HEAD:package-lock.json 2^>nul') do set "ALT=%%h"
rem Testkopie: eigene Aenderungen darin werden bewusst ueberschrieben.
git checkout -q -f -B testen "!QUELLE!"
if errorlevel 1 exit /b 1
set "NEU="
for /f %%h in ('git rev-parse -q HEAD:package-lock.json') do set "NEU=%%h"
if not exist node_modules (
  echo  Installiere Bausteine ^(beim ersten Mal ein paar Minuten^) ...
  call npm ci --no-audit --no-fund
  if errorlevel 1 exit /b 1
) else if not "!ALT!"=="!NEU!" (
  if "!SERVER!"=="1" (
    echo.
    echo  ACHTUNG: Diese Aenderung braucht neue Bausteine.
    echo  Bitte beide Fenster schliessen und das Programm neu starten.
  ) else (
    echo  Neue Bausteine, installiere ...
    call npm ci --no-audit --no-fund
    if errorlevel 1 exit /b 1
  )
)
echo.
echo  Branch: !QUELLE!
git log -1 --format="  Stand:  %%h  %%s  (%%cr)"
exit /b 0

rem ---------------------------------------------------------------------------
:fenster
rem Eigenes Edge-Fenster mit eigenem Profil: feste Groesse, und der Spielstand
rem der Testversion bleibt getrennt vom normalen Browser.
start "" msedge --app=%ADRESSE% --window-size=%1,%2 --user-data-dir="%ZIEL%\.browser-%1x%2" --no-first-run
exit /b 0

:fehler
echo.
pause
exit /b 1

:ende
taskkill /fi "WINDOWTITLE eq Bridgelet Server*" /t /f >nul 2>nul
exit /b 0
