# CLAUDE.md — Bridgelet

Hashiwokakero-Rätselspiel („Brücken") für Android, live im Play Store als
`com.bridgelet.game`. React 19, TypeScript, Vite, Zustand, Tailwind 4, Capacitor 8,
AdMob. Läuft vollständig offline, ohne Server.

## Zuerst lesen

- `PROGRESS.md` — was gebaut ist und warum (Entscheidungen, Messwerte, Fehler).
- `TODO.md` — offene Punkte im Betrieb, Store und AdMob.
- `ROADMAP.md` — abgestimmte, noch nicht gebaute Pläne (Skins, „Werbung entfernen").

Nach jeder Änderung die passende Datei nachziehen.

## Arbeitsregeln des Betreibers

- **Antworten auf Deutsch**, ohne Fachjargon, wo es geht.
- **Erst zeigen, dann bauen.** Änderungen mit Screenshots vorführen und auf Freigabe
  warten. **Nie** ungefragt einen Release-Build starten.
- **Brainstorming heißt: nichts ändern.** Ideen nur in `ROADMAP.md` festhalten, wenn er
  es sagt.
- Sparsam mit Kontext: Protokolle gezielt lesen (Ende, Treffer), Bildübersichten nur
  dort, wo eine Entscheidung ansteht.

## Ablauf

1. Auf dem zugewiesenen Arbeitsbranch entwickeln, committen, pushen.
2. Nach Freigabe: PR nach `main`, CI abwarten (muss grün sein), mergen.
3. Release: Workflow `android-release.yml` per `workflow_dispatch` auf `main` mit den
   Eingaben `versionName` und `versionCode`. Er prüft, baut, signiert und lädt das AAB
   als Artefakt hoch (14 Tage aufbewahrt). Hochladen in die Play Console macht der
   Betreiber.
4. **versionCode:** 5 (1.1.0) ist verbraucht — die Version stürzte beim Start ab (neuer
   Unterbau, siehe `PROGRESS.md`). Notfall-Version 1.1.1 = Code **6**. Nächster freier
   Code danach: **7**.
   Jeder hochgeladene Code ist danach verbraucht.
5. Nach sichtbaren Änderungen die Store-Screenshots neu erzeugen (siehe unten).

## Befehle

Node **24** ist Pflicht (Werkzeuge; Capacitor 8 läuft damit). npm 10 bricht beim Aktualisieren mit
`Cannot read properties of null (reading 'edgesOut')` ab — npm 11 verwenden.

```bash
npm run lint && npm run typecheck && npm test   # vor jedem Commit
npm run test:perf                               # Laufzeitmessung (auch in CI)
npm run puzzles:verify && npm run rules:check   # Rätsel und Deduktionsregeln
npm run build                                   # Web-Build
npm run android:prepare                         # Web-Build + Capacitor-Sync
npm run store:screenshots:all                   # braucht laufendes `npm run dev`
```

**Test am PC (Betreiber):** `tools/test-am-pc/Bridgelet-Test.bat` holt den zuletzt
geänderten `claude/`-Branch und startet die Entwicklerversion im Handy-Fenster. Nach
jeder Änderung pushen, dann reicht dort ein Enter. Das Test-Menü (`src/ui/dev/`) gibt es
nur in der Entwicklerversion.

Im Container liegt Chromium unter `/opt/pw-browsers/`; Playwright mit
`executablePath` starten, nicht `playwright install`. Für die Screenshot-Skripte
`CHROMIUM_PATH` setzen.

**Android lokal bauen:** Das SDK ist nicht vorinstalliert. Die Umgebung erlaubt
`dl.google.com`; Command-Line-Tools laden, `platforms;android-36` und
`build-tools;36.0.0` installieren, `android/local.properties` mit `sdk.dir=…` anlegen
(gitignored), dann in `android/`: `./gradlew --no-daemon bundleRelease`.

## Architektur — feste Regeln

- `src/core/` ist reine Logik: kein React, kein Capacitor, kein Zugriff nach außen
  (ESLint erzwingt das). Native Zugriffe nur in `src/services/`. `src/render/` und
  `src/input/` ohne React.
- **Spielstand nie brechen.** `src/core/saveSchema.ts` liest Feld für Feld: Fehlt ein
  Feld, gilt der Standardwert; unbekannte Felder werden verworfen. Neue Einstellungen
  immer so ergänzen und mit einem Test absichern. Ein Update darf keinen Fortschritt
  löschen.
- **Farben** nur in `src/render/theme.ts` (Spielfeld), `src/styles/index.css` und
  `src/ui/components/Ui.tsx`. Bildschirme setzen Bausteine zusammen, färben nicht
  selbst. Das ist die Grundlage für die geplanten Skins.
- **Lesbarkeit geht vor:** fertig (grün), zu viel (rot), Tipp (bernstein) und „?"
  müssen immer erkennbar sein; der Farbenblind-Modus muss überall funktionieren.
- **Lösungs-Animationen** in `src/render/effects/`: feste Schnittstelle, kein Zustand.
  Neue Animation = Datei + Eintrag in `SOLVE_EFFECTS`. Kennungen nie ändern, sie stehen
  im Spielstand.
- **Tutorial** in `src/data/tutorial.ts`: Brett und Schritte als Daten; Tests prüfen
  Eindeutigkeit und dass jeder geführte Zug der Lösung entspricht.
- **Texte** immer in `src/i18n/de.json` und `en.json`. Nur deutschsprachige Geräte
  bekommen Deutsch, alle anderen Englisch.
- Bedienelemente mindestens 48 dp hoch. Symbole sind eigene SVGs in `Icons.tsx`,
  `aria-hidden`, damit sich Knopfnamen nicht ändern.

## Sicherheit

- **Echte AdMob-IDs und den Keystore nie committen.** Sie liegen nur in der lokalen
  `.env` (gitignored) und in den GitHub-Secrets. In der Entwicklung laufen Testanzeigen.
- Nie auf eigene echte Anzeigen tippen (ungültiger Traffic, Kontosperre).
- Bei AdMob und Play nie Falschangaben machen.

## Bekannt und erwartet

- Play-Hinweis `LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES`: stammt aus
  `androidx.activity.EdgeToEdgeApi28` (nur Android 9/10), harmlos. Details in
  `PROGRESS.md`.
- TypeScript bleibt bei 5.9, bis `typescript-eslint` Version 7 unterstützt.
- **Capacitor bleibt vorerst auf 8** (Stand von 1.0.2, Versionen fest ohne `^`). Der
  Wechsel auf Capacitor 9 ließ 1.1.0 sofort beim Start abstürzen. Neuer Versuch nur mit
  Test auf einem echten Handy vor dem Release (Plan in `ROADMAP.md`).
