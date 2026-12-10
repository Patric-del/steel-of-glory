# Schritt 2 – VIP und Beschleuniger (Datenmodell, Formeln, Verrechnung)

Stand 10.12.2026. Die Daten stehen in `game/prototype.html` in den Blöcken `SOG.vip`, `SOG.limits` und `SOG.speedups` (ab „VIP & BESCHLEUNIGER“).

Es gibt noch keine eigenen Bildschirme. Die Boni sind aber schon in die bestehenden Formeln eingerechnet:
- Bauzeit, Forschungszeit
- Ausbildung und Tier-Beförderung
- Heilung, Produktion, Lazarett
- Marschtempo und Marschgröße
- Kampf-XP sowie Angriff und Verteidigung im Kampf

Auf VIP 1 sind alle Boni 0. Bestehende Spielstände ändern sich dadurch nicht. Neu im Spiel sind nur die täglichen VIP-Punkte beim Login-Bonus.

## 1. VIP-Stufen und Punkte
- **12 Stufen.** VIP 1 hat jeder.
- **Dauerhaft** (`permanent:true`): Die Stufe richtet sich nach den gesammelten Punkten. Es gibt keine Aktivierungszeit, und Punkte verfallen nicht. Eine Aktivierungszeit wie bei GoG lässt sich später nachrüsten. Bewusst einfach gehalten.
- **Tägliche Punkte beim Login:**
  - Formel: `min(300, 100 + 20 · (Serie − 1))`
  - Ein verpasster Tag setzt die Serie auf 1 zurück.
  - Gutgeschrieben wird beim Abholen des Login-Bonus. Das Belohnungsfenster zeigt Punkte, Serie und einen Stufenaufstieg.
- **VIP-Punkte als Gegenstand:** 100, 500, 1.000 und 5.000 Punkte, für Events und den Shop.

## 2. Obergrenzen
Pro Wert gilt: **Gesamt = min(Grenze, Offiziers-Posten + VIP)**.
- Der Offiziers-Anteil ist vorher schon auf seine eigene Grenze aus Schritt 6 gekappt (Bau 35 %, Forschung 35 %).
- Technologien (Konstruktion, Wissenschaft, Drill, Medizin …) wirken weiter getrennt und multiplikativ.

| Wert | Gesamt-Grenze |
|---|---|
| Bautempo | 50 % |
| Forschungstempo | 50 % |
| Ausbildungstempo (inkl. Tier-Beförderung) | 50 % |
| Heiltempo | 50 % |
| Produktion | 60 % |
| Marschtempo | 50 % |

## 3. Wo die VIP-Boni wirken
```
Bauzeit      = Grund · 1,38^(L−1) · (1 − 3 %·Konstruktion) · (1 − min(50 %, Posten + VIP))
Forschung    = Grund · (1 − 3 %·Wissenschaft) · (1 − min(50 %, Posten + VIP))
Ausbildung   = Grund · (1 − min(50 %, VIP)) / (Drill · Kaserne)      (Tier-Beförderung genauso)
Heilung      = Grund · (1 − min(50 %, VIP))
Produktion   = 1 + Technologien + min(60 %, Posten + VIP)
Lazarett     = (60 + 60·Stufe) · (1 + 6 %·Medizin) · (1 + VIP)
Marschzeit   = Weg / (Logistik · Vogel · (1 + min(50 %, VIP)))
Marschgröße  = (150 + 100·(HQ−1) + VIP flach) · (1 + Offiziere %)
Kampf-XP     = XP · (1 + VIP)
Kampf        = eigener Bonus-Posten „VIP x“ mit Angriff / Verteidigung für alle Truppen (Angriff und Stadtverteidigung)
Bau gratis   = wenn Restzeit ≤ VIP-Freizeit (mindestens 10 s wie bisher)
```

## 4. Beschleuniger
- **Zeitstufen:** 1 min, 5 min, 15 min, 60 min, 3 h, 8 h.
- **Arten:** Universal, Bau, Forschung, Ausbildung, Lazarett.
- **Was wofür passt** (zweckgebundene werden immer zuerst genommen, dann universale):

| Auftrag | passende Beschleuniger |
|---|---|
| Bau | Bau, Universal |
| Forschung | Forschung, Universal |
| Ausbildung und Tier-Beförderung | Ausbildung, Universal |
| Heilung | Lazarett, Universal |

- **Einzeln einsetzen** (`useSpeed`): Es werden nie mehr Stück verbraucht, als die Restzeit braucht. Ist ein Stück größer als die Restzeit, ist der Auftrag sofort fertig. Den ungenutzten Rest dieses Stücks meldet das Spiel.
- **„Restzeit abschließen“** (`speedPlan` und `speedFinish`), **ohne Überschuss:**
  1. Es werden nur ganze Stück genommen, die nicht über die Restzeit hinausgehen, große vor kleinen.
  2. Den kleinen Rest schließt Gold ab (1 Gold je 15 s, wie bisher). Beim Bau ist er bis zur VIP-Freizeit gratis.
  3. Es gehen keine Sekunden verloren, und Beschleuniger anderer Arten werden nicht angetastet.
- **Startvorrat:** 5 × Universal 5 min, 1 × Universal 60 min, 3 × Bau 15 min, 2 × Forschung 15 min, 2 × Ausbildung 15 min, 3 × Lazarett 5 min.

## 5. Tests (direkt aus dem Spiel gerechnet)
## A. VIP-Stufen und Boni
| VIP | Punkte ab | Bau | Forschung | Ausbildung | Heilung | Produktion | Marschtempo | Marschgröße flach | Lazarett | Kampf-XP | Angriff | Verteidigung | Bau gratis bis |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 0,0 % | 0,0 % | 0,0 % | 0,0 % | 0,0 % | 0,0 % | +0 | 0,0 % | 0,0 % | 0,0 % | 0,0 % | 10 s |
| 2 | 200 | 3,0 % | 0,0 % | 0,0 % | 0,0 % | 5,0 % | 0,0 % | +0 | 0,0 % | 0,0 % | 0,0 % | 0,0 % | 30 s |
| 3 | 1.000 | 5,0 % | 3,0 % | 0,0 % | 5,0 % | 5,0 % | 0,0 % | +0 | 5,0 % | 0,0 % | 0,0 % | 0,0 % | 1 min 0 s |
| 4 | 3.000 | 8,0 % | 5,0 % | 5,0 % | 5,0 % | 8,0 % | 0,0 % | +0 | 5,0 % | 0,0 % | 0,0 % | 0,0 % | 1 min 30 s |
| 5 | 7.500 | 10,0 % | 7,0 % | 5,0 % | 8,0 % | 10,0 % | 5,0 % | +0 | 10,0 % | 0,0 % | 0,0 % | 0,0 % | 2 min 0 s |
| 6 | 15.000 | 12,0 % | 9,0 % | 8,0 % | 10,0 % | 12,0 % | 5,0 % | +50 | 10,0 % | 0,0 % | 0,0 % | 0,0 % | 3 min 0 s |
| 7 | 30.000 | 14,0 % | 11,0 % | 10,0 % | 12,0 % | 15,0 % | 8,0 % | +100 | 15,0 % | 5,0 % | 0,0 % | 0,0 % | 4 min 0 s |
| 8 | 60.000 | 16,0 % | 13,0 % | 12,0 % | 15,0 % | 18,0 % | 10,0 % | +150 | 15,0 % | 5,0 % | 2,0 % | 0,0 % | 5 min 0 s |
| 9 | 120.000 | 18,0 % | 15,0 % | 15,0 % | 15,0 % | 20,0 % | 10,0 % | +200 | 20,0 % | 10,0 % | 3,0 % | 2,0 % | 7 min 0 s |
| 10 | 250.000 | 20,0 % | 17,0 % | 15,0 % | 18,0 % | 22,0 % | 12,0 % | +250 | 20,0 % | 10,0 % | 4,0 % | 3,0 % | 10 min 0 s |
| 11 | 500.000 | 22,0 % | 19,0 % | 18,0 % | 20,0 % | 25,0 % | 15,0 % | +300 | 25,0 % | 15,0 % | 5,0 % | 4,0 % | 15 min 0 s |
| 12 | 1.000.000 | 25,0 % | 20,0 % | 20,0 % | 25,0 % | 30,0 % | 15,0 % | +400 | 30,0 % | 20,0 % | 6,0 % | 5,0 % | 20 min 0 s |

## B. Nur tägliche Login-Punkte (ohne Lücke)
Punkte pro Tag: Tag 1 = 100, Tag 2 = 120 … ab Tag 11 = 300.

| VIP | erreicht nach Tagen |
|---|---|
| 1 | 1 |
| 2 | 2 |
| 3 | 7 |
| 4 | 14 |
| 5 | 29 |
| 6 | 54 |
| 7 | 104 |
| 8 | 204 |

Serien-Test: Tag 1 + Tag 2 → Serie 2; Tag 4 (Tag 3 verpasst) → Serie 1, Punkte 320 (100 + 120 + 100).

## C. Bauzeit HQ Stufe 14 → 15
Formel: Grundzeit · 1,38^(L−1) · (1 − 3 % · Konstruktion) · (1 − min(50 %, Posten + VIP))

| Fall | Posten (Offiziere) | VIP | Tempo gesamt | Konstruktion | Bauzeit |
|---|---|---|---|---|---|
| ohne alles | 0,0 % | 0,0 % | 0,0 % | 0 | 22 min 43 s |
| Konstruktion 5 | 0,0 % | 0,0 % | 0,0 % | 5 | 19 min 18 s |
| + Falk (St. 30, 2★) in Bauleitung | 7,7 % | 0,0 % | 7,7 % | 5 | 17 min 49 s |
| + VIP 6 | 7,7 % | 12,0 % | 19,7 % | 5 | 15 min 30 s |
| Falk max. + VIP 12 | 15,6 % | 25,0 % | 40,6 % | 5 | 11 min 28 s |
| Extrem: + Patrick & Jussi max. in Versorgung/Forschungsstab | 35,0 % | 25,0 % | 50,0 % (gekappt) | 5 | 9 min 39 s |

## D. Forschung mit 4 h 37 min 20 s Restzeit – „Restzeit abschließen“
Vorrat: univ_1m×10, univ_5m×6, univ_15m×3, univ_60m×2, research_5m×4, research_15m×3, research_60m×2, research_3h×1, build_15m×3

| Beschleuniger | Stück | spart |
|---|---|---|
| research_3h | 1 | 3 h 0 min 0 s |
| research_60m | 1 | 1 h 0 min 0 s |
| research_15m | 2 | 30 min 0 s |
| research_5m | 1 | 5 min 0 s |
| univ_1m | 2 | 2 min 0 s |

Abgedeckt 4 h 37 min 0 s von 4 h 37 min 20 s. Rest 20 s → 2 Gold. Überschuss: 0 s. Nur mit Gold wären es 1110 Gold.
Ausgeführt: fertig = true, Restzeit jetzt 0 s. Bau-Beschleuniger (build_15m) wurden nicht angerührt: noch 3.

Einzeln einsetzen: 2 × univ_60m auf 10 min Restzeit → verbraucht 1 Stück (nie mehr als nötig), fertig = true, ungenutzter Rest des Stücks 50 min 0 s. Deshalb empfiehlt das Spiel zuerst „Restzeit abschließen“.
Falscher Typ: build_15m auf Forschung → „Beschleuniger passt nicht zu diesem Auftrag“.

## E. Bau mit 3 min 50 s Restzeit bei VIP 8 (gratis bis 5 min 0 s)
Plan: 0 Beschleuniger, 0 Gold – Gold-Kosten fürs Sofort-Beenden: 0 → der Bau ist gratis abschließbar.

## F. Marschgröße HQ 10 mit Patrick + Jussi (+11 %)
Formel: (150 + 100·(HQ−1) + VIP flach) · (1 + Offiziere %)

| VIP | flach | Grundgröße | Marschgröße |
|---|---|---|---|
| 1 | +0 | 1050 | 1165 |
| 6 | +50 | 1100 | 1221 |
| 8 | +150 | 1200 | 1332 |
| 10 | +250 | 1300 | 1443 |
| 12 | +400 | 1450 | 1609 |

## G. Weitere Werte
| VIP | Lazarett (St. 5) | Kampf-XP aus 600 | Produktion gesamt (ohne Posten) | Marschtempo |
|---|---|---|---|---|
| 1 | 360 | 600 | 0,0 % | 0,0 % |
| 4 | 378 | 600 | 8,0 % | 0,0 % |
| 8 | 414 | 630 | 18,0 % | 10,0 % |
| 12 | 468 | 720 | 30,0 % | 15,0 % |

**Hinweis zu Test C:** Patrick und Jussi geben in jedem Basis-Posten ihren Bauzeit-Bonus (Festlegung aus Schritt 6). Damit erreicht der Offiziers-Anteil die 35 % und zusammen mit VIP 12 die Gesamtgrenze von 50 %.

## 6. Offen zur Entscheidung
1. VIP dauerhaft ohne Aktivierungszeit – oder Aktivierung wie bei GoG?
2. Die Punkte-Schwellen und die tägliche Login-Kurve (VIP 8 nach rund 200 Tagen nur durch Login).
3. Die Werte der Boni-Tabelle und die Gesamt-Grenzen (50 % Tempo, 60 % Produktion).
4. Startvorrat an Beschleunigern.

**Nächster Schritt nach der Abnahme:**
- VIP-Bildschirm mit Stufe, Fortschritt und Boni.
- Beschleuniger-Auswahl an jedem Timer: einzeln einsetzen oder „Restzeit abschließen“.
- Beschleuniger und VIP-Punkte als Belohnungen.

---
## 7. Schritt 2b – Oberfläche und Belohnungen (Stand 10.12.2026)
Abgenommen und unverändert übernommen: VIP dauerhaft (`permanent:true`), Punkte-Schwellen und Login-Kurve, die Boni-Werte mit den Grenzen 50 % Tempo und 60 % Produktion sowie der Startvorrat.

**VIP-Bildschirm** (Seitenleiste „VIP“, die Kugel zeigt die aktuelle Stufe)
- Tab „VIP-Stufe“:
  - Schild mit der Stufe und ein Fortschrittsbalken („Noch x bis VIP y“).
  - Login-Serie mit den heute bzw. morgen fälligen Punkten und dem Knopf zum Login-Bonus.
  - VIP-Punkte-Gegenstände einsetzen. Ein Aufstieg wird mit einem Belohnungsfenster gefeiert.
  - Stufenwähler 1–12 mit einer Tabelle „Jetzt (VIP x)“ gegen die gewählte Stufe. Verbesserungen sind grün markiert.
- Tab „Beschleuniger-Lager“: alle Beschleuniger mit Anzahl sowie die VIP-Punkte-Gegenstände.
- Gibt es unbenutzte VIP-Punkte-Gegenstände, zeigt die Seitenleiste einen roten Punkt.

**Beschleuniger an Timern**
- Jeder laufende Timer hat jetzt zwei Knöpfe:
  - „Beschleuniger (n)“: n ist die Zahl der passenden Stück.
  - Der bisherige Gold-Knopf.
- Das gilt für Bau, Forschung, Ausbildung, Tier-Beförderung und Heilung.
- Das Beschleuniger-Fenster läuft live mit, die Restzeit zählt sekündlich herunter.
  - **Restzeit abschließen (ohne Überschuss):** zeigt den Plan mit Symbolen, die gedeckte Zeit, die VIP-Freizeit, den Gold-Rest und zum Vergleich die Kosten „nur mit Gold“.
  - **Gratis beenden:** erscheint beim Bau, wenn die Restzeit unter der VIP-Freizeit liegt.
  - **Einzeln einsetzen:** pro passendem Beschleuniger die Knöpfe „1×“ und „n×“ (höchstens so viele, wie gebraucht werden). Ist ein Stück größer als die Restzeit, wird das markiert.
- Ist der Auftrag fertig, schließt sich das Fenster und das Ergebnis wird sofort verbucht.

**Belohnungen**
- Das Belohnungssystem (`addGive` und `giveHTML`) kennt jetzt:
  - Beschleuniger (`univ_5m`, `research_15m` …)
  - VIP-Punkte-Gegenstände (`vp100` … `vp5000`)
  - direkte VIP-Punkte (`vp`)
- Login 7 Tage:

  | Tag | zusätzlich |
  |---|---|
  | 1 | 2 × Universal 5 Min. |
  | 2 | Bau 15 Min. |
  | 3 | Forschung 15 Min. |
  | 4 | Ausbildung 15 Min. |
  | 5 | Lazarett 15 Min. + 100 VIP-Punkte |
  | 6 | Universal 60 Min. |
  | 7 | Universal 3 Std. + 500 VIP-Punkte |

  Dazu kommen jeden Tag die täglichen VIP-Punkte aus der Serie.
- Event-Meilensteine:

  | Meilenstein | zusätzlich |
  |---|---|
  | 1.000 Punkte | 2 × Universal 15 Min. |
  | 3.000 Punkte | 500 VIP-Punkte |
  | 6.000 Punkte | 2 × Universal 60 Min. |
  | 10.000 Punkte | Universal 8 Std. + 1.000 VIP-Punkte |

- **Sieg gegen ein Rebellenlager**, zusätzlich zur Beute:
  - 60 %: (1 + ⌊Stufe/2⌋) × Universal 1 Min.
  - 30 %: ein zweckgebundener 5-Min.-Beschleuniger
  - (15 % + 3 % · Stufe): 100 VIP-Punkte
  - Die Funde stehen im Sieg-Fenster und im Kampfbericht unter „Beute“.
