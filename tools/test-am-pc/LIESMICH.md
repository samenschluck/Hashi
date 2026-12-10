# Bridgelet am PC testen (Windows)

Ein Doppelklick auf `Bridgelet-Test.bat` holt den neuesten Stand von GitHub, startet
die Entwicklerversion des Spiels und öffnet sie in einem Fenster in Handygröße.

## Einmal einrichten

1. **Git** und **Node.js** (Version 24 oder neuer) installieren, z. B. in der
   Eingabeaufforderung:

   ```bat
   winget install --id Git.Git -e
   winget install --id OpenJS.NodeJS -e
   ```

2. `Bridgelet-Test.bat` aus diesem Ordner herunterladen (auf GitHub: Datei öffnen,
   „Download raw file") und irgendwo ablegen, z. B. auf dem Desktop.
3. Doppelklick. Beim ersten Start fragt GitHub nach der Anmeldung (im Browser
   bestätigen), danach werden die Bausteine geladen — das dauert ein paar Minuten.

Die Testkopie liegt in `%USERPROFILE%\Bridgelet-Test`, getrennt von allem anderen.
Eigene Änderungen darin werden beim Aktualisieren überschrieben.

## Benutzen

Das schwarze Fenster bleibt offen und bietet:

| Taste     | Wirkung                                                |
| --------- | ------------------------------------------------------ |
| Enter     | neueste Änderung holen — das Spiel lädt von selbst neu |
| H / Q / T | Fenster als Handy hoch, Handy quer oder Tablet         |
| X         | beenden                                                |

Ohne Angabe nimmt das Programm den zuletzt geänderten Arbeitsbranch von Claude. Ein
bestimmter Branch: `Bridgelet-Test.bat main`.

## Test-Menü im Spiel

Links am Rand sitzt ein Knopf **„Test"**. Er existiert nur in dieser Entwicklerversion,
nie in der Store-App:

- **Alles freischalten** — alle Kampagnen-Level mit 3 Sternen, damit alle Designs frei
  sind; **Sterne auf 0** macht das rückgängig.
- **Rätsel fast lösen** — setzt alle Brücken bis auf eine; die letzte selbst tippen
  und die Lösungs-Animation ansehen.
- **Ganzes Design anziehen** — jedes Set mit einem Tipp.
- **Spielstand löschen** — wie eine frische Installation.

Jede Fenstergröße hat ihren eigenen Spielstand. Werbung ist in der Entwicklerversion
nur ein Platzhalter.
