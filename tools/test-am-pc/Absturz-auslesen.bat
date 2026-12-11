@echo off
setlocal EnableDelayedExpansion
title Bridgelet - Absturz vom Handy auslesen

rem ---------------------------------------------------------------------------
rem  Liest den Absturzgrund von Bridgelet vom angeschlossenen Android-Handy aus
rem  und speichert ihn auf dem Desktop als bridgelet-absturz.txt.
rem
rem  Vorher am Handy USB-Debugging einschalten und das Handy per USB-Kabel
rem  anschliessen (siehe LIESMICH.md). Das Werkzeug "adb" von Google wird beim
rem  ersten Start nach %USERPROFILE%\android-platform-tools geladen.
rem ---------------------------------------------------------------------------

set "TOOLS=%USERPROFILE%\android-platform-tools"
set "ADB=%TOOLS%\platform-tools\adb.exe"
set "AUSGABE=%USERPROFILE%\Desktop\bridgelet-absturz.txt"
if not exist "%USERPROFILE%\Desktop" set "AUSGABE=%USERPROFILE%\bridgelet-absturz.txt"

if not exist "%ADB%" (
  echo  Lade das Android-Werkzeug adb von Google ...
  powershell -NoProfile -Command "Invoke-WebRequest -Uri 'https://dl.google.com/android/repository/platform-tools-latest-windows.zip' -OutFile '%TEMP%\platform-tools.zip'; Expand-Archive -Force '%TEMP%\platform-tools.zip' '%TOOLS%'"
  if not exist "%ADB%" (
    echo  FEHLER: adb konnte nicht geladen werden.
    pause
    exit /b 1
  )
)

echo.
echo  Handy per USB anschliessen. Falls auf dem Handy "USB-Debugging zulassen?"
echo  erscheint: "Immer von diesem Computer zulassen" anhaken und Zulassen tippen.
echo  Warte auf das Handy ...
"%ADB%" wait-for-device
echo  Handy gefunden.

> "%AUSGABE%" (
  echo === Geraet ===
  "%ADB%" shell getprop ro.product.model
  echo Android:
  "%ADB%" shell getprop ro.build.version.release
  echo === Bridgelet-Version ===
  "%ADB%" shell dumpsys package com.bridgelet.game | findstr /i "versionName versionCode"
  echo === Gespeicherte Abstuerze ===
  "%ADB%" logcat -b crash -d
)

echo.
echo  Jetzt am Handy Bridgelet EINMAL antippen und warten, bis sie abstuerzt.
echo  Danach hier Enter druecken.
pause >nul

>> "%AUSGABE%" (
  echo === Nach dem Start eben ===
  "%ADB%" logcat -b crash -d
  echo === Letzte Meldungen ===
  "%ADB%" logcat -d -t 400 *:E
)

echo.
echo  Fertig. Gespeichert in:
echo  %AUSGABE%
echo  Bitte den Inhalt dieser Datei an Claude schicken.
start notepad "%AUSGABE%"
pause
