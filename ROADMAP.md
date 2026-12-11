# ROADMAP — Bridgelet

Hier stehen beschlossene Ideen für kommende Updates, **bevor** sie umgesetzt werden.
Was hier steht, ist abgestimmt, aber noch nicht gebaut. Stand der Umsetzung: `PROGRESS.md`.

**Arbeitsweise (vom Betreiber festgelegt):** Neue Versionen werden erst gebaut, wenn der
Betreiber die Änderungen gesehen und freigegeben hat. Vorher: Screenshots oder
Beschreibung zeigen, nachfragen, dann bauen.

---

## Update 2 — „das große Update"

Arbeitstitel. Zwei Teile, **in dieser Reihenfolge**:

1. **Technik:** Bibliotheken aktualisieren
2. **Inhalt:** Skin-System mit Freischaltungen, Werbevideo-Skins und Kauf
   „Werbung entfernen" — Skins ✅ fertig für 1.1.0; der Kauf ist auf ein späteres Update
   verschoben (Entscheidung des Betreibers, Dezember 2026)

Die Reihenfolge ist Absicht: Ein Bibliotheks-Update kann Kleinigkeiten verschieben. Das
soll getrennt vom neuen Feature sichtbar und prüfbar sein.

---

### Teil 1 — Bibliotheken aktualisieren — ⚠️ zurückgenommen (11.12.2026)

1.1.0 mit Capacitor 9 stürzte auf echten Handys sofort beim Start ab. Für 1.1.1 läuft
wieder der Unterbau von 1.0.2 (Capacitor 8, AdMob-Plugin 8.1.0, minSdk 24, targetSdk 36).
Neuer Versuch, wenn Zeit ist:

1. Auf einem eigenen Branch Capacitor 9 wieder einspielen (Commit `42009ce` als Vorlage).
2. Absturzgrund per `tools/test-am-pc/Absturz-auslesen.bat` auf dem Handy auslesen.
   Hauptverdacht: AdMob-Plugin 9 (neues „Next-Gen"-Werbe-SDK und das Zusatzpaket
   `io.github.webview-native-ui:engine` mit eigener nativer Bibliothek, eingebunden mit
   offenem Versionsbereich `[1.2.0,2.0.0)`).
3. Erst nach erfolgreichem Start auf einem echten Handy (interner Test) veröffentlichen.

Damaliger Stand und Begründungen: `PROGRESS.md`, Abschnitt „Bibliotheken auf Capacitor 9".

Vor dem Release auf einem echten Gerät prüfen: Einwilligungsdialog, Banner (auch nach
Neustart, und ob er die Navigationsleiste freilässt), belohntes Video, Spielstand bleibt
erhalten, Darstellung an Kamera-Aussparung und Statusleiste.

---

### Teil 2 — Skins

#### Grundidee

Sterne sammeln schaltet Designs frei. Bisher haben Sterne keinen Zweck außer der Anzeige
— mit Designs bekommen sie einen.

**Vom Betreiber festgelegt (Dezember 2026):**

- Designs kommen als **Sets**. Jedes Set gestaltet **alles**: Oberfläche (Hauptmenü und
  alle Bildschirme), Spielfeld, Inseln, Brücken, Mauern und die Lösungs-Animation.
- Alle Teile eines Sets haben **dieselbe Freischaltbedingung**.
- Jede Gruppe hat ein **eigenes Auswahlmenü**, alles ist frei mischbar (z. B. Inseln aus
  „Weltall", Brücken aus „Glut").
- Jedes Set hat einen Knopf **„Ganzes Set anziehen"**.
- **Zwei Stufen:**
  1. **Farbwelten** — schnell frei, gleiche Formen, andere Farben (Rot, Grün, …).
     ✅ Gerüst und sechs Farbwelten umgesetzt, siehe `PROGRESS.md`.
  2. **Themen** — später frei, mit eigenen Grafiken (PixelLab, Pixel-Art).
     ✅ **Weltall** (250 Sterne), **Winter** (400), **Unterwasser** (600), **Japan** (850)
     und **Retro** (1.100) umgesetzt, siehe `PROGRESS.md`.
  3. **Serien, Erfolge, Einzelteile, Kapitel** — ✅ umgesetzt (Dezember 2026): 14 weitere
     Sets, 38 Erfolge, 36 Einzelteile, siehe `PROGRESS.md`, „Designs, Teil 5".
- Muss auf allen Handy- und Tablet-Formaten funktionieren, hoch und quer.

#### Noch offen für die Themen-Sets

- Alle fünf Themen-Sets vom Betreiber freigeben lassen
- Grafiken bleiben offline in der App; Größe im Blick behalten (fünf Themen zusammen
  rund 0,9 MB)

#### Feste Regel: Lesbarkeit geht vor

Kein Skin darf das Spiel schwerer lesbar machen. In **jedem** Skin müssen klar
erkennbar bleiben:

- „fertig" und „zu viele Brücken"
- der Tipp-Hinweis
- die „?"-Inseln
- der Farbenblind-Modus (Häkchen, gestrichelter Rand) muss mit jedem Skin funktionieren

Ein Skin ändert das Aussehen, nie die Bedeutung. Am besten pro Skin automatisch geprüft,
z. B. über Kontrastwerte.

#### Freischaltung über Sterne

- **Es zählen nur Sterne aus der Kampagne.** Endlos-Modus und Tagesrätsel speichern
  zwar ebenfalls Sterne, zählen aber **nicht** mit. Begründung: Der Endlos-Modus liefert
  unbegrenzt viele Rätsel, das System wäre sonst an einem Nachmittag durchgespielt.
- Obergrenze je Schwierigkeitsgrad: 150 Level × 3 Sterne = **450 Sterne**, insgesamt
  **1.800**.
- Sterne sinken nie (gespeichert wird der Bestwert). Freigeschaltetes geht also nie
  verloren.
- **Bestehende Spieler:** Ihre bisherigen Sterne zählen sofort. Wer schon viel gespielt
  hat, bekommt beim Update gleich ein paar Skins.

Arten von Bedingungen, als Ideenpool:

- **Sterne pro Stufe:** z. B. 50 / 100 / 200 / 300 / 450 in Einfach, Mittel, Schwer,
  Experte
- **Sterne in allen Stufen:** z. B. je 50 in jeder Stufe
- **Sterne gesamt:** z. B. 250 / 500 / 1.000 / 1.800
- **Perfekte Level:** z. B. 25 Level mit drei Sternen in Experte
- **Stufe abgeschlossen:** alle 150 Level einer Stufe gelöst
- **Ohne Hilfe:** z. B. 20 Rätsel am Stück ohne Tipp
- **Geschwindigkeit:** z. B. ein schweres Rätsel unter 3 Minuten

#### Freischaltung über Tagesrätsel

Sterne aus Tagesrätseln zählen nicht (siehe oben). Stattdessen gibt es **eigene Skins mit
Bedingungen rund um die Tagesrätsel**, z. B.:

- 3 Tagesrätsel in Folge, dann 7, 14, 30, 100 …
- (denkbar) eine Gesamtzahl gelöster Tagesrätsel

#### Werbevideo: Design-Set für 3 Stunden

✅ Umgesetzt (Entscheidung des Betreibers, ersetzt den früheren Plan mit täglichen
24-Stunden-Skins je Kategorie), siehe `PROGRESS.md`:

- Ein Knopf im Design-Menü: Video ansehen → ein **zufälliges, noch gesperrtes ganzes
  Set** ist **3 Stunden** lang ganz angezogen. Zur Auswahl steht jedes ganze Set außer
  den Farbwelten: Themen, Serien- und Erfolgs-Sets, und künftige ganze Sets automatisch
  (Wunsch des Betreibers, Dezember 2026). Einzelteile nicht.
- Danach fällt jede Gruppe auf die Wahl von vorher zurück.
- Eigenes Angebot, zählt nicht zum Tageslimit der Tipp-Videos. Ein neues Video gibt es
  erst, wenn die 3 Stunden um sind.

#### Kauf „Werbung entfernen" — verschoben, nicht in 1.1.0

Vom Betreiber zurückgestellt (Dezember 2026): 1.1.0 erscheint ohne Kauf. Der Plan unten
bleibt für ein eigenes Update.

- Entfernt **die gesamte Werbung.**
- Die **24-Stunden-Skins gibt es dann ohne Video**, ein Tipp genügt.
- **Tipps: alles wie vorher, nur ohne Video.** „Tipps aufladen" schreibt die Tipps
  sofort gut. Menge und Tageslimit bleiben gleich (heute: 3 Tipps pro Aufladen,
  höchstens 5-mal am Tag, `ADS.maxRewardedPerDay`). Auch die 2 Gratis-Tipps pro Tag
  bleiben unverändert.
- Im Code ist das Kennzeichen `adsRemoved` schon vorbereitet und wird vom Banner
  beachtet. Es fehlt der eigentliche Kauf.

Was der Kauf zusätzlich verlangt:

- **Google Play Billing** als neue Abhängigkeit
- **Händlerkonto** in der Play Console (Steuer- und Bankdaten des Betreibers)
- **Kauf wiederherstellen** nach Neuinstallation oder auf einem neuen Gerät
- **Datensicherheit** in der Play Console und **Datenschutzerklärung** anpassen
  (Käufe kommen hinzu)

#### Skin-Menü und Spielgefühl

- ✅ Reiter: Sets, Oberfläche, Spielfeld, Inseln, Brücken, Mauern, Animation
- ✅ Gesperrte Skins mit Schloss, Bedingung und Fortschrittsbalken („60 / 80 Sterne")
- ✅ **Live-Vorschau** auf einem kleinen Beispielfeld vor der Auswahl
- ✅ **Freischalt-Moment** auf dem Ergebnisbildschirm: „Neues Design frei: Wald" mit
  Knopf „Ansehen"
- ✅ Karte „Themen-Design ausprobieren" (Video, 3 Stunden)

#### Technische Leitplanken

- **Bedingungen als Tabelle in der Konfiguration**, nicht als Einzelfälle im Code. Ein
  neuer Skin samt Bedingung kostet später eine Zeile.
- **Freischaltungen werden aus den Sternen berechnet, nicht gespeichert.** Gespeichert
  werden nur die Auswahl je Kategorie und die laufenden 24-Stunden-Skins. Alte
  Spielstände funktionieren unverändert, niemand verliert Fortschritt.
- Neue Felder im Spielstand nach dem bewährten Muster: fehlt ein Feld, gilt der
  Standardwert.

#### Noch offen — bei der Umsetzung klären

- Genaue Anzahl der Skins und konkrete Themen
- Preis des Kaufs
- Gilt der Kauf auch für bereits gekaufte Geräte desselben Google-Kontos? (Standard bei
  Play Billing: ja, über „Kauf wiederherstellen".)

---

## Später, noch nicht eingeplant

Aus dem Feedback der Tester und dem Brainstorming, für eines der nächsten Updates:

- ~~Geführte erste Runde für neue Spieler~~ — umgesetzt als Tutorial (Dezember 2026)
- Googles Bewertungs-Dialog nach einem gelungenen Rätsel
- Erfolge, Wochen-Herausforderung, Zeit-Modus
- Erinnerung an die Tagesserie per Benachrichtigung
- ~~Animation beim Lösen~~ — umgesetzt, austauschbar für spätere Freischaltungen
  (Dezember 2026)
