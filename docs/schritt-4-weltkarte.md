# Schritt 4 – Server-Weltkarte (Datenmodell, Zonen, Ziele, Märsche, Simulationen)

Stand 10.12.2026. Die Daten stehen in `game/prototype.html` im Block `SOG.world` (ab „SERVER-WELTKARTE“). Den Vorschlag für das Server-Schema gibt es in `docs/sql/schritt-4-weltkarte.sql` (noch nicht angewendet).

Das Modell ist eine reine Rechenschicht. Die bisherige lokale Karte (96 × 96 Felder) im Spiel ist unverändert.

## 1. Kartenraster, Koordinaten und Zonen
- **Königreich:** 512 × 512 Felder mit den Koordinaten (x|y) von 0 bis 511. In der Mitte bei (256|256) liegt das Zentrale Oberkommando (Modul 9).
- **Sektoren:** 32 × 32 Felder, also 16 × 16 Sektoren. Die App lädt und abonniert nur die sichtbaren Sektoren.
- **Zonen:** Ringe nach Luftlinie zur Mitte.

  | Zone | Abstand | Gefahr | Rebellen | Sammelpunkte | Ziele je Sektor (Rebellen / Sammelpunkte / NPC-Städte) | Spieler-Start |
  |---|---|---|---|---|---|---|
  | 1 Grenzland | ab 192 | 1 | St. 1–6 | St. 1–3 | 10 / 9 / 1 | ja |
  | 2 Hinterland | 128–192 | 2 | St. 5–12 | St. 2–4 | 10 / 8 / 1 | ja |
  | 3 Frontgebiet | 72–128 | 3 | St. 10–18 | St. 3–5 | 9 / 6 / 1 | – |
  | 4 Kernzone | 24–72 | 4 | St. 16–24 | St. 4–6 | 8 / 5 / 0 | – |
  | 5 Oberkommando | bis 24 | 5 | St. 22–30 | St. 6 | 4 / 3 / 0 | – |

- **Deterministisch:** Jeder Sektor entsteht aus dem Königreich-Seed (`genSector`), auf dem Server und in der App identisch. Gespeichert werden nur Abweichungen: besiegte Lager, leere Felder, Städte und Märsche.

## 2. Ziele auf der Karte
| Art | Datenfelder | Regeln |
|---|---|---|
| Eigene Stadt / Spielerstadt | x, y, Zone | Start im Grenzland oder Hinterland (`spawnCityPos`), mindestens 3 Felder Abstand zu anderen Städten |
| NPC-Stadt | x, y, Stufe (nach Zone) | wie bisher plünderbar |
| Rebellenlager | x, y, Stufe, Truppen, Tier | **abgestimmtes Modell:** 110 × Stufe Truppen (40 % Infanterie, 25 % Panzer, 25 % Artillerie, 10 % Mörser), Tier = ⌈Stufe / 3⌉. Nach einem Sieg kommt nach 30 Min. ein neues Lager in derselben Zone |
| Sammelpunkt | x, y, Stufe, Rohstoff, Menge 6.000 · Stufe | Ist er leer, kommt nach 60 Min. ein neuer |
| Zentrales Oberkommando | (256\|256), Stufe 30 | Platzhalter für Modul 9 |

- Die ID ist `art:x:y`, z. B. `rebel:205:83`.

## 3. Märsche
```
Entfernung     = Luftlinie in Feldern
Marschzeit     = Entfernung · 12 s / Tempo
Tempo          = langsamste Gattung (Panzer 1,2 · Infanterie 1,0 · Artillerie 0,9 · Mörser 0,75)
                 · (1 + 5 % · Logistik)
                 · (1 + min(50 %, Offiziere „Marschtempo“ (z. B. Vogel) + VIP + Zeppelin))
Zeppelin-Anteil = Triebwerke-Modul 1 %/Stufe + Strahltriebwerke 3 %/Stufe (nur wenn er mitfliegt)
Traglast       = Σ Anzahl · Traglast der Gattung · (1 + 6 % · Transportwesen) · (1 + Offiziere „Traglast“)
Sammeln        = min(Traglast, Vorrat) / (2 · (1 + 8 % · Abbautechnik)) Sekunden
```
- **Ablauf** (`simMarch`): Abmarsch → Ankunft → Aktion → Rückmarsch → Truppen und Beute kommen in die Stadt.
  - **Rebellenlager:** Kampf mit `simBattle`.
  - **Sammelpunkt:** Sammeln.
  - **Stadt:** Plündern bzw. Ausspähen.
  - **Ziel weg:** sofort zurück.
- **Rückweg:** Er wird mit den Überlebenden berechnet. Fällt die langsamste Gattung, geht es schneller zurück.
- **Änderung gegenüber bisher:**
  - Alle Tempo-Boni teilen sich jetzt eine gemeinsame Grenze von 50 %.
  - Die Offiziers-Fähigkeit „Marschtempo“ (Vogel) und „Traglast“ zählen jetzt mit. Der alte Kommandanten-Bonus von Vogel entfällt im neuen Modell.

## 4. Simulationen (Seed 424242, direkt aus dem Spiel gerechnet)
## A. Königreich (Seed 424242): Zonen und Ziele
| Zone | Abstand zur Mitte | Gefahr | Rebellen-Stufen | Sammelpunkt-Stufen | Rebellenlager | Sammelpunkte | NPC-Städte | Spieler-Start |
|---|---|---|---|---|---|---|---|---|
| 1 Grenzland | 192–Rand | 1 | 1–6 | 1–3 | 1426 | 1290 | 144 | ja |
| 2 Hinterland | 128–192 | 2 | 5–12 | 2–4 | 629 | 484 | 62 | ja |
| 3 Frontgebiet | 72–128 | 3 | 10–18 | 3–5 | 303 | 212 | 32 | nein |
| 4 Kernzone | 24–72 | 4 | 16–24 | 4–6 | 115 | 73 | 2 | nein |
| 5 Oberkommando | 0–24 | 5 | 22–30 | 6–6 | 3 | 5 | 0 | nein |

Gesamt: 4.781 Ziele auf 512×512 Feldern in 256 Sektoren. Zentrales Oberkommando bei (256|256). Derselbe Seed erzeugt auf Server und App exakt dieselbe Karte (Prüfung: zweimal erzeugt → identisch).

Rebellenlager nach abgestimmtem Modell, Beispiel Stufe 8 bei (205|83): I 352 · P 220 · A 220 · M 88 = 880 Truppen (110 × 8), Tier 3 (⌈8/3⌉).

## B. Neue Spielerstadt
Startplatz: (232|33) in Zone 1 (Grenzland).
Nächstes Rebellenlager: St. 3 bei (234|38), 5,4 Felder. Nächstes Lager im Frontgebiet: St. 14 bei (257|129), 99,2 Felder.

## C. Marschzeiten: kurz gegen lang, mit und ohne Tempo-Boni
Formel: Zeit = Felder · 12 s / (langsamste Gattung · (1 + 5 % · Logistik) · (1 + min(50 %, Offiziere + VIP + Zeppelin)))

| Fall | Gattungs-Tempo | Logistik | Offiziere | VIP | Zeppelin | Boni gesamt | kurz | lang |
|---|---|---|---|---|---|---|---|---|
| Panzer allein | 1,20 | ×1,00 | 0,0 % | 0,0 % | 0,0 % | 0,0 % | 54 s | 16 min 32 s |
| Gemischt (I/P/A) | 0,90 | ×1,00 | 0,0 % | 0,0 % | 0,0 % | 0,0 % | 1 min 12 s | 22 min 3 s |
| Gemischt + Mörser | 0,75 | ×1,00 | 0,0 % | 0,0 % | 0,0 % | 0,0 % | 1 min 26 s | 26 min 27 s |
| Gemischt, Logistik 5 | 0,90 | ×1,25 | 0,0 % | 0,0 % | 0,0 % | 0,0 % | 57 s | 17 min 38 s |
| + Vogel (St. 20, 1★) | 0,90 | ×1,25 | 5,6 % | 0,0 % | 0,0 % | 5,6 % | 54 s | 16 min 42 s |
| + VIP 8 | 0,90 | ×1,25 | 5,6 % | 10,0 % | 0,0 % | 15,6 % | 50 s | 15 min 15 s |
| + Zeppelin (Triebwerke 10, Strahltriebwerke 3) | 0,90 | ×1,25 | 5,6 % | 10,0 % | 19,0 % | 34,6 % | 43 s | 13 min 6 s |
| Extrem: Vogel max. + VIP 12 + Zeppelin max. | 0,90 | ×1,50 | 12,1 % | 15,0 % | 50,0 % | 50,0 % (gekappt) | 32 s | 9 min 48 s |

## D. Angriffe auf Rebellenlager über die Karte

### 1) HQ 10, Marsch 1165 (T3) mit Patrick & Jussi und Zeppelin St. 10 → Rebellenlager St. 5 (16,0 Felder)
| Zeit | Ereignis |
|---|---|
| 0 s | Abmarsch von (232|33) nach (232|17) · 16,0 Felder · Tempo ×1,06 |
| 3 min 2 s | Ankunft (Rebellenlager St. 5) |
| 3 min 2 s | Kampf: SIEG nach 1 Runde · Verluste 39 (verwundet 18, gefallen 21) · XP 301 · Lager verschwindet, neues in 30 Min. in der Zone |
| 6 min 4 s | Rückkehr in die Stadt (1.127 Truppen · Beute 1.500 Rationen, 1.500 Stahl, 1.500 Treibstoff, 1.500 Munition, 15 Gold) |
Gesamtdauer 6 min 4 s.

### 2) Derselbe Marsch → Rebellenlager St. 10 (47,0 Felder) – Grenzfall: Sieg, aber hohe Verluste
| Zeit | Ereignis |
|---|---|
| 0 s | Abmarsch von (232|33) nach (251|76) · 47,0 Felder · Tempo ×1,06 |
| 8 min 54 s | Ankunft (Rebellenlager St. 10) |
| 8 min 54 s | Kampf: SIEG nach 5 Runden · Verluste 709 (verwundet 354, gefallen 355) · XP 852 · Lager verschwindet, neues in 30 Min. in der Zone |
| 17 min 49 s | Rückkehr in die Stadt (457 Truppen · Beute 6.000 Rationen, 6.000 Stahl, 6.000 Treibstoff, 6.000 Munition, 30 Gold) |
Gesamtdauer 17 min 49 s.

## E. Sammel-Marsch

### 3) 800 Infanterie + 200 Panzer (Weber nicht dabei) → Stahl-Sammelpunkt St. 2 (27,7 Felder), Transportwesen 3, Abbautechnik 2
| Zeit | Ereignis |
|---|---|
| 0 s | Abmarsch von (232|33) nach (207|45) · 27,7 Felder · Tempo ×1,15 |
| 4 min 49 s | Ankunft (Sammelpunkt Stahl St. 2) |
| 4 min 49 s | Sammeln beginnt: Traglast 8.496, Vorrat 12,0k → 8.496 Stahl mit 2,32/s |
| 1 h 5 min 51 s | Sammeln fertig nach 1:01:03 |
| 1 h 10 min 41 s | Rückkehr in die Stadt (1.000 Truppen · Beute 8.496 Stahl) |
Gesamtdauer 1 h 10 min 41 s.

## 5. Was die Simulationen zeigen
- **Marschzeiten:** Ein naher Marsch dauert unter 1,5 Min., ein langer ins Frontgebiet (rund 100 Felder) 10–26 Min.
  - Mörser bremsen den Marsch um gut 15 %.
  - Alle Tempo-Boni zusammen schaffen höchstens +50 % (im Extremfall gekappt).
- **Rebellenlager:** Ein Stufe-5-Lager ist für einen HQ-10-Marsch schnell erledigt. Ein Stufe-10-Lager wird zum Grenzfall mit über 60 % Verlusten. Die Stufe des Lagers passt damit zum Fortschritt der Spieler.
- **Sammeln:** Gut 1 Stunde für 8.500 Stahl. Danach wird die Traglast der Engpass, nicht der Vorrat.

## 6. Offen zur Entscheidung
1. Kartengröße 512 × 512 und die Zonen-Radien.
2. Dichte der Ziele je Sektor.
3. Grundtempo 12 s/Feld und die gemeinsame Tempo-Grenze von 50 %.
4. Sammeln: 2 Rohstoffe/s, Vorrat 6.000 · Stufe.
5. Respawn 30 / 60 Min.
6. Der Rückweg wird mit dem Tempo der Überlebenden gerechnet.

**Nächster Schritt nach der Abnahme:**
1. Supabase-Schema anlegen.
2. Server-Funktion für Abmarsch und Ankunft (der Server entscheidet über Kampf und Beute).
3. Die Karte in der App auf das Königreich umstellen, mit Sektoren laden, Spielerstädte platzieren und alte lokale Spielstände übernehmen.

---
## 7. Schritt 4b – Server und App umgestellt (Stand 10.12.2026)
Abgenommen und unverändert übernommen: 512 × 512 mit 5 Zonen, Dichte je Sektor, 12 s/Feld mit gemeinsamer 50-%-Tempo-Grenze, Sammeln 2/s und 6.000 · Stufe, Respawn 30 / 60 Min., Rückweg im Tempo der Überlebenden.

**1. Supabase-Schema (angewendet)**
- Tabellen `kingdoms` (Königreich 1, Seed 424242), `world_cities`, `world_state` und `marches`. Details stehen in `docs/sql/schritt-4-weltkarte.sql`.
- Zugriff: Lesen dürfen angemeldete Spieler, bei Märschen nur die eigenen. Geschrieben wird nur über die Server-Funktion.
- Realtime für `world_state` und `world_cities`.

**2. Server-Funktion `sog-world`** (Supabase Edge Function, `supabase/functions/sog-world/index.ts`)
- **Gleiche Formeln wie die App:** `scripts-build-server.js` zieht die Rechenteile automatisch aus `game/prototype.html` und erzeugt daraus `model.js` (91 Definitionen, Abhängigkeiten werden selbst erkannt). Dazu gehören Kampf, Offiziere, Duo, VIP, Zeppelin, Weltkarte und Marschformeln.
- **Deployment:** Die Funktion lädt `model.js` fest aus dem Commit (über jsDelivr). Nach Formel-Änderungen werden `node scripts-build-server.js`, Commit und ein neues Deployment nötig.
- **Aktionen:**

  | Aktion | Was der Server tut |
  |---|---|
  | `join` | vergibt einmalig den Stadtplatz (`spawnCityPos`, Grenz- oder Hinterland, Abstand zu allen Städten) |
  | `area` | liefert den Kartenzustand für einen Ausschnitt, die Spielerstädte und die eigenen Märsche |
  | `march` | prüft alles und legt den Marsch mit Ankunftszeit an (siehe unten) |
  | `tick` | löst alle fälligen Märsche verbindlich auf |
  | `claim` | gibt das Ergebnis eines heimgekehrten Marsches genau einmal heraus |

- **Was `march` prüft:**
  - ob es das Ziel gibt und es verfügbar bzw. nicht besetzt ist
  - freie Marsch-Plätze und dass man nicht schon zu diesem Ziel marschiert
  - Truppen ≤ Bestand im gespeicherten Spielstand und Marschgröße
  - Offiziere: im Besitz, nicht im Stab, nicht unterwegs
  - Zeppelin: frei
- **Was `tick` bei Ankunft macht:**
  - **Rebellenlager:** Kampf mit `simBattle`. Bei einem Sieg ist das Lager 30 Min. weg, es gibt Beute, Funde und XP.
  - **Sammelpunkt:** Sammeln mit der Traglast. Der Punkt ist so lange besetzt. Ist er leer, ist er 60 Min. weg.
  - **NPC-Stadt:** Kampf mit Mauer, Plündern, die Armee erholt sich danach.
  - **Ausspähen:** Spähbericht.
  - **Ziel weg:** sofort zurück.
  - Danach rechnet der Server den Rückweg und schließlich die Rückkehr.
- **Einschränkungen:**
  - Die Grundlage ist der zuletzt gespeicherte Spielstand. Vor jedem Marsch speichert die App ihn automatisch.
  - Der Sofort-Modus gilt nur für Team-Konten.

**3. App: Königreich-Modus** (sobald man online angemeldet ist)
- Die App tritt beim Start dem Königreich bei. Beim ersten Mal erscheint „Willkommen im Königreich“, ein Bericht hält den Umzug fest.
- **Alte lokale Spielstände:** Laufende lokale Märsche kehren sofort mit allen Truppen zurück. Die lokalen Ziele werden durch die Königreich-Ziele ersetzt. Gebäude, Truppen, Offiziere und alles andere bleiben.
- **Ansicht:** Die bekannte Karte zeigt den 96 × 96 Felder großen Ausschnitt um die eigene Stadt.
  - Rebellenlager, Sammelpunkte und NPC-Städte kommen aus dem Königreich-Seed, mit dem Zustand vom Server: besiegt bzw. leer, Restmenge, besetzt.
  - Andere Spielerstädte werden angezeigt.
  - Koordinaten und Zone stehen im Ziel-Fenster, die Marschzeit nach der neuen Formel.
  - Ziele auf Wasser oder Bergen der lokalen Darstellung werden ausgeblendet.
- **Märsche:** Sie gehen an den Server.
  - Die App zeigt einen Spiegel des Marsches mit Animation und Timern.
  - Bei Ankunft gibt es Kampfeffekt und Sieg-Fenster.
  - Bei Rückkehr übernimmt die App das Ergebnis genau einmal: Truppen, Verwundete ins Lazarett, Beute, Funde, XP für Kommandant und Offiziere, Zeppelin-Teile und den Kampfbericht.
- **Live:** Realtime blendet besiegte Lager und geleerte Felder sofort aus und neue Spielerstädte ein. Zusätzlich lädt die App den Ausschnitt jede Minute neu.
- **Ohne Anmeldung:** Es bleibt die bisherige lokale Karte.

**Noch nicht enthalten:**
- Angriffe und Ausspähen gegen Spielerstädte kommen mit dem Allianz-Modul.
- Kein Verschieben der Ansicht über den 96er-Ausschnitt hinaus und keine Stadt-Umsiedlung.
- Märsche lösen sich auf, sobald irgendein Spieler online ist (Tick bei fälligen Märschen). Ein Server-Zeitplan (pg_cron) folgt.
