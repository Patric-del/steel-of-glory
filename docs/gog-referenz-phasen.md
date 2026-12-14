# GoG-Referenz: Umsetzung in Phasen (Stand 13.12.2026)

Grundlage ist Patrics Referenzanalyse aus zwei GoG-Bildschirmaufnahmen (7:38 Min.). Die festen Regeln bleiben unverändert:
- Gebäude max. 26, Stufen 27–30 gesperrt; Truppen T1–T9, T10–T20 gesperrt; Rebellen bis T10
- Grenzland-Start ab 196 Feldern
- Werkstatt mit Wartezeit und Beschleunigern
- Deckel 50 % (Tempo) und 60 % (Produktion)
- Migration v8 → v9, Grafik-Schalter, Querformat mit `--sa-*`

## Phase 1 – Analyse, Datensicherung, Kamera

**Vorgefunden im Code**
- Eine Datei `game/prototype.html` (Canvas plus DOM-HUD) in einer WebView (`App.tsx`).
- Drei Kamera-Modi:
  - Stadt-Innenansicht (`ci*`, eigenes `ciClamp`/`ciStep` mit Trägheit)
  - klassische Stadt
  - Weltkarte
- Eingabe über Pointer-Events auf dem Canvas.
- Pinch zoomte um die **Bildschirmmitte** statt um den Fingermittelpunkt.
- Nach einem Pinch blieb der verbliebene Finger „tot“.
- Trägheit gab es nur in der Stadt-Innenansicht. Die Weltkarte stoppte hart und hatte harte Ränder.
- Migration v3 → … → v9 in `load()`. Vor der Migration gab es **keine** Sicherung des alten Stands, Konflikte wurden nicht protokolliert.

**Umgesetzt (getestet)**
- Pinch zoomt um den Fingermittelpunkt und verschiebt dabei mit. Getestet: Drift des Weltpunkts unter den Fingern 0,00 in Stadt und Weltkarte.
- Nach dem Pinch zieht der verbleibende Finger nahtlos weiter, ohne einen Tipp auszulösen (getestet).
- Zeitbasierte Trägheit gilt jetzt auch für Weltkarte und klassische Stadt (getestet). Sie ist unabhängig von der Bildrate.
- Weiche Kartengrenzen auf der Weltkarte: 70 px Überstand beim Ziehen, danach Zurückfedern.
- Tippen, Ziehen und Zoomen sind getrennt:
  - Ein Tipp zählt nur bei weniger als 8 px Bewegung.
  - Nach einem Pinch wird kein Tipp ausgelöst.
  - Menüs liegen als DOM-Ebene über dem Canvas und bewegen die Karte nicht.
- Kameraposition: Öffnen und Schließen von Fenstern verändert die Kamera nicht. Bewusste Ausnahme: Das Antippen eines Gebäudes zentriert es, wie bei GoG.
- **Datensicherung:** Vor jeder Versions-Migration wird der alte Stand unverändert als `localStorage[KEY+'_backup_v<alt>']` abgelegt und nie überschrieben. Getestet: v8-Stand mit HQ 30 / Panzer T12 bleibt in der Sicherung erhalten.
- **Migrationsprotokoll:** `S.migLog` speichert jede Migration mit Zeitpunkt und Konflikten, z. B. „Gebäude hq: Stufe 30 → 26“, „Truppe tank: T12 → T9“. Es werden keine Daten gelöscht oder zurückgesetzt.

**Offen**
- 60-FPS-Messung auf echten Geräten. Im Browser gibt es kein Ruckeln; eine FPS-Anzeige fürs Handy kommt in Phase 5.

## Phase 2 – HUD, Menü-Stapel, Safe Areas, zentrales Feedback

**Vorgefunden**
- Vier Fensterarten: Vollbild-Menü `#gog`, Panel `#panel`, Seitenblatt `#sheet`, Beschleuniger-Fenster `#spov`.
- Es gab keinen Verlauf: Ein Menü aus einem Menü heraus ersetzte das vorherige, und Schließen führte immer ganz zurück zur Stadt.
- Android-Zurück war nicht belegt.
- Meldungen (`toast`) hatten keine Arten, konnten doppelt erscheinen und sich unbegrenzt stapeln.
- Es gab keinen Schutz gegen Doppeltipps.

**Umgesetzt (getestet)**
- **Drei Ebenen:**
  - Ebene 1: Spielwelt und HUD
  - Ebene 2: Vollbild-Menüs mit Verlauf (`gogHist`, bis zu 8 Schritte, Scroll-Position bleibt erhalten). Der Kopf-Knopf zeigt „‹“ (eine Ebene zurück), solange es einen Verlauf gibt, sonst „✕“. Getestet: Armee → Kaserne → ‹ → Armee → ✕.
  - Ebene 3: Dialoge, Blätter, Beschleuniger
- **`sogBack()`** schließt immer nur die oberste Ebene: Beschleuniger → Blatt → Panel → Menü (eine Ebene zurück) → Gebäudeauswahl → Weltkarte zurück zur Stadt. Getestet.
- **Android-Zurück-Taste** in `App.tsx`: Sie ruft `sogBack()` auf und beendet die App nicht mehr versehentlich.
- **Zentrales Feedback** über `toast(text, art)`:
  - Arten: Fehler/Voraussetzung (rot), Macht (grün), Erfolg (gold), Info (blau). Die Art wird aus dem Text erkannt.
  - Dieselbe Meldung wird innerhalb von 1,5 s nicht doppelt gezeigt.
  - Höchstens 3 Meldungen gleichzeitig, die älteste geht zuerst.
  - Die Meldungen sitzen unter der oberen Leiste (Safe Area), die Bildschirmmitte bleibt frei.
- **Doppeltipp-Schutz:** Derselbe Aktions-Knopf (Kaufen, Bauen, Abholen, Ring-Menü, Truhen) löst innerhalb von 350 ms nur einmal aus. +/-‑Regler sind ausgenommen.
- **Safe Areas:** Der Querformat-Check (19 Ansichten × 4 Geräte) läuft ohne neue Befunde.

**Offen (bewusst später)**
- iOS-Wischgeste „zurück“: Die WebView kennt keinen Verlauf, also nicht nötig.
- Eine einheitliche Animations-Warteschlange für große Belohnungsfenster folgt in Phase 3/4.

## Phase 3 – Timer, Beschleuniger, Ausbildung, Werkstatt, fehlende Motive

**Vorgefunden**
- Es gibt 7 Auftragsarten mit absoluten Zeitpunkten (`start`/`end` in ms): Bau `S.bq[]`, Ausbildung `S.tq`, Forschung `S.rq`, Heilung `S.healq`, Beförderung `S.pq`, Zeppelin `S.zq` und Werkstatt `S.gq`. Damit sind sie im Grundsatz neustartsicher.
- Abschluss in `tick()`: Der Auftrag wird gutgeschrieben und dann geleert.
- Es fehlte:
  - eine Prüfung ungültiger Zeiten (fehlend, Ende vor Start, Uhr zurückgestellt)
  - ein Schutz gegen erneute Gutschrift desselben Auftrags, falls ein alter Stand wieder geladen wird
- Bei der Ausbildung zeigte die Anzeige die Dauer **ohne** Ausbildungstempo-Bonus, der Auftrag rechnete mit Bonus: Anzeige und Wirklichkeit wichen ab.
- Der Mengen-Regler baute bei jeder Bewegung die ganze Ansicht neu. Auf dem Handy springt der Regler dabei unter dem Finger weg.
- Die Machtanzeige fehlte.
- Beschleuniger (`useSpeed`, `spQueue`, `SPD.fit`) sind zentral und decken alle 7 Arten ab, die Werkstatt eingeschlossen.

**Umgesetzt (getestet)**
- **`timerAudit`** läuft beim Start und bei jeder Rückkehr in die App. Es repariert:
  - fehlende oder ungültige Zeiten
  - Ende vor Start
  - Startzeiten in der Zukunft (Uhr zurückgestellt): Der Auftrag wird verschoben, die Restdauer bleibt erhalten.

  Es wird nichts gelöscht, alles landet im Protokoll `S.tlog`. Getestet mit 4 Fehlerfällen.
- **`qOnce`-Abschlussregister:** Derselbe Auftrag (Art + Schlüssel + Endzeit) wird nie zweimal gutgeschrieben. Getestet: erster Abschluss +7, derselbe Auftrag erneut +0.
- Abschlüsse sind zusätzlich gedeckelt: Gebäude ≤ 26, Truppen-Stufe ≤ T9, Forschung ≤ Maximum, Ausrüstung ≤ 26. Werte sinken nie.
- **`timers()`** liefert alle laufenden Aufträge als eine Liste, als Grundlage für Anzeigen in Phase 4/5.
- **Ausbildung:**
  - Eine Formel `trainSec` gilt für Anzeige und Auftrag (getestet: Anzeige = Auftrag).
  - Der Regler aktualisiert Kosten, Dauer und Machtzuwachs live, ohne Neuaufbau (getestet: dasselbe Regler-Element bleibt erhalten).
  - −/+ Knöpfe, MAX (bezahlbare Höchstmenge je Auftrag), Bestand.
  - Fehlende Rohstoffe lassen sich mit Gold zahlen (getestet).
- **Werkstatt:** Die Wartezeit läuft (Stufe 1 = 2 Min. bei echtem Tempo), Beschleuniger und Gold wirken. Die Wirkung im Spiel ist getestet, z. B. Marschstiefel St. 1 → Marschtempo +0,6 %.
- **Fehlende Motive (22):** Für jedes gibt es einen Slot mit Pfad, Bild-Prompt und Ersatzbild:
  - Schon vorhanden aus V3: `city.mortar` und `city.workshop` je T1–T4 (8), `zep.bomb`, `zep.hull`, `zep.eng` (3).
  - Neu im Paket `art/phase3/manifest.json` (11): `icon_gear_helm/boots/weapon/vest`, `icon_chest_closed/open/empty`, `classic_hangar/artpos/mortar/workshop`.
  - Der Build erkennt neu abgelegte Dateien selbst, auch wenn das Manifest noch „fehlt“ sagt. Getestet: Testbild abgelegt → nach dem Build sofort im Spiel, ohne Bild der Ersatz.
  - Ausrüstungs- und Truhen-Symbole sowie Klassik-Bilder werden über `arAny`/`arImgOr` unabhängig vom Grafik-Schalter genutzt.

**Offen**
- Im Abschlussregister werden die letzten 80 Abschlüsse gespeichert. Wird ein deutlich älterer Cloud-Stand geladen, greift die Sperre nicht für Aufträge, die vor diesen 80 lagen.
- Eine eigene Warteschlange für mehrere Ausbildungen gleichzeitig (GoG-Premium) gibt es nicht. Es bleibt bei einem Auftrag je Kaserne.

## Nächste Phasen (noch nicht begonnen)
- **Phase 4:** Forschungswirkung prüfen, Offiziere Patric/Jussi, Zeppelin-Komponenten, Kampfberechnung, Post-Kategorien.
- **Phase 5:** Umgebungsanimationen mit Culling, Performance.
- **Phase 6:** Regressionstests und mobile Abnahme-Checkliste (0/23).

## Schritt „Konto, Zeit, Fortschritt“ + Weltkarte (14.12.2026)

**Grundsätze umgesetzt (getestet)**
- **UTC für alle:**
  - Tageswechsel um 00:00 UTC (`today()`/`dayStr()` über `toISOString`). Das betrifft Tagesaufgaben, Login, VIP-Serie und Geschenk-Tage.
  - Die Tagesaufgaben zeigen die Zeit bis zum Reset.
  - Kampfberichte zeigen Uhrzeit mit „UTC“.
  - Alte Tagesangaben (Gerätezeit, ohne führende Null) werden beim Laden ins UTC-Format gebracht, damit Serien nicht reißen.
  - Timer laufen weiter über absolute Zeitpunkte (siehe Phase 3).
- **Ein Fortschritt pro Konto, nur vorwärts:**
  - `fwdGuard()` merkt bei jedem Speichern den Höchststand je Konto getrennt vom Spielstand auf dem Gerät (`KEY_hw_<Konto>`). Erfasst werden Gebäude, Truppen-Stufen, Forschung, Ausrüstung, Zeppelin, Kapitel und Aufgaben.
  - Kommt ein älterer Stand zurück, zum Beispiel aus der Cloud, wird nur angehoben und in `S.flog` protokolliert. Getestet: HQ 12 → Stand mit HQ 3 → wieder 12.
  - Verbrauchsgüter (Rohstoffe, Truppenzahl, Gold) sind kein Fortschritt und bleiben unberührt. Die Obergrenzen 26 / T9 gelten weiter.
- **Kein Zurücksetzen im Spiel:** Die Knöpfe „Spielstand zurücksetzen“ (altes Aufgaben-Panel) und „Stattdessen neu anfangen“ (Testmodus) sind entfernt. Die Sicherungen von v8 → v9 bleiben unangetastet und werden nicht zum Laden angeboten.

**UI**
- Ladebildschirm: „Version 0.9 · Spielstand v9“ statt „Prototyp · Testversion“.
- Schnellknöpfe: Event, Geschenk und VIP bleiben sichtbar. Angriff, Angebot, Login, Kommandant und Online liegen hinter „Mehr“; der Knopf hat einen Punkt, wenn dort etwas Neues ist.
- Bautrupps: eine Anzeige „Bautrupps frei ●● 2/2“ statt einer doppelten Zeile.
- Auftragszeile: Sind mehrere Kapitel-Aufgaben erfüllt, steht dort „N Belohnungen bereit · Alle abholen“, mit einem Sammel-Belohnungsfenster.
- Kampfbericht als Vollbild (Ebene 2) mit UTC-Zeit im Kopf. „Bonus-Details“ öffnet darüber, ‹ führt zurück.

**Weltkarte (Phase 5, Teil 1)**
- **Marschverband** nach echter Zusammensetzung:
  - Panzer, Artillerie und Mörser erscheinen als Fahrzeuge, Panzer und Artillerie mit Rohr.
  - Infanterie läuft als Dreiergruppe mit Beinbewegung.
  - Die Spitze zeigt zum Ziel, beim Rückmarsch umgedreht.
  - Bei „Effekte: hoch“ wirbelt der Verband Staub auf.
- **Culling:** Routen ganz außerhalb des Bildausschnitts werden nicht gezeichnet. Wasserglitzern gibt es nur für sichtbare Felder.
- Das Zeitschild nahe Stadt oder Ziel entfällt, damit Namen lesbar bleiben; die Zeit steht im Marsch-Chip.
- **Leistungsstufe** (Einstellungen → Effekte hoch/niedrig): „niedrig“ schaltet Wolken, Jets, Vögel, Wasserglitzern, Staub, Stadtdunst und Randwolken ab. Spielwerte bleiben unberührt.

**Offen**
- Gelände, Wege und Wasser sind Teil des Hintergrundbilds. Eigene neue Übergänge (Uferschaum, Straßen zwischen Zielen) brauchen neue Bild- oder Kachel-Grafik.
- Eine Anzeige der Bilder pro Sekunde auf dem Gerät gibt es noch nicht.
- Die 22 fehlenden Motive haben weiter je einen Slot mit Ersatzbild (Phase 3). Neue Dateien werden beim Build automatisch erkannt.

## PixiJS-Zusatzebene, Team-Freigabe, FPS (14.12.2026)

**Aufbau (Hybrid, nichts Funktionierendes ersetzt):**
- `#cv` (Canvas 2D) zeichnet weiter Gelände, Gebäude, Namen, Routenlinien, Hubschrauber/Jets/Vögel/Lkw/Rauch der Stadt, Text-Effekte.
- `#pxl` (PixiJS 8.23, WebGL, lokal eingebettet über `scripts-build-html.js`, kein Netz) liegt durchsichtig darüber, `pointer-events:none`.
  Ebenen: wasser → einheiten → licht (additiv) → rauch → schilder → himmel. Kamera wird je Bild aus `cam[mode]` übernommen.
- Über PixiJS: Marschverbände (Fahrzeuge/Infanterie einmal in 16 Richtungen vorgebacken, Infanterie mit 8 Schrittbildern), Staub, Zeitschilder der Märsche, Wasserglitzern, Licht (Marschziel, Brände, Lagerfeuer), Explosionen/Ausbau-Ring/Funken, Glut-Partikel (mit `dt`), Wolken und Wolkenschatten.
- Rückfall: kein WebGL, Fehler, Kontextverlust oder Team-Schalter „Darstellung: Canvas“ → alles wie vorher im Canvas 2D.
- Registry: `world.march_inf|tank|art|siege` (art/pixi/manifest.json). Bild vorhanden + „V3-Entwürfe“ → Bild, sonst vorgebackene Zeichnung. Bildfolgen `<name>__a0…` werden automatisch abgespielt (nur „hoch“).
- „niedrig“: kein Glitzern, Staub, Licht, Glut, Wolken; weniger Explosionsteile; Bildschärfe max. 1,5× (hoch 2×). Keine Spielwerte betroffen.

**Team-Freigabe:** `players.is_dev` (Server) → `sog_proto_load` → App (`me.dev`) → `TEAM()`. Nur damit sichtbar/bedienbar: FPS-Anzeige, Darstellungs-Schalter, Sofort-Modus, Test-Tempo, Testmodus/Alles-Max. Ohne Freigabe: Sofort-Modus wird abgeschaltet, Forschung läuft im echten Tempo.
