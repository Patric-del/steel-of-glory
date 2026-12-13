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

## Nächste Phasen (noch nicht begonnen)
- **Phase 3:** Timer, Ressourcen, Ausbildung mit Live-Kosten/Zeit/Macht und Werkstatt zentralisieren. Werkstatt-Wartezeit und Beschleuniger sind bereits vorhanden.
- **Phase 4:** Forschungswirkung prüfen, Offiziere Patric/Jussi, Zeppelin-Komponenten, Kampfberechnung, Post-Kategorien.
- **Phase 5:** Umgebungsanimationen mit Culling, Performance.
- **Phase 6:** Regressionstests und mobile Abnahme-Checkliste (0/23).
