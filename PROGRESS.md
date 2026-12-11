# PROGRESS.md — Bridgelet

Stand: 2026-12-10

## Erledigt

### Vorbereitung

- `PLAN.md` erstellt und freigegeben, Entscheidungen E1–E8 getroffen (siehe dort, Abschnitt 10).
- Tech-Stack gegen die npm-Registry verifiziert, AdMob-Plugin-API aus den ausgelieferten
  Typdefinitionen von `@capacitor-community/admob@8.1.0` gelesen statt aus dem Gedächtnis.

### M0 — Projektgerüst (`chore/m0-setup`, PR #1)

- Vite 8, React 19.2, Tailwind 4, Zustand 5, Vitest 4, TypeScript strict.
- ESLint erzwingt die Schichtentrennung (`src/core/` ohne React/Capacitor, Renderer ohne
  React, native Plugins nur in `src/services/`).
- App-Layout reserviert die Bannerhöhe fest über `--banner-h`.
- CI: Lint, Prettier, Typecheck, Tests, Laufzeitmessung, Web-Build.

### M1 — Spiellogik, Solver, Generator (`feat/m1-core`)

- `PuzzleState`: Züge, Undo/Redo, Reset, Regelvalidierung, Gewinnprüfung mit Union-Find.
- Sieben benannte Deduktionsregeln (D1–D7) in einem Constraint-Store mit Trail-basiertem
  Backtracking.
- Solver: Propagation plus Backtracking, zählt Lösungen mit Abbruch bei 2.
- Generator: Rückwärtskonstruktion mit **iterativer Nachbesserung** statt blindem
  Verwerfen — solange ein Netz mehrdeutig ist, kommt eine Verbindung dazu.
- Tipp-System inklusive Erkennung falsch gesetzter Brücken.
- 45 Unit-Tests, davon 200 verifizierte Rätsel je Schwierigkeitsgrad.

### M2 — Rendering und Eingabe (`feat/m2-board`)

- Canvas-Renderer mit zwischengespeichertem Untergrund; gezeichnet wird nur bei
  Zustandsänderung, die Animationsschleife läuft ausschließlich während des
  Einschnappens einer Brücke und hält danach von selbst an.
- Sichtgeometrie (`src/render/view.ts`) als reine Rechnung: Zentrierung, Zoom,
  Verschiebe-Begrenzung und Trefferprüfung sind ohne Browser testbar.
- Gestenerkennung (`src/input/gestures.ts`) ebenfalls DOM-frei: Ziehen von Insel zu
  Insel, Tipp-Tipp als gleichwertige Alternative, Zwei-Finger-Zoom, Verschieben.
- Trefferfläche mindestens 48 dp, aber kleiner als eine Gitterzelle — damit sich die
  Bereiche zweier Inseln nie überlappen und ein Tippen nie mehrdeutig wird.
- Undo/Redo/Leeren, Haptik-Service mit Web-Fallback, Zustand-Store.
- `npm run ui:check` fährt die App im echten Chromium hoch, spielt beide Bedienarten
  durch und prüft die Browser-Konsole auf Fehler.

### M3 — Spielfluss, Meta und Persistenz (`feat/m3-flow`)

- Screens: Splash, Hauptmenü, Level-Auswahl (5 Seiten à 30 Level je Grad), Spiel,
  Ergebnis, Tagesrätsel mit Kalender, Statistik, Einstellungen, Spielregeln.
- **600 vorgenerierte Rätsel** (150 je Grad, 143 KB) als JSON, zur Build-Zeit über
  `npm run puzzles:generate` erzeugt. Die vier Dateien werden einzeln nachgeladen,
  nicht ins Startbundle gepackt.
- `npm run puzzles:verify` prüft alle ausgelieferten Rätsel gegen den Solver — läuft
  in der CI bei jedem Push und dauert 0,5 s.
- Endlos-Modus mit Laufzeitgenerierung in einem **Web Worker**, mit synchronem
  Rückfall, falls kein Worker verfügbar ist.
- Tagesrätsel mit datumsbasiertem Seed, Kalenderansicht, Streak-Zähler.
- Tipp-System angeschlossen: Start mit 5 Tipps, 2 Gratis-Tipps pro Tag, Begründung
  im Klartext unter dem Brett.
- Persistenz über `@capacitor/preferences` (Browser: localStorage) mit **Doppelpuffer
  und Prüfsumme**, entprelltem Schreiben und sofortigem Flush beim Pausieren.
- Schemaversion mit toleranter Migration: ein beschädigter Stand kostet Fortschritt,
  aber startet die App nie ab.
- Android-Zurück-Taste auf jedem Bildschirm, Pause/Resume hält die Uhr an.
- Einstellungen: Ton, Vibration, Dark/Light/System, Linkshänder-Layout, DE/EN.

### M4 — Werbung (`feat/m4-ads`)

- Zentraler `AdService` als einziger Berührungspunkt zur AdMob-SDK, mit Browser-Mock.
- UMP-Consent **vor** der ersten Ad-Anfrage; ohne `canRequestAds` wird gar nichts
  angefragt. Menüpunkt „Datenschutzeinstellungen" erscheint nur, wenn die SDK ihn
  verlangt.
- Adaptiver Anchored Banner unten, Höhe fest im Flex-Layout reserviert und aus dem
  `bannerAdSizeChanged`-Ereignis exakt nachgeführt. Dazu 16 dp Sicherheitsabstand
  zum nächsten bedienbaren Element.
- Rewarded Video als einziger Weg zu zusätzlichen Tipps: +3 nur nach vollständig
  angesehenem Video, maximal 5 Videos pro Tag, Vorladen bei Levelstart und nach
  jedem Video.
- Test-IDs sind der Standard und lassen sich ohne echte IDs nicht abschalten.
- `npm run ads:inject-appid` schreibt die App-ID in eine Android-Ressource, weil sie
  im Manifest stehen muss und keine Laufzeitgröße ist.
- Kein Interstitial.

### M5 — Android-Build und Store-Unterlagen (`feat/m5-android`)

- Capacitor initialisiert, Bundle-ID `com.bridgelet.game`, nur Android, `android/`
  committet. `minSdk 24`, `compileSdk 36`, `targetSdk 36`.
- Manifest: nur `INTERNET` und `AD_ID`, dazu die AdMob-App-ID als Ressourcenverweis.
- Release-Signierung über `android/keystore.properties` (gitignored); fehlt die
  Datei, wird mit dem Debug-Schlüssel signiert — das fällt beim Upload auf, statt
  still etwas Falsches zu erzeugen.
- Icons und Splash über `@capacitor/assets` aus einer Quelldatei, adaptives
  Android-Icon inklusive.
- `store/`: Listings DE und EN, je 8 echte Screenshots in 1080×1920, Feature
  Graphic 1024×500, Store-Icon 512×512, Datenschutzerklärung DE/EN,
  ausgefülltes Data-Safety-Formular, Antworten zum Content-Rating.
- `README.md` mit vollständiger Anleitung von `npm install` bis zum Play-Upload.
- Manuell auslösbarer Workflow **Android Release (AAB)**.
- **Nachgereicht:** Klangeffekte. Beim Abgleich mit der Anforderungsliste fiel auf,
  dass es zwar einen Ton-Schalter in den Einstellungen gab, aber keinen Ton. Die
  vier Effekte werden mit der Web Audio API erzeugt, ganz ohne Audiodateien.

## Messwerte

Generierungszeit über je 30 Läufe, lokal (Node 22):

| Grad    | Median  | p95     | Max     |
| ------- | ------- | ------- | ------- |
| Einfach | 1,2 ms  | 6,8 ms  | 8,4 ms  |
| Mittel  | 1,5 ms  | 12,6 ms | 16,9 ms |
| Schwer  | 10,6 ms | 34,5 ms | 58,3 ms |
| Experte | 15,9 ms | 49,8 ms | 70,6 ms |

Die geforderte Grenze von 500 ms für Experte wird damit nicht nur im Median, sondern in
jedem einzelnen gemessenen Lauf eingehalten. Das vereinbarte Median-Kriterium (E2) war am
Ende gar nicht nötig — es bleibt trotzdem als Absicherung gegen langsame CI-Runner stehen.

Der Eindeutigkeitstest über 4 × 200 Rätsel (inklusive unabhängiger Nachprüfung durch den
Solver) läuft in rund 15 Sekunden. Die volle Stichprobe aus E3 bleibt damit ohne
Einschränkung im Standard-CI-Lauf.

## Offen

Alle geplanten Meilensteine sind umgesetzt. Was noch aussteht, steht unten unter
„Entscheidungen, die beim Betreiber liegen" und unter „Bekannte Probleme".

## Nachbesserung: Schwierigkeit statt Größe

Nach dem ersten spielbaren Stand fiel im Test auf, dass die Grade vor allem über die
Boardgröße gestaffelt waren — die Rätsel wurden dadurch länger, nicht schwerer. Die
Messung bestätigte das: Der Anteil echter Einsichten an allen Deduktionsschritten lag
bei 5 % („Mittel") bis 20 % („Experte"), der Rest war mechanische Buchhaltung.

Geändert wurde:

- **Kleinere Bretter** — 7 / 9 / 10 / 12 statt 7 / 10 / 13 / 17. „Experte" war auf einem
  Telefon ohnehin nur mit ständigem Zoomen bedienbar.
- **Neue Einstufung** (`DIFFICULTY_CRITERIA`) aus Deduktionstiefe, Mindestzahl
  fortgeschrittener Schlüsse und Obergrenze für Leerlaufstrecken dazwischen.
- **Zwei neue Deduktionsregeln**: D9 (zwei Einsen / zwei Zweien) als wiedererkennbares
  Muster für bessere Tipps, D8 (Paritätsschluss über eine Schnittkante) als echter neuer
  Schluss.
- **Prüfskripte**: `npm run puzzles:analyze` misst die Zusammensetzung der Schwierigkeit,
  `npm run rules:check` prüft alle Deduktionsregeln gegen die 600 bekannten Lösungen und
  läuft in der CI mit.

Ergebnis (Median über je 150 Rätsel):

| Grad    | Schritte alt → neu | Anteil Einsichten | mit D1–D4 allein lösbar |
| ------- | ------------------ | ----------------- | ----------------------- |
| Mittel  | 34 → 34            | 5,2 % → 9,4 %     | 61 % → 32 %             |
| Schwer  | 61 → 55            | 12,0 % → 15,1 %   | 26 % → 15 %             |
| Experte | 107 → 86           | 20,2 % → 22,0 %   | 9,6 % → 7,0 %           |

Alle 600 Rätsel wurden neu erzeugt und erneut auf Eindeutigkeit geprüft.

## Nachbesserung 2: Mauern, verborgene Zahlen, Sterne

Rückmeldung nach dem Spieltest: „Schwer" besteht fast nur aus Einsen und Zweien
und lässt sich durch Probieren lösen. Die Messung bestätigte den ersten Teil —
bei „Experte" war fast die Hälfte aller Inseln eine Zwei und es gab keine
einzige über 4.

Die naheliegende Gegenmaßnahme wurde geprüft und **verworfen**: Ein Generator
mit Knotenpunkt-Bevorzugung hob den Anteil hoher Inselzahlen von 9,6 auf 22,6 %,
senkte dabei aber den Anteil fortgeschrittener Schlüsse von 15,1 auf 12,0 %.
Hohe Zahlen sind stark eingeschränkt und damit Geschenke, keine Hürden.

Was stattdessen gebaut wurde:

- **Mauern** — gesperrte Zellen, die Sichtlinien unterbrechen. Wirkung auf die
  messbare Deduktionstiefe: leicht negativ. Sie bleiben, weil sie eine Art von
  Arbeit hinzufügen, die der Solver nicht kennt (Sichtlinien mit dem Auge
  verfolgen). Das ist eine bewusste Entscheidung gegen die Messung, kein
  Versehen.
- **Inseln mit verborgener Zahl** — der wirksamste Hebel. Anteil
  fortgeschrittener Schlüsse bei „Schwer" 14,9 → 18,0 %, bei „Experte"
  21,0 → 39,1 %. Stufe 3 ist damit zum ersten Mal keine leere Klasse mehr.
- **Sterne pro Level** — 3 ohne Tipp und Rückgängig, 2 mit Rückgängig, 1 mit
  Tipp. Bestes Ergebnis bleibt gespeichert, blockiert nie den Fortschritt.

Ebenfalls vorgeschlagen und **abgelehnt**: begrenztes Rückgängig mit belohnten
Videos für weitere Versuche. Begründung in `PLAN.md`, Abschnitt 4.4c —
kurz: Es widerspricht der Vorgabe „keine Verlierbedingung", macht das Rätsel
nicht schwerer, sondern nur die Strafe größer, und bestraft auf einem Telefon
Fehlgriffe statt Denkfehler.

Stand danach (Median über je 150 Rätsel):

| Grad    | Inseln | Schritte | Anteil Einsichten | mit D1–D4 allein lösbar |
| ------- | ------ | -------- | ----------------- | ----------------------- |
| Einfach | 10     | 14       | 0 %               | 100 %                   |
| Mittel  | 15     | 33       | 10,3 %            | 37 %                    |
| Schwer  | 21     | 52       | 18,0 %            | 29 %                    |
| Experte | 31     | 82       | 39,1 %            | 3 %                     |

## Veröffentlichung

**21.08.2026 — die App ist bei Google eingereicht und geprüft.** Der geschlossene Test
läuft mit Version 1.0.0 (versionCode 2).

Damit ist die vollständige Kette einmal durchlaufen: Quelltext → Web-Build →
Capacitor-Sync → Gradle → signiertes AAB → Play Console → geprüfte App. Der Bauweg ist
reproduzierbar, ein Release kostet einen Klick auf „Run workflow" und viereinhalb
Minuten.

Offen bleibt nur noch, was Zeit oder eine öffentliche App braucht:

- Der geschlossene Test muss die geforderte Laufzeit mit genügend Testern erreichen,
  bevor sich der Produktionszugang beantragen lässt.
- AdMob kann die App erst nach der Veröffentlichung mit dem Store verknüpfen. Auf die
  Auslieferung von Anzeigen wirkt sich das entgegen der Erwartung nicht aus — geprüft am
  21.08.2026, der Banner lädt.

**Am 21.08.2026 geprüft und in Ordnung**, über den geschlossenen Test auf echter
Hardware: Der Einwilligungsdialog erscheint beim ersten Start, „Datenschutzeinstellungen"
öffnet ihn erneut, und der Banner lädt echte Anzeigen. Da UMP ein Formular nur
ausliefert, wenn für die App-ID eine Nachricht veröffentlicht ist, ist damit auch belegt,
dass die echte App-ID aus dem GitHub-Secret im Manifest gelandet ist — im Build-Protokoll
war das nie sichtbar, weil Secrets maskiert werden.

Damit ist keine Annahme des Projekts mehr ungeprüft.

## Nachbesserung 3: Startsprache und Sprachwahl

**Aus dem geschlossenen Test gemeldet:** Die App startete bei einem Tester auf Deutsch,
obwohl er kein Deutsch versteht.

**Ursache.** `detectLocale()` gab es seit M3 — aufgerufen wurde es nie. Kein einziger
Aufruf im ganzen Quelltext. Stattdessen stand in `DEFAULT_SETTINGS` fest `locale: 'de'`,
und dabei blieb es: Jede Neuinstallation startete auf Deutsch, unabhängig von der
Systemsprache. Dass es in der Entwicklung nie auffiel, liegt daran, dass hier alle Geräte
deutsch eingestellt sind — der Fehler sah wie das erwartete Verhalten aus.

**Behoben in drei Teilen:**

1. `detectLocale()` wird beim Start tatsächlich ausgewertet (`appStore.init`). Die Regel
   ist jetzt ausdrücklich: **nur** ein deutschsprachiges Gerät bekommt Deutsch, jede
   andere Systemsprache Englisch. Maßgeblich ist der erste Eintrag aus
   `navigator.languages` — steht Deutsch erst an zweiter Stelle, ist es eine
   Zweitsprache und nicht die Sprache des Geräts.
2. Neues Feld `settings.localeChosen`. Ohne dieses Feld ließe sich „auf Deutsch
   voreingestellt" nicht von „Deutsch gewählt" unterscheiden. Solange es `false` ist,
   folgt die App bei jedem Start der Systemsprache; eine Wahl in der App setzt es auf
   `true` und friert die Sprache ein. Alte Spielstände kennen das Feld nicht und fallen
   auf `false` — **damit korrigiert sich der Fehler auch auf bereits installierten
   Geräten**, ohne dass dort Fortschritt verloren geht.
3. Sprachumschaltung mit Flaggen im Hauptmenü, direkt unter dem Titel. Wer die App in
   einer Sprache vorfindet, die er nicht liest, findet den Menüpunkt „Einstellungen"
   nicht — eine Flagge erkennt er trotzdem. In den Einstellungen steht dieselbe
   Umschaltung schmaler; das alte Auswahlfeld ist entfallen.

Die Flaggen sind gezeichnete SVG, keine Emoji: 🇩🇪 und 🇬🇧 sind Paare aus
Regionalindikatoren, und fehlt der Schriftart die Zusammenziehung — auf älteren
Android-Fassungen und manchen Hersteller-Systemen der Fall —, stünden dort statt der
Flagge zwei Buchstaben in Kästchen.

**Geprüft** im Browser über sieben Systemsprachen (de-DE, de-AT, en-US, fr-FR, pt-BR,
tr-TR, zh-CN): jeweils die erwartete Startsprache, beide Flaggen sichtbar, keine
Konsolenfehler. Zusätzlich: Umschalten auf Deutsch bei französischem System überlebt
einen Neustart. Dazu Unit-Tests für die Zuordnung Systemsprache → App-Sprache und für
das Verhalten alter Spielstände.

**Nebenwirkung:** Die Store-Screenshots zeigen das Hauptmenü noch ohne die Sprachzeile.
Vor dem nächsten Store-Update `npm run store:screenshots:all` neu laufen lassen.

## Produktionszugang und Version 1.0.2

**30.09.2026 — Google hat den Produktionszugang erteilt.** Der geschlossene Test lief
mit Version 1.0.1 (versionCode 3) durch.

Für die Produktion entstand noch Version 1.0.2 (versionCode 4). Anlass war ein
Feedback-Bericht der Tester-Community. Der Bericht ist zum großen Teil eine allgemeine
Vorlage, zwei Punkte waren aber berechtigt, ein dritter fiel beim Abgleich mit dem Code
auf:

- **Datenschutzerklärung in der App.** Die Begründung im Bericht („es gibt keine")
  stimmte nicht — es gibt sie zweisprachig, in der Play Console hinterlegt. In der App
  selbst führte aber kein Link dorthin, und Googles Richtlinie zu Nutzerdaten verlangt
  beides. Jetzt in den Einstellungen, je nach Sprache die deutsche oder englische Seite.
- **Farbenblindheit.** „Fertig" und „zu viele Brücken" unterschieden sich nur durch
  Grün und Rot. Eine Simulation der Deuteranopie im Browser zeigte beide als ähnliche
  Braun-Oliv-Töne. Im **Farbenblind-Modus** (Einstellungen, standardmäßig aus) trägt
  „fertig" ein Häkchen am Inselrand und „zu viel" einen gestrichelten, kräftigen Rand.
  In derselben Simulation sind beide Zustände damit eindeutig. Zunächst war das Signal
  immer an; auf Wunsch des Betreibers ist es eine Einstellung geworden, damit das
  normale Spielfeld ruhig bleibt.
  Verborgene Inseln („?") bekommen weiterhin keines von beiden — das würde ihre Zahl
  verraten.
- **„Bridgelet bewerten"** in den Einstellungen.

Externe Seiten öffnen als gewöhnliche Links: Die Capacitor-WebView reicht jede Navigation
auf eine fremde Adresse an Android weiter, eine Webseite landet im Browser, der
Play-Store-Link in der Play-Store-App. Dafür braucht es kein weiteres Plugin.

Bewusst **nicht** umgesetzt aus dem Bericht: Nutzungsbedingungen (kein Konto, keine
Käufe, nichts zu regeln), Community-Forum (bräuchte einen Server), Bildschirmleser für
das Spielfeld (eigenes Projekt). Für später vorgemerkt: geführte erste Runde,
beschriftete Store-Screenshots, Googles In-App-Bewertungsdialog.

## Sprachwahl nur noch in den Einstellungen, Darstellung entfernt

Nach dem Gerätetest von 1.0.2 auf Wunsch des Betreibers:

- **Die Sprachumschaltung steht nur noch in den Einstellungen.** Im Hauptmenü trägt
  der Menüpunkt „Einstellungen" stattdessen eine geteilte Flagge, halb Union Jack,
  halb Deutschlandfahne. Wer die App nicht lesen kann, findet so trotzdem den Weg zur
  Sprachwahl. Senkrecht geteilt, weil bei einem schrägen Schnitt der schwarze Streifen
  fast verschwindet.
- **Die Einstellung „Erscheinungsbild" (System/Dunkel/Hell) ist entfernt.** Sie wirkte
  ohnehin nur auf das Spielfeld, die übrige Oberfläche war immer dunkel. Die App ist
  jetzt durchgehend dunkel, also genau so, wie sie mit der Voreinstellung „System"
  bisher aussah. Alte Spielstände enthalten das Feld noch, es wird beim Einlesen
  stillschweigend verworfen.

## Live

**06.10.2026 — Bridgelet ist öffentlich im Play Store**, Version 1.0.2 (versionCode 4).

Gegenüber dem geschlossenen Test (1.0.1) enthält sie: Link zur Datenschutzerklärung in
der App, „Bridgelet bewerten", den Farbenblind-Modus als Einstellung, die Sprachwahl
nur noch in den Einstellungen (mit geteilter Flagge als Wegweiser im Hauptmenü) und
keine Einstellung „Erscheinungsbild" mehr. Dazu neue Store-Bilder mit Überschrift und
Spielszene in Deutsch und Englisch für Telefon und beide Tablet-Größen.

Offen nach dem Start: AdMob mit dem Store verknüpfen, damit die `app-ads.txt`-Prüfung
greift (siehe `TODO.md`).

## Visuelle Überarbeitung (Dezember 2026)

Auf Wunsch des Betreibers: die ganze Oberfläche optisch überarbeitet, ohne die Spiellogik
anzufassen. Noch **nicht** freigegeben und nicht gebaut.

- **Farbwelt „Nachtmeer":** derselbe dunkelblaue Grund wie bisher (Android zeigt ihn vor
  dem ersten Bild, ein anderer Ton würde aufblitzen), darüber ein schwacher Lichtschein.
  Himmelblau ist die einzige Akzentfarbe; Grün, Rot und Bernstein bleiben den
  Bedeutungen fertig, zu viel und Tipp vorbehalten.
- **Spielfeld:** Inseln mit Glanz und Schatten, farbige Ränder und ein leichter Schein
  für fertige und überfüllte Inseln, Brücken mit weichem Lichtsaum, Mauern als
  beleuchtete Blöcke. Schatten und Schein sind einfache Kreise statt `shadowBlur`, damit
  schwächere Telefone die Bildrate halten. Der Farbenblind-Modus funktioniert
  unverändert.
- **Eigene Symbole** als kleine SVG-Zeichnungen (`Icons.tsx`), keine neue Abhängigkeit.
  Alle Symbole sind für Bildschirmleser ausgeblendet; die Namen der Knöpfe ändern sich
  dadurch nicht.
- **Hauptmenü** mit App-Zeichen, Menüliste und Tipp-Leiste; **Spielbildschirm** mit
  Symbol-Leiste und Tipp-Zähler; **Levelauswahl** mit Sternbalken und hervorgehobenem
  nächsten Level; **Ergebnis** mit aufploppenden Sternen; **Statistik** als Kacheln;
  **Einstellungen** in Gruppen; **Spielregeln** als gegliederte Liste.
- Kurze Einblend-Animationen; wer in Android „Animationen entfernen" aktiviert hat,
  bekommt keine.

Dabei zwei Fehler behoben:

- Der Dialog „Keine Tipps mehr" hing im Hauptmenü nach unten verschoben, weil er sich am
  scrollbaren Menü statt am Bildschirm ausrichtete (`absolute` → `fixed`).
- Der Monatskalender beim Tagesrätsel begann immer in der ersten Spalte. Jetzt steht
  jeder Tag unter seinem Wochentag, mit Kopfzeile, Woche ab Montag.

Entfallen: das helle Spielfeld-Thema, das seit dem Wegfall der Einstellung
„Erscheinungsbild" nicht mehr erreichbar war.

## Bibliotheken auf Capacitor 9 (Dezember 2026)

- **Capacitor 8 → 9** mit allen Plugins, AdMob-Plugin 8.1 → 9.0. Umgestellt mit
  `npx cap migrate`: Android Gradle Plugin 9.4.1, Gradle 9.8.2, Ziel- und
  Kompilier-SDK 37 (Android 17), AndroidX auf die von Capacitor 9 verlangten Stände.
- **Mindestversion Android 8** (bisher 7): Vorgabe von Capacitor 9. Geräte mit Android 7
  bekommen keine Updates mehr; installiert bleibt die App dort.
- **Node 24** ist Pflicht für Capacitor 9 — lokal (`engines` in `package.json`) und in
  beiden Workflows. Mit Node 24 kommt npm 11; das alte npm 10 brach beim Aktualisieren
  mit einem internen Fehler ab.
- **GitHub Actions** auf Fassungen, die auf Node 24 laufen: `checkout@v7`,
  `setup-node@v7`, `setup-java@v6`, `upload-artifact@v7`, `setup-android@v4`. Die
  Node-20-Warnung ist damit erledigt.
- **Werkzeuge:** ESLint 10, Vitest 5, `@capacitor/assets` 4, alle übrigen auf dem
  neuesten Stand ihrer Hauptversion. **TypeScript bleibt bei 5.9:** `typescript-eslint`
  unterstützt höchstens 6.0, TypeScript 7 ist erst danach möglich.

**Randlose Anzeige.** `MainActivity` schaltet sie jetzt selbst ein
(`EdgeToEdge.enable`), wie Capacitor 9 es verlangt. Das betrifft den Play-Hinweis
„randlose Anzeige funktioniert möglicherweise nicht für alle Nutzer". Der zweite
Hinweis (`LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES`) wird wahrscheinlich **bleiben**:
Im fertigen Build stammt die einzige Stelle mit diesem Wert aus Googles eigener
Bibliothek `androidx.activity.EdgeToEdgeApi28` und läuft nur auf Android 9 und 10, wo es
den neuen Wert noch nicht gibt. Ab Android 11 setzt dieselbe Bibliothek
`LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS`. Geprüft über den Dex-Code des Release-Builds und
die R8-Zuordnungsdatei. Ein Nachbau ohne diese Stelle wäre ohne Gerätetest riskanter als
der harmlose Hinweis.

**Geprüft:** Lint, Typecheck, alle Tests samt Laufzeitmessung, Rätselprüfung,
Regelprüfung, Web-Build — und erstmals ein **vollständiger Android-Release-Build in der
Entwicklungsumgebung** (AAB und APK, R8 aktiv). Nicht prüfbar ohne Gerät: Werbung,
Einwilligungsdialog, Lage des Banners zur Navigationsleiste.

## Lösungs-Animationen (Dezember 2026)

Wird ein Rätsel gelöst, spielt auf dem Brett eine kurze Animation, bevor der
Ergebnisbildschirm kommt. Gespeichert ist das Ergebnis sofort beim Lösen; die Animation
verzögert nur den Bildschirmwechsel. Ein Tipp aufs Brett überspringt sie; bei
„Animationen entfernen" in Android entfällt sie ganz.

**Austauschbar gebaut**, weil sich später weitere Animationen freischalten lassen sollen
(ROADMAP.md): Eine Animation ist ein reines Zeichenrezept mit fester Schnittstelle
(`src/render/effects/types.ts`) — sie bekommt pro Bild den Fortschritt und die
Bildschirmpositionen von Inseln und Brücken, hält keinen Zustand und kennt weder React
noch den Spielstand. Eine neue Animation ist eine Datei plus ein Eintrag in
`SOLVE_EFFECTS`. Die Wahl steht im Spielstand (`settings.solveEffect`); eine Auswahl in
der Oberfläche kommt mit dem Skin-Menü.

Drei Animationen sind angelegt:

- **Lichtwelle** (Standard): läuft von der zuletzt gesetzten Brücke aus durch das
  gelöste Netz — Brücke für Brücke, gemessen entlang der Brücken, nicht in Luftlinie.
- **Funkenregen**: jede Insel versprüht nacheinander goldene und blaue Funken.
- **Wellenringe**: Ringe laufen von der letzten Brücke über das Brett.

Funkenregen und Wellenringe sind die ersten Kandidaten zum Freischalten. Alle
Animationen zeichnen mit den Farben des Brett-Themas und passen damit zu künftigen
Skins.

## Geführtes Tutorial statt Regeltext (Dezember 2026)

Im Hauptmenü ersetzt „Tutorial" den Punkt „Spielregeln". Statt eines Textblocks führt
ein kleines, festes Brett in sieben Schritten durch alle Regeln:

1. Ziel des Spiels
2. erste Brücke ziehen — die 1 unten rechts hat nur einen Nachbarn
3. was die Zahl bedeutet, grün und rot
4. Doppelbrücke — die 2 oben rechts hat wegen der Mauer nur einen Nachbarn
5. Mauern
6. verborgene Zahlen
7. das Brett selbst fertig lösen, danach Lösungs-Animation und Abschlusskarte

Das Brett ist so gewählt, dass jede gezeigte Regel an ihrer Stelle _zwingend_ gilt,
und ist eindeutig lösbar. Tests prüfen das mit dem Löser der App, ebenso dass jeder
geführte Zug genau dem entspricht, was die Lösung verlangt — das Tutorial leitet also nie
zu einem Zug an, den man später zurücknehmen muss.

Getrennt vom normalen Spiel: keine Uhr, keine Sterne, keine Statistik, kein
Zwischenstand, und „Hilfe" kostet keine Tipps. Beim Wechsel ins Tutorial wird der
Zwischenstand eines offenen Levels vorher gesichert und das Level abgemeldet — sonst
hätte das Sichern beim Pausieren die Tutorial-Brücken unter der Nummer des Levels
abgelegt. Im Browser geprüft.

Die Seite „Spielregeln" bleibt zum Nachlesen erreichbar, von der Abschlusskarte des
Tutorials aus. Die Führung auf dem Brett (pulsierende Ringe, gestrichelte Ziel-Brücke)
zeichnet der Renderer über ein eigenes `guide`-Feld.

## Designs (Skins), Teil 1: Gerüst und Farbwelten (Dezember 2026)

Noch **nicht** freigegeben und nicht gebaut. Plan und offene Punkte: `ROADMAP.md`.

**Aufbau.** Ein Set liefert ein Aussehen für jede von sechs Gruppen: Oberfläche,
Spielfeld, Inseln, Brücken, Mauern, Animation. Freigeschaltet wird ein Set als Ganzes,
danach ist alles frei mischbar. Im neuen Menüpunkt **„Designs"** hat jede Gruppe einen
Reiter; der Reiter „Sets" hat je Set den Knopf „Ganzes Set anziehen". Oben steht eine
Live-Vorschau mit dem echten Renderer auf einem kleinen Brett, das fertig, zu viel, Tipp,
„?" und Mauer zugleich zeigt. Gesperrte Teile lassen sich in der Vorschau ansehen, mit
Schloss und Fortschritt („60 / 80 Sterne").

- **Katalog** in `src/config/skins.ts`: Kennung, Stufe (`color` / `theme`), benötigte
  Sterne. Es zählen nur Kampagnen-Sterne (Kennungen `easy-0001` usw.), nicht Tagesrätsel
  und Endlos-Modus.
- **Freischaltungen werden berechnet, nicht gespeichert** (`src/core/skins.ts`). Im
  Spielstand steht nur die Wahl je Gruppe (`settings.skins`). Eine gesperrte oder
  unbekannte Wahl wird als „Nachtmeer" angezeigt, ohne die Wahl zu löschen. Das frühere
  Feld `solveEffect` (nie in der Oberfläche wählbar) entfällt beim Einlesen.
- **Brett:** `src/render/theme.ts` setzt das Thema aus den Gruppen zusammen
  (`composeBoardTheme`). Fertig, zu viel, Tipp und „?" kommen in jedem Set aus denselben
  Farben. Neu ist ein weicher Lichtschein auf dem Spielfeld (`backgroundGlow`).
- **Oberfläche:** über das Attribut `data-menu-skin` am `<html>`. Ein Set braucht in
  `index.css` nur Farbton, Buntheit und Nebenfarbton; daraus werden Akzent (`sky`),
  Grautöne (`slate`), Hintergrund, Dialoge und App-Zeichen abgeleitet. Grün, Rot und
  Bernstein bleiben unberührt. Die Vorschaukarten setzen das Attribut auf sich selbst.
- **Animation:** jedes Set hat eine der drei vorhandenen Animationen in eigenen Farben
  (`EFFECT_FOR_SET`).
- **Freischalt-Moment:** Wird mit einem Lösen ein Set frei, zeigt der Ergebnisbildschirm
  „Neues Design frei: Wald" mit Knopf „Ansehen".

**Farbwelten (Stufe 1):** Nachtmeer (0), Glut (10), Wald (25), Amethyst (50),
Gletscher (80), Mondlicht (110), Kirschblüte (150 Sterne). Beschrieben in OKLCH, damit
gleiche Helligkeitswerte in jedem Farbton gleich gut lesbar sind. Bei Glut und Wald sind
die Inselkörper fast neutral, damit eine normale Insel nie wie „zu viel" oder „fertig"
aussieht.

**Geprüft:** `theme.test.ts` misst für jedes Set Kontrast der Ziffern (mindestens 7:1),
Abstand normaler Inseln zu fertig/zu viel, Abstand Brücke zu Tipp und gleiche
Bedeutungsfarben. Weitere Tests für Katalog, Kampagnen-Sterne, Rückfall bei gesperrter
Wahl und das Einlesen alter Spielstände. Im Browser auf sieben Formaten angesehen:
320×568, 360×740, 412×915, Telefon quer 915×412, 600×960, 800×1280, Tablet quer
1280×800, ohne Konsolenfehler. Auf niedrigen Bildschirmen (unter 640 px Höhe) scrollt die
Vorschau mit der Liste, sonst bliebe für die Liste kaum Platz.

Bekannt: Startet die App mit einem anderen Oberflächen-Set als Nachtmeer, zeigt Android
vor dem ersten Bild kurz das Nachtmeer-Blau (Startbildschirm des Systems).

## Designs, Teil 2: erstes Themen-Set „Weltall" (Dezember 2026)

Noch **nicht** freigegeben und nicht gebaut. Frei ab **250 Kampagnen-Sternen**.

- **Grafiken mit PixelLab** (Pixel-Art, 64×64): 6 Sterne, 10 Planeten, 6 Asteroiden und ein
  Nebel-Hintergrund für die Oberfläche, zusammen rund 130 KB, fest in der App unter
  `src/assets/skins/space/`. Aus je 16 Vorschlägen ausgewählt; **rote und grüne Planeten
  und Asteroiden bewusst weggelassen**, weil Rot und Grün auf dem Brett „zu viel" und
  „fertig" bedeuten.
- **Inseln** sind Sterne und Planeten. Welche Insel welches Bild bekommt, folgt fest aus
  ihrer Lage (`variantFor`), sieht also bei jedem Start gleich aus. Die Ziffer steht auf
  einer dunklen Scheibe mit Kontur, damit sie auf hellen Sonnen genauso lesbar ist. Fertig
  und zu viel zeigt ein kräftiger grüner bzw. roter Ring; der Farbenblind-Modus
  (Strichelring, Häkchen) gilt auch hier.
- **Mauern** sind kantige, abgekühlte Asteroiden mit leicht runden Ecken (erst Kometen;
  der Betreiber fand sie unpassend), **Brücken** kühle Lichtstrahlen.
- **Spielfeld:** ein ruhiges, gezeichnetes Sternenfeld statt eines Bildes. Ein erster
  Versuch mit dem Nebelbild auch unter dem Brett lag doppelt und versetzt über dem Bild der
  Oberfläche und war zu unruhig.
- **Oberfläche:** dunkler Nebel als Hintergrund (über die CSS-Variable `--skin-bg-image`),
  Akzent in Violett.
- **Animation „Sternschnuppen"** (`shootingStars.ts`): jede Insel funkelt als
  vierzackiger Stern auf, Sternschnuppen schießen davon.
- Technik: `src/render/art.ts` lädt die Bilder eines Sets einmal und hält sie vor;
  `src/render/skinArt.ts` ordnet die Dateien den Sets zu. Fehlt ein Bild, zeichnet der
  Renderer die normale Form — das Spiel läuft weiter. Ein Test prüft, dass jedes
  Themen-Set Grafiken für Inseln und Mauern hat.

## Designs, Teil 3: vier weitere Themen-Sets (Dezember 2026)

Noch **nicht** freigegeben und nicht gebaut. Gleiches Muster wie Weltall: Inseln und
Mauern als Pixel-Art von PixelLab (je 16 Vorschläge, ausgewählt ohne Rot und Grün),
Hintergrundbild für die Oberfläche, eigene Farben und eigene Animation.

| Set         | Sterne | Inseln                            | Mauern                   | Animation       |
| ----------- | ------ | --------------------------------- | ------------------------ | --------------- |
| Winter      | 400    | Schneekugeln, Schneeflocken       | Eisblöcke                | Schneefall      |
| Unterwasser | 600    | Muscheln, Quallen                 | Felsblöcke mit Seepocken | Luftblasen      |
| Japan       | 850    | Papierlaternen, Wappen und Fächer | Gartensteine             | Blütenblätter   |
| Retro       | 1.100  | Münzen, Edelsteine                | Metallblöcke             | Pixel-Explosion |

- Alle Grafiken zusammen (fünf Themen) rund 0,9 MB, fest in der App.
- **Hintergrund im Spiel abgedunkelt:** Die Bilder (Synthwave-Gitter, Pagode, Baum) waren
  hinter dem Brett zu unruhig. Während Spiel und Tutorial legt `index.css` einen
  dunklen Schleier darüber (später auf alle Unterseiten erweitert, siehe unten).
- **Schriftzug „Bridgelet":** Das „g" wurde unten abgeschnitten (Verlaufsschrift endet
  an der Zeilenbox). `.brand-text` hat jetzt Platz für Unterlängen.
- **Zustandsringe um Grafik-Inseln** (`src/render/rings.ts`): Der grüne/rote Ring lief
  quer durch das Bild, das sah unruhig aus. Jetzt ist das Bild etwas kleiner (2,3 statt
  2,5 Inselradien) und der Ring liegt außen herum. Jedes Thema hat eine eigene Ringform:
  Weltall mit zwei kleinen Monden, Winter mit Eiszacken, Unterwasser wellig, Japan
  doppelt, Retro aus groben Pixeln. Die Farbe bleibt immer die Bedeutungsfarbe; im
  Farbenblind-Modus ist „zu viel" weiter gestrichelt (bei Retro mit Pixellücken).
- **Lesbarkeit auf Bild-Hintergründen** (nach Hinweis des Betreibers: helle Schrift auf
  hellen Bildern schwer lesbar). Nur für Themen-Sets, Farbwelten bleiben unverändert:
  1. Schleier (`data-veil`) auf allen Seiten außer Hauptmenü und Startbild.
  2. Karten und Knöpfe (`.surface`, `.surface-strong`) fast blickdicht in der
     Dialogfarbe des Sets statt Milchglas.
  3. Weicher dunkler Schriftschatten für alle Texte; nicht auf hellen Hauptknöpfen.
     Der Schriftzug „Bridgelet" bekommt stattdessen einen Schatten um die Form, weil ein
     Textschatten durch die durchsichtige Verlaufsschrift scheint.
- Geprüft auf Handy hoch (390×844), Tablet (800×1280) und Handy quer (915×412), ohne
  Konsolenfehler. Alle Prüfungen grün (237 Tests, 600 Rätsel eindeutig, 0 Verletzungen).

## Test am PC für den Betreiber (Dezember 2026)

- `tools/test-am-pc/Bridgelet-Test.bat` (Windows): prüft Git und Node 24, legt beim
  ersten Start eine Testkopie in `%USERPROFILE%\Bridgelet-Test` an, holt den zuletzt
  geänderten `claude/`-Branch (oder einen genannten), installiert Bausteine nur bei
  geändertem `package-lock.json` und startet Vite. Das Spiel öffnet sich als Edge-App-Fenster
  in Handy-, Quer- oder Tablet-Größe, jede Größe mit eigenem Profil. Enter holt die neueste
  Änderung, Vite lädt die Seite selbst neu. Anleitung in `LIESMICH.md` daneben.
  **Unter Windows nicht ausprobiert** (im Container gibt es kein Windows).
- **Test-Menü** (`src/ui/dev/DevPanel.tsx`): Knopf „Test" am linken Rand, nur hinter
  `import.meta.env.DEV`, im Store-Build nachweislich nicht enthalten. Alles freischalten,
  Sterne auf 0, Rätsel fast lösen, jedes Design mit einem Tipp, Spielstand löschen.
  Dafür neue Store-Aktion `devSetCampaignStars`.

**Behoben:** Das Spiel lud im Testfenster alle paar Sekunden neu. Ursache: Das
Edge-Profil (`.browser-*`) liegt im Projektordner, und Vite lädt die Seite bei jeder
neuen HTML-Datei dort neu (Edge legt laufend Cache-Dateien an). Der Ordner ist jetzt in
`vite.config.ts` (`server.watch.ignored`) und `.gitignore` ausgenommen. Nachgestellt:
vorher 7 Ladevorgänge in 9 Sekunden, nachher 1.

## Designs, Teil 4: Probe-Design per Video und scrollbare Reiter (Dezember 2026)

- **Themen-Design ausprobieren:** Karte oben im Reiter „Sets". Nach einem vollständig
  angesehenen Werbevideo zieht `startSkinTrial` ein zufälliges, noch gesperrtes
  Themen-Set für 3 Stunden ganz an (`SKIN_TRIAL` in `src/config/skins.ts`); nie zweimal
  hintereinander dasselbe. Die Wahl von vorher steht in `save.skinTrial.previous`, und
  `effectiveSkins` fällt nach Ablauf darauf zurück, ohne Neustart (`useSkinTrial`
  zeichnet beim Ablauf neu). Während der Probe lässt sich das Set auch teilweise
  anziehen; es trägt das Schild „Probe". Sind alle Themen frei, verschwindet die Karte.
- Uhr zurückstellen hilft nicht (`effectiveNow`); ein gespeichertes Ende weiter als
  3 Stunden in der Zukunft wird beim Laden gekürzt. Neues Spielstand-Feld `skinTrial`,
  Feld für Feld gelesen, mit Test.
- Mit `adsRemoved` gibt es das Probe-Design ohne Video. Abgebrochenes Video: nichts
  passiert.
- **Reiter scrollen am PC:** Das Mausrad dreht die Reiterzeile seitwärts, Ziehen mit
  gedrückter Maus geht auch, der gewählte Reiter rückt ins Bild, weiche Kanten zeigen,
  dass es weitergeht. Am Handy wie bisher wischen.

## Designs, Teil 5: Serien, Erfolge, Einzelteile, Kapitel (Dezember 2026)

Vom Betreiber ausgewählt („1, 5 und 8"): Tagesrätsel-Serien schalten Sets frei, Erfolge
schalten Einzelteile und bei schweren Zielen ganze Sets frei, komplette Kapitel geben
besondere Einzelteile.

- **Freischalt-Modell** (`config/skins.ts`): Jedes Set hat statt einer Sternzahl eine
  Bedingung `unlock` — Sterne, Serie, Erfolg, Kapitel (auch „mit 3 Sternen"), irgendein
  Kapitel perfekt, alle Kapitel. Einzelteile (`tier: 'item'`) gehören nur zu ihren
  `groups`. Freischaltungen werden weiter aus dem Spielstand **berechnet**, nie
  gespeichert (`core/skins.ts`, `unlockContext`).
- **Serien:** 3 Tage Herbst, 7 Märchenwald, 14 Cyber-Stadt (statt Nordlicht, Wunsch des
  Betreibers), 30 Sternbilder, 100 Gold. Gezählt wird die längste Tagesrätsel-Serie.
- **38 Erfolge** (`config/achievements.ts`, Zähler in `core/achievements.ts`): gelöste
  Rätsel, ohne Tipp, Experten ohne Tipp, 3 Sterne, Bestzeiten je Kapitel, gebaute
  Brücken, Tage in Folge, Spieltage, Tagesrätsel, Endlos, getragene Designs, Tutorial.
  Neue Seite „Erfolge" im Menü, Hinweis „Neuer Erfolg" nach dem Lösen.
- **Neue Zähler im Spielstand** (`progress`): Brücken, saubere/perfekte Lösungen,
  Spieltage und -serie, Tutorial, getragene Designs. Alte Stände werden beim Laden aus den
  vorhandenen Leveldaten **nachgerechnet**, damit niemand bei null anfängt; Test in
  `saveSchema.test.ts`.
- **14 neue Sets mit Grafiken** (PixelLab, je zwei Inselarten, Mauern, Hintergrund):
  Herbst, Märchenwald, Cyber-Stadt, Sternbilder, Gold, Piraten, Steampunk, Kristallhöhle,
  Tiefsee-Leuchten, Vulkan, Altes Ägypten, Wüste, Nordlicht, Süßigkeiten.
- **Einzelteile:** 9 Inselarten (Würfel, Lebkuchen, Uhren, Tierköpfe, Sonnenblumen,
  Billard, Schnecken, Mini-Erden, Kompass), 6 Mauern (Bücher, Heu, Kiste, Tresor,
  Diamant, Goldbarren), 8 Brückenarten (`render/bridgeStyles.ts`: Seil, Lichtpunkte,
  Regenbogen, Blitz, Ketten, Lava, Planken, Gold), 5 Spielfeld-Muster
  (`render/boardPatterns.ts`: Karopapier, Tafel, Holztisch, Bauplan, Sternenkarte),
  7 Animationen (Konfetti, Schmetterlinge, Herzen, Musiknoten, Münzregen, Raketen,
  Feuerwerk) und die Oberfläche „Goldrahmen". Dazu Set-Animationen Herbstlaub,
  Glühwürmchen, Sternbild, Dampf, Glut, Sandwirbel (`effects/particles.ts` als Baukasten).
- **Lesbarkeit:** Tipp und Vorschau bleiben in jeder Brückenart einfache Linien. Der
  Lesbarkeitstest hat Seil, Planken und Ketten zu nah am Bernstein des Tipps gefunden —
  sie sind jetzt heller und blasser. Keine roten oder grünen Grafiken ausgewählt.
- **Bewusst anders als vorgeschlagen:** Die helle „Papier"-Oberfläche fehlt (die App ist
  durchgehend dunkel gebaut). Der „goldene Ring" für Kapitel Experte ist die Goldbrücke,
  die „glänzende Variante" für ein perfektes Kapitel die Goldbarren-Mauer.

## Designs: Markierung „Neu" und Filter (Dezember 2026)

- Frisch freigeschaltete Designs tragen das Schild „Neu"; Reiter mit solchen Designs und
  der Menüpunkt „Designs" bekommen einen Punkt. Die Markierung verschwindet beim
  Antippen des Designs (oder „Ganzes Set anziehen"). Ein Probe-Design zählt nicht.
- Gespeichert wird, was schon angesehen ist (`skinsSeen`). Fehlt das Feld (alter Stand
  oder neuer Spieler), gilt beim Start alles schon Freie als gesehen — sonst stünde nach
  dem Update überall „Neu".
- Häkchen „Nur freigeschaltete zeigen" in jedem Reiter, gespeichert in
  `settings.skinsOwnedOnly`. Beide Felder mit Test in `saveSchema.test.ts`.

## Vorbereitung Release 1.1.0 (Dezember 2026)

- Betreiber hat das Update am PC getestet und freigegeben. Kauf „Werbung entfernen"
  bleibt draußen (eigenes Update).
- Probe-Design per Video: jedes noch gesperrte ganze Set außer Farbwelten, künftige
  ganze Sets automatisch (`SKIN_TRIAL.excludedTiers`, `isTrialSet`).
- Store-Bilder neu, mit neuem Bild „Über 60 Designs freispielen" (jetzt 8 je Format).
  Gezeigt wird das Set „Nordlicht" (Wahl des Betreibers; `--design=` wählt ein anderes).
  Das Test-Menü der Entwicklerversion wird dabei ausgeblendet (`data-dev-panel`).
- Codex-Befund behoben: Ein zweites Probe-Design nach Ablauf des ersten merkte sich
  das abgelaufene Probe-Set als „vorher" — nach dem zweiten fiel man auf Nachtmeer
  zurück. Jetzt gilt die tatsächlich angezeigte Wahl (Test in `skins.test.ts`).
- Store-Texte: Abschnitt „Designs und Erfolge", Text „Neuigkeiten in 1.1.0" (de/en).
  Die veraltete Zeile „Dunkles und helles Erscheinungsbild" ist ersetzt — das helle
  Thema gibt es seit Langem nicht mehr.
- Neue englische Vorstellungsgrafik `store/feature-graphic-en.png` (1024×500): Text
  links, rechts ein Ausschnitt aus dem Spielfeld im Nordlicht-Design. Erzeugt mit
  `node scripts/feature-graphic.mjs en` (oder `de`), braucht `CHROMIUM_PATH` im Container
  und das vorher erzeugte Store-Bild „designs". Die alte deutsche Grafik
  `store/feature-graphic.png` bleibt unverändert.

## Notfall-Version 1.1.1 (11.12.2026)

- **1.1.0 (versionCode 5) stürzte auf echten Handys sofort beim Start ab**, noch vor dem
  Startbild („Bridgelet wurde beendet"). Die Play Console hatte noch keine Absturzdaten.
- Ursache liegt im Unterbau, nicht im Spiel: Ein Absturz in der ersten Millisekunde
  passiert, bevor die Web-Oberfläche lädt. Für 1.1.0 war der ganze Handy-Unterbau neu
  (Capacitor 9, AdMob-Plugin 9 mit Googles „Next-Gen"-Werbe-SDK und dem Zusatzpaket
  `io.github.webview-native-ui:engine` samt nativer Bibliothek, AGP 9, SDK 37) und
  wurde nie auf einem echten Gerät gestartet. Lokale Prüfung des Builds: alle Klassen
  aus dem Manifest vorhanden, Themes intakt, AdMob-App-ID gesetzt — der genaue Grund
  bleibt offen, bis ein Absturzprotokoll vorliegt.
- **Lösung für 1.1.1:** `android/` wieder auf den Stand von 1.0.2 (Commit `882fd31`),
  Capacitor-Pakete fest auf dieselben Versionen wie damals (`8.5.0`, AdMob `8.1.0`,
  ohne `^`, damit nichts von selbst nachrückt). Web-Code und alle Neuerungen (Designs,
  Erfolge, Probe-Video, Markierung „Neu") bleiben; der Werbe-Code in `src/services/` ist
  seit 1.0.2 unverändert. Übrige Werkzeug-Updates (Node 24, ESLint 10, Vitest 5) bleiben.
- Damit läuft die App wieder ab Android 7 (minSdk 24), targetSdk 36.
- Geprüft: Lint, Typecheck, 517 Tests, Web-Build, lokaler Release-Build (APK und AAB);
  im APK kein Next-Gen-SDK und keine native Bibliothek mehr, klassisches
  `play-services-ads` wie in 1.0.2.
- Neues Werkzeug `tools/test-am-pc/Absturz-auslesen.bat`: liest den Absturzgrund per
  USB vom Handy aus (lädt Googles `adb` beim ersten Start).
- Lehre: **Jede Änderung am Unterbau vor dem Release im internen Test auf einem echten
  Handy starten.**

## Bekannte Probleme und Anmerkungen

- Gerätetests (Touch-Gefühl, 60 fps, echte Ads) sind in der Entwicklungsumgebung nicht
  möglich. Der Android-Build selbst geht inzwischen auch lokal (SDK nachinstalliert, siehe
  `CLAUDE.md` und Abschnitt „Bibliotheken auf Capacitor 9"); anfangs lief er nur über den
  GitHub-Actions-Workflow.
  **Erledigt am 20.08.2026:** Der Release-Workflow ist erstmals durchgelaufen (Lauf 1,
  Version 1.0.0, versionCode 1). Gradle-Build erfolgreich in 3 min 15 s, AAB 6,5 MB, und
  `keytool -printcert` bestätigt die Signatur mit dem Release-Schlüssel statt mit dem
  Debug-Schlüssel. Am selben Tag lief eine Debug-APK auf einem echten Gerät: Bedienung,
  Darstellung und Ablauf ohne Beanstandung, Einwilligungsdialog direkt beim ersten Start,
  Banner geladen, belohntes Video angesehen und Tipps gutgeschrieben. Damit ist die Kette
  Einwilligung → Anzeigenanfrage → Banner → belohntes Video → Gutschrift nachgewiesen.

  Offen bleibt allein die **eigene** DSGVO-Nachricht: UMP lädt die Konfiguration anhand
  der App-ID aus dem Manifest, und im Debug-Build steht dort Googles Test-App-ID. Der
  gesehene Dialog belegt den Ablauf, nicht die eigene veröffentlichte Nachricht.

- **Schwierigkeitsstufe „Schwer" neu definiert.** Die geplante Klasse „braucht
  Zusammenhangsschlüsse, aber keinen Widerspruchsbeweis" ist in der Messung praktisch
  leer geblieben. „Mittel" und „Schwer" unterscheiden sich jetzt über die Anzahl der
  fortgeschrittenen Schlüsse statt über deren Art. Begründung in `PLAN.md`, Abschnitt 4.4.
- **Stufe 3 bleibt auch mit der neuen Paritätsregel D8 fast leer.** D6 und D8 setzen beide
  eine Engstelle im Möglichkeitsgraphen voraus; über 600 Bretter hinweg entschied D8
  zwei Mal, D6 elf Mal. Der Versuch, solche Engstellen über die Wachstumsstrategie des
  Generators zu erzwingen (`growthRecency`), hat das nur unwesentlich verschoben. Beide
  Regeln bleiben im Solver, weil sie korrekt sind und dort, wo sie greifen, einen guten
  Tipp liefern — als eigene Schwierigkeitsstufe taugen sie nicht.
- Ein Tipp nennt immer die bewiesene **Untergrenze** einer Kante. Steht in der Lösung eine
  Doppelbrücke, die Deduktion beweist aber zunächst nur eine, dann nennt der Tipp eine
  Brücke. Das ist beabsichtigt: ein Tipp deckt nie mehr auf, als an dieser Stelle
  tatsächlich bewiesen ist.

## Entscheidungen, die beim Betreiber liegen

- Marken- und Namensprüfung für „Bridgelet" vor dem Play-Upload (ich leiste keine
  Rechtsberatung).
- AdMob-Konto: echte App-ID, Ad-Unit-IDs und die GDPR-Nachricht in der AdMob-Konsole.
  Ohne konfigurierte Nachricht liefert `showConsentForm()` nichts.
- Play Console: Datenschutzerklärung veröffentlichen, Data-Safety- und
  Content-Rating-Angaben verantworten. Ich liefere ausgefüllte Vorlagen.
- Release-Keystore erzeugen und als GitHub-Secret hinterlegen.
