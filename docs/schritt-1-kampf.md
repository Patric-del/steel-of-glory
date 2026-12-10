# Schritt 1 – Kampfsimulation, Truppen-System und Marschgröße (Datenmodell, Formeln, Simulationen)

Stand 10.12.2026. Das ist ein reines Rechenmodell in `game/prototype.html`, Block `SOG.combat` ab „KAMPF v1“. Es ist **noch nicht** mit den bisherigen Kämpfen im Spiel (`battle`, `cityBattle`, `defend`) verbunden und hat noch keine UI. Alle Zahlen sind offen und können geprüft werden.

## 1. Truppengattungen (`SOG.troops`, Werte für T1)
| Gattung | Reihe | ATK | DEF | Leben | Tempo | Traglast | Kampfkraft | Kosten | Rolle |
|---|---|---|---|---|---|---|---|---|---|
| Infanterie | 1 (Front) | 10 | 12 | 30 | 1,0 | 6 | 10 | 20 Rationen, 8 Stahl | Frontlinie; pro Kampfkraft am meisten Leben und Verteidigung |
| Panzer | 2 (Mitte) | 22 | 20 | 70 | 1,2 | 12 | 30 | 50 Stahl, 30 Treibstoff, 8 Munition | Durchbruch |
| Artillerie | 3 (Rückraum) | **40** | 8 | **30** | 0,9 | 4 | 30 | 35 Stahl, 15 Treibstoff, 20 Munition | Fernkampf; viel Schaden, kaum Schutz |
| Mörser | 4 (ganz hinten) | 18 | 10 | 35 | 0,75 | 5 | 25 | 40 Stahl, 20 Treibstoff, 30 Munition | Belagerung (Mauerbrecher), schwach im Feld |

- **Änderung:** Artillerie hatte bisher ATK 30 und Leben 25, jetzt **40 / 30**. Mit den alten Werten verlor Artillerie bei gleicher Kampfkraft gegen Infanterie, obwohl sie sie kontern soll (Konter-Matrix, Abschnitt 4). Das wirkt auch auf die alte Kampfformel im Spiel.
- **Stufen T1–T10:** Wert(T) = Wert(T1) · 1,35^(T−1). T10 ist damit 14,9 × T1. Die nötige Kasernen-Stufe pro Tier ist unverändert.
- **Mörser** bleibt die vierte Gattung aus dem Projekt-Brief. Im Feld macht er 80 % Schaden und nimmt 120 % Schaden. Gegen Mauern senkt er den Mauerbonus um Mörser-Anteil · 2,5.

## 2. Konter und Ziel-Logik
- **Konter:** Infanterie schlägt Panzer, Panzer schlagen Artillerie, Artillerie schlägt Infanterie.
  - Schaden gegen die gekonterte Gattung · 1,6.
  - Schaden gegen die Gattung, die einen selbst kontert · 0,7.
- **Reihen:** Infanterie (1) steht vorne, dann Panzer (2), Artillerie (3) und Mörser (4).
- **Reichweite** (`reach`): So verteilt jede Gattung ihren Schaden auf die 1., 2. und 3. *lebende* gegnerische Reihe.
  - Infanterie: 100 % auf die vorderste Reihe
  - Panzer: 70 / 30 (Durchbruch)
  - Artillerie: 50 / 30 / 20 (Fernkampf bis in den Rückraum)
  - Mörser: 60 / 40
- Fällt eine Reihe aus, rücken die anderen nach, und die Gewichte werden auf 100 % umgelegt.
- **Überschaden** wird zur nächsten Reihe durchgereicht.

## 3. Formeln
```
Einheit:     ATK = ATK_T1 · 1,35^(T−1) · (1 + ATK-Bonus)     (DEF und Leben genauso)
Schaden:     D(X→Y) = n_X · ATK_X · dmgScale · Reichweite(X, Reihe Y) · Konter(X, Y) · ATK_X / (ATK_X + DEF_Y)
Gefallen:    Gefallen_Y = Schaden / Leben_Y   (Überschaden geht in die nächste Reihe)
Ablauf:      Beide Seiten schlagen gleichzeitig zu, Runde für Runde, höchstens 10 Runden.
Aufgabe:     Eine Seite gibt auf, wenn sie ≥ 60 % ihrer Start-Kampfkraft verloren hat.
             Fallen beide in derselben Runde: Die Seite mit mehr übriger Kampfkraft gewinnt, bei Gleichstand der Verteidiger.
             Nach 10 Runden ohne Entscheidung hält der Verteidiger.
dmgScale  =  0,4   (typische Gefechte dauern 3–8 Runden)
Kampfkraft = Σ n · Kampfkraft_T1 · 1,35^(T−1)
```

**Boni** sind Anteile pro Gattung. Sie werden addiert, dann gilt `(1 + Summe)`:
- Forschung: ATK, DEF und Leben für alle Gattungen
- Marsch-Offiziere (`marchOffBonus`): Gattungs-Boni, `all_hp`, Marschgröße und Zeppelin-Schaden
- Paar-Bonus Patrick + Jussi: nur wenn beide im Marsch sind. Er richtet sich nach dem schwächeren Partner: base + perStar · min(Sterne).
- „Unzertrennlich“ (passiv): Leben aller Truppen + (5 % + 1 % je Paar-Stern). Voraussetzungen: Paar-Stufe ≥ 40, beide im Marsch, Panzer **und** Artillerie im Marsch.
- Mauer (bei Stadtverteidigung): ATK, DEF und Leben + Mauerstufe · 10 % beim Spieler bzw. · 5 % bei NPC, multipliziert mit dem Mauerfaktor (Mörser-Abzug).

**Runde 0 – „Eiserner Himmel“** (aktive Duo-Fähigkeit):
- Voraussetzungen: Paar-Stufe ≥ 20, beide im Marsch, Artillerie im Marsch.
- Salve = (8 % + 1 % je Paar-Stern) · Σ (Anzahl · ATK) aller eigenen Artillerie.
- Der Schaden wird verteilt wie Artillerie-Feuer, mit Konter und Panzerung, aber ohne `dmgScale`. Die Salve entspricht damit etwa 20–25 % einer normalen Artillerie-Runde.

**Zeppelin** (vorbereitet für Modul 3): Schaden je Runde = `zep.baseDmg` · (1 + Zeppelin-Schaden-%), verteilt wie Artillerie. Weil `baseDmg` noch 0 ist, wirkt er noch nicht.

**Verluste:**
- Verwundet = ⌊Verlust · Anteil⌋, bis das Lazarett voll ist. Der Rest ist gefallen.
- Anteil: Angriff 50 %, Verteidigung der eigenen Stadt 90 %, NPC 0 %.

**XP:**
- XP = besiegte gegnerische Kampfkraft · 0,02, bei einer Niederlage · 0,3.
- Den gleichen Wert bekommen der Kommandant und jeder Marsch-Offizier.

**Marschgröße:**
```
Grundgröße(HQ) = 150 + 100 · (HQ − 1) + Forschung (flach, später) + VIP (flach, später)
Marschgröße    = ⌊Grundgröße · (1 + Σ Marschgröße-% der Marsch-Offiziere inkl. Paar-Bonus)⌋
```

**Rebellenlager** (Vorschlag für Modul 8):
- Größe = 110 · Stufe
- Tier = ⌈Stufe / 3⌉
- Mischung: 40 % Infanterie, 25 % Panzer, 25 % Artillerie, 10 % Mörser
- Die bisherigen Rebellen auf der Weltkarte sind noch unverändert.

## 4. Simulationen
Die Werte kommen direkt aus `simBattle()` und `cText()` im Spiel.

Einstellungen für die Gefechte:
- Forschung im mittleren Spiel: +10 % ATK, +8 % DEF, +8 % Leben
- Lazarett: 400 freie Plätze
- Offiziere: Patrick Stufe 25 mit 2 ★, Jussi Stufe 22 mit 1 ★, Kranz und Wolff je Stufe 20 mit 1 ★

## A. Marschgröße
| HQ | Grundgröße | ohne Offiziere | nur Patrick | Patrick + Jussi (Paar-Bonus) | Kranz + Wolff |
|---|---|---|---|---|---|
| 1 | 150 | 150 (+0,0 %) | 160 (+7,0 %) | 166 (+11,0 %) | 157 (+5,2 %) |
| 5 | 550 | 550 (+0,0 %) | 588 (+7,0 %) | 610 (+11,0 %) | 578 (+5,2 %) |
| 10 | 1050 | 1050 (+0,0 %) | 1123 (+7,0 %) | 1165 (+11,0 %) | 1104 (+5,2 %) |
| 15 | 1550 | 1550 (+0,0 %) | 1658 (+7,0 %) | 1720 (+11,0 %) | 1630 (+5,2 %) |
| 20 | 2050 | 2050 (+0,0 %) | 2193 (+7,0 %) | 2275 (+11,0 %) | 2156 (+5,2 %) |
| 25 | 2550 | 2550 (+0,0 %) | 2729 (+7,0 %) | 2831 (+11,0 %) | 2682 (+5,2 %) |
| 30 | 3050 | 3050 (+0,0 %) | 3264 (+7,0 %) | 3386 (+11,0 %) | 3208 (+5,2 %) |

## B. Konter-Matrix – gleiche Kampfkraft (3.000), T1, keine Boni
Zeile = Angreifer, Spalte = Verteidiger. Wert = übrige Kampfkraft des Siegers, A = Angreifer gewinnt, V = Verteidiger gewinnt.

| A ↓ / V → | Infanterie | Panzer | Artillerie | Mörser |
|---|---|---|---|---|
| **Infanterie** | V 54 % (R10) | A 75 % (R8) | V 56 % (R4) | A 86 % (R4) |
| **Panzer** | V 75 % (R8) | V 51 % (R10) | A 82 % (R2) | A 86 % (R4) |
| **Artillerie** | A 56 % (R4) | V 82 % (R2) | V 31 % (R2) | A 74 % (R2) |
| **Mörser** | V 86 % (R4) | V 86 % (R4) | V 74 % (R2) | V 39 % (R7) |

## C. Test-Gefechte

### 1) Gemischter Marsch mit Patrick (St. 25, 2★) & Jussi (St. 22, 1★) gegen Rebellenlager Stufe 8 (Vorschlag)
Angreifer: Spieler, HQ 10, Marsch 1165 – I 466 · P 350 · A 350 (Kampfkraft 46.765)
Verteidiger: Rebellenlager St. 8 – I 352 · P 220 · A 220 · M 88 (Kampfkraft 34.482)
Boni Angreifer: Forschung: all_atk +10,0 %, all_def +8,0 %, all_hp +8,0 % | Offiziere: Patrick „Ironclad“, Jussi „Skyward“ (inkl. Paar-Bonus): tank_atk +16,2 %, tank_hp +8,9 %, marchSize +11,0 %, art_atk +14,4 %, zepDmg +19,7 %, art_def +7,5 %
Duo: Eiserner Himmel: Vorab-Salve 9 % des Artillerie-Angriffs · Unzertrennlich inaktiv (Paar-Stufe 22 < 40)
Boni Verteidiger: keine

| Runde | Schaden A→D | Gefallen bei D | Schaden D→A | Gefallen bei A | übrig A | übrig D |
|---|---|---|---|---|---|---|
| 0 (Salve) | 2.761 | I 34 · P 3 · A 9 | 0,0 | – | I 466 · P 350 · A 350 | I 318 · P 217 · A 211 · M 88 |
| 1 | 17.715 | I 227 · P 25 · A 40 | 8.655 | I 104 · P 10 · A 17 | I 362 · P 340 · A 333 | I 92 · P 192 · A 171 · M 88 |
| 2 | 16.617 | I 92 · P 75 · A 38 | 6.700 | I 77 · P 9 · A 14 | I 285 · P 331 · A 319 | P 117 · A 133 · M 88 |
| 3 | 14.716 | P 54 · A 100 · M 36 | 4.857 | I 55 · P 7 · A 11 | I 230 · P 324 · A 309 | P 63 · A 33 · M 52 |

**Ergebnis: SIEG Angreifer** – Verteidiger gibt auf (Runde 3)
Angreifer: verloren I 236 · P 26 · A 41 → verwundet I 118 · P 13 · A 20, gefallen I 118 · P 13 · A 21 · Kampfkraft 46.765 → 38.800
Verteidiger: verloren I 352 · P 157 · A 187 · M 36 → verwundet –, gefallen I 352 · P 157 · A 187 · M 36 · Kampfkraft 34.482 → 7.594
XP für Kommandant und jeden Marsch-Offizier: 538

### 2) Gleicher Marsch mit Kranz & Wolff statt Duo (Vergleich)
Angreifer: Spieler, HQ 10, Marsch 1104 – I 442 · P 331 · A 331 (Kampfkraft 44.250)
Verteidiger: Rebellenlager St. 8 – I 352 · P 220 · A 220 · M 88 (Kampfkraft 34.482)
Boni Angreifer: Forschung: all_atk +10,0 %, all_def +8,0 %, all_hp +8,0 % | Offiziere: Oberst Kranz, Oberstleutnant Wolff: art_atk +7,9 %, art_hp +6,1 %, tank_hp +7,9 %, tank_atk +6,1 %, marchSize +5,2 %
Boni Verteidiger: keine

| Runde | Schaden A→D | Gefallen bei D | Schaden D→A | Gefallen bei A | übrig A | übrig D |
|---|---|---|---|---|---|---|
| 1 | 15.664 | I 201 · P 21 · A 36 | 9.036 | I 108 · P 11 · A 17 | I 334 · P 320 · A 314 | I 151 · P 199 · A 184 · M 88 |
| 2 | 14.593 | I 151 · P 35 · A 34 | 7.301 | I 85 · P 9 · A 14 | I 248 · P 311 · A 300 | P 163 · A 151 · M 88 |
| 3 | 12.737 | P 47 · A 87 · M 32 | 5.671 | I 64 · P 8 · A 12 | I 184 · P 303 · A 288 | P 117 · A 64 · M 56 |

**Ergebnis: SIEG Angreifer** – Verteidiger gibt auf (Runde 3)
Angreifer: verloren I 258 · P 28 · A 43 → verwundet I 129 · P 14 · A 21, gefallen I 129 · P 14 · A 22 · Kampfkraft 44.250 → 35.693
Verteidiger: verloren I 352 · P 103 · A 156 · M 32 → verwundet –, gefallen I 352 · P 103 · A 156 · M 32 · Kampfkraft 34.482 → 12.419
XP für Kommandant und jeden Marsch-Offizier: 441

### 3) Wie 1), aber Jussi nur Stufe 15 → Paar-Stufe 15, keine Vorab-Salve (Regel „schwächerer Partner“)
Angreifer: Spieler, HQ 10, Marsch 1165 – I 466 · P 350 · A 350 (Kampfkraft 46.765)
Verteidiger: Rebellenlager St. 8 – I 352 · P 220 · A 220 · M 88 (Kampfkraft 34.482)
Boni Angreifer: Forschung: all_atk +10,0 %, all_def +8,0 %, all_hp +8,0 % | Offiziere: Patrick „Ironclad“, Jussi „Skyward“ (inkl. Paar-Bonus): tank_atk +16,2 %, tank_hp +8,9 %, marchSize +11,0 %, art_atk +13,2 %, zepDmg +18,1 %
Duo: Eiserner Himmel inaktiv (Paar-Stufe 15 < 20) · Unzertrennlich inaktiv (Paar-Stufe 15 < 40)
Boni Verteidiger: keine

| Runde | Schaden A→D | Gefallen bei D | Schaden D→A | Gefallen bei A | übrig A | übrig D |
|---|---|---|---|---|---|---|
| 1 | 17.572 | I 225 · P 24 · A 40 | 9.036 | I 108 · P 11 · A 18 | I 358 · P 339 · A 332 | I 127 · P 196 · A 180 · M 88 |
| 2 | 16.427 | I 127 · P 58 · A 38 | 7.098 | I 83 · P 9 · A 15 | I 275 · P 330 · A 317 | P 137 · A 143 · M 88 |
| 3 | 14.519 | P 53 · A 99 · M 36 | 5.275 | I 60 · P 7 · A 12 | I 215 · P 323 · A 306 | P 84 · A 44 · M 52 |

**Ergebnis: SIEG Angreifer** – Verteidiger gibt auf (Runde 3)
Angreifer: verloren I 251 · P 27 · A 44 → verwundet I 125 · P 13 · A 22, gefallen I 126 · P 14 · A 22 · Kampfkraft 46.765 → 38.317
Verteidiger: verloren I 352 · P 136 · A 176 · M 36 → verwundet –, gefallen I 352 · P 136 · A 176 · M 36 · Kampfkraft 34.482 → 9.358
XP für Kommandant und jeden Marsch-Offizier: 502

### 4) Reiner Panzer-Marsch (500 × T4) gegen Infanterie-Verteidigung (1.500 × T4, Mauer St. 5) – gleiche Kampfkraft
Angreifer: Spieler, nur Panzer – P 500 (Kampfkraft 36.906)
Verteidiger: Stadt, nur Infanterie – I 1500 (Kampfkraft 36.906)
Boni Angreifer: Forschung: all_atk +10,0 %, all_def +8,0 %, all_hp +8,0 %
Boni Verteidiger: Mauer Stufe 5: all_atk +25,0 %, all_def +25,0 %, all_hp +25,0 %

| Runde | Schaden A→D | Gefallen bei D | Schaden D→A | Gefallen bei A | übrig A | übrig D |
|---|---|---|---|---|---|---|
| 1 | 5.146 | I 56 | 10.823 | P 58 | P 442 | I 1444 |
| 2 | 4.547 | I 49 | 10.420 | P 56 | P 386 | I 1395 |
| 3 | 3.971 | I 43 | 10.065 | P 54 | P 332 | I 1352 |
| 4 | 3.414 | I 37 | 9.754 | P 52 | P 279 | I 1315 |
| 5 | 2.874 | I 31 | 9.487 | P 51 | P 228 | I 1284 |
| 6 | 2.349 | I 25 | 9.263 | P 50 | P 178 | I 1258 |

**Ergebnis: SIEG Verteidiger** – Angreifer zieht sich zurück (Runde 6)
Angreifer: verloren P 322 → verwundet P 161, gefallen P 161 · Kampfkraft 36.906 → 13.171
Verteidiger: verloren I 242 → verwundet I 217, gefallen I 25 · Kampfkraft 36.906 → 30.959
XP für Kommandant und jeden Marsch-Offizier: 36

### 5) Gleiche Kampfkraft, aber gemischt (Infanterie vorne, Artillerie hinten) gegen dieselbe Infanterie-Stadt
Angreifer: Spieler, gemischt – I 450 · P 150 · A 200 (Kampfkraft 36.906)
Verteidiger: Stadt, nur Infanterie – I 1500 (Kampfkraft 36.906)
Boni Angreifer: Forschung: all_atk +10,0 %, all_def +8,0 %, all_hp +8,0 %
Boni Verteidiger: Mauer Stufe 5: all_atk +25,0 %, all_def +25,0 %, all_hp +25,0 %

| Runde | Schaden A→D | Gefallen bei D | Schaden D→A | Gefallen bei A | übrig A | übrig D |
|---|---|---|---|---|---|---|
| 1 | 13.939 | I 151 | 9.060 | I 114 | I 336 · P 150 · A 200 | I 1349 |
| 2 | 13.418 | I 145 | 8.147 | I 102 | I 234 · P 150 · A 200 | I 1203 |
| 3 | 12.950 | I 140 | 7.269 | I 91 | I 143 · P 150 · A 200 | I 1063 |
| 4 | 12.533 | I 136 | 6.421 | I 81 | I 62 · P 150 · A 200 | I 927 |
| 5 | 12.164 | I 132 | 5.601 | I 62 · P 3 | P 147 · A 200 | I 795 |
| 6 | 11.843 | I 128 | 5.739 | P 31 | P 116 · A 200 | I 667 |
| 7 | 11.526 | I 125 | 4.813 | P 26 | P 90 · A 200 | I 542 |

**Ergebnis: SIEG Angreifer** – Verteidiger gibt auf (Runde 7)
Angreifer: verloren I 450 · P 60 → verwundet I 225 · P 30, gefallen I 225 · P 30 · Kampfkraft 36.906 → 21.398
Verteidiger: verloren I 958 → verwundet I 862, gefallen I 96 · Kampfkraft 36.906 → 13.340
XP für Kommandant und jeden Marsch-Offizier: 471

### 6) Spätes Spiel: Patrick (St. 45, 3★) & Jussi (St. 42, 3★) – Eiserner Himmel + Unzertrennlich – gegen Rebellenlager Stufe 24
Angreifer: Spieler, HQ 25, Marsch 3027 – I 1211 · P 908 · A 908 (Kampfkraft 544.184)
Verteidiger: Rebellenlager St. 24 – I 1056 · P 660 · A 660 · M 264 (Kampfkraft 463.851)
Boni Angreifer: Forschung: all_atk +30,0 %, all_def +25,0 %, all_hp +25,0 % | Offiziere: Patrick „Ironclad“, Jussi „Skyward“ (inkl. Paar-Bonus): tank_atk +25,8 %, tank_hp +13,5 %, marchSize +18,7 %, art_atk +25,2 %, zepDmg +34,6 %, art_def +12,9 % | Unzertrennlich: all_hp +8,0 %
Duo: Eiserner Himmel: Vorab-Salve 11 % des Artillerie-Angriffs
Boni Verteidiger: keine

| Runde | Schaden A→D | Gefallen bei D | Schaden D→A | Gefallen bei A | übrig A | übrig D |
|---|---|---|---|---|---|---|
| 0 (Salve) | 50.984 | I 139 · P 14 · A 37 | 0,0 | – | I 1211 · P 908 · A 908 | I 917 · P 646 · A 623 · M 264 |
| 1 | 268.364 | I 764 · P 85 · A 133 | 108.937 | I 236 · P 23 · A 39 | I 975 · P 885 · A 869 | I 154 · P 561 · A 490 · M 264 |
| 2 | 253.729 | I 154 · P 323 · A 127 | 81.213 | I 169 · P 19 · A 31 | I 806 · P 866 · A 838 | P 238 · A 363 · M 264 |
| 3 | 227.579 | P 191 · A 338 · M 123 | 54.718 | I 112 · P 13 · A 23 | I 693 · P 853 · A 815 | P 47 · A 25 · M 141 |

**Ergebnis: SIEG Angreifer** – Verteidiger gibt auf (Runde 3)
Angreifer: verloren I 518 · P 55 · A 93 → verwundet I 259 · P 27 · A 46, gefallen I 259 · P 28 · A 47 · Kampfkraft 544.184 → 465.720
Verteidiger: verloren I 1056 · P 613 · A 635 · M 123 → verwundet –, gefallen I 1056 · P 613 · A 635 · M 123 · Kampfkraft 463.851 → 46.304
XP für Kommandant und jeden Marsch-Offizier: 8351

## 5. Was die Simulationen zeigen
- **Konter:**
  - Infanterie gegen Panzer: Angreifer gewinnt mit 75 % Restkraft.
  - Panzer gegen Artillerie: 82 % Restkraft.
  - Artillerie gegen Infanterie: 56 % Restkraft.
  - Ohne Konter (gleiche Gattung) hält der Verteidiger.
  - Mörser verliert im Feld fast alles. Das ist so gewollt, er ist eine Belagerungseinheit.
- **Duo:**
  - Mit Patrick & Jussi und Salve verliert der Marsch 303 Truppen. Mit Kranz & Wolff sind es 329, ohne Salve (Paar-Stufe 15) 322.
  - Der Gegner wird mit dem Duo weiter aufgerieben: Restkraft 7.594 statt 12.419 bzw. 9.358.
  - Das Duo ist spürbar stärker, aber nicht überwältigend.
- **Reine Panzer gegen Infanterie mit Mauer:** Die Panzer verlieren klar (Rückzug in Runde 6). Ein gemischter Marsch mit gleicher Kampfkraft gewinnt in Runde 7.
- **Spätes Spiel** (Stufe 24, T8): Mit beiden Duo-Fähigkeiten ist der Sieg nach 3 Runden entschieden.

## 6. Offen zur Entscheidung
1. Ist die neue Artillerie (40 / 8 / 30) in Ordnung? Die Alternative wäre, den Konter-Faktor auf 1,8 zu erhöhen (getestet: 72 / 77 / 43 % Restkraft).
2. Kampftempo: dmgScale 0,4, höchstens 10 Runden, Aufgabe bei 60 % Verlust.
3. Verwundeten-Anteile: Angriff 50 %, eigene Stadt 90 %.
4. Marschgröße: 150 + 100 pro HQ-Stufe.
5. Rebellenlager: 110 · Stufe.

**Nächster Schritt nach der Abnahme:**
- `battle()`, `cityBattle()` und `defend()` auf `simBattle()` umstellen.
- Die Marschgröße beim Losschicken begrenzen.
- Den Kampfbericht-Bildschirm mit der Runden-Tabelle bauen.

---
## 7. Schritt 1b – Im Spiel verdrahtet (Stand 10.12.2026)
Abgenommen und unverändert übernommen: Artillerie 40 / 8 / 30, Konter-Faktor 1,6, dmgScale 0,4, höchstens 10 Runden, Aufgabe bei 60 %, Verwundete 50 / 90 / 0 %, Marschgröße 150 + 100 pro HQ-Stufe, Rebellenlager-Vorschlag.

**Kämpfe**
- `battle()` (Rebellenlager), `cityBattle()` (Stadt plündern) und `defend()` (Stadtverteidigung) rechnen jetzt mit `simBattle()`.
- Die Spieler-Seite setzt sich so zusammen:
  - Forschung pro Gattung: wie bisher `atkBonus`/`defBonus`/`hpBonus` + 4 % je Stufe der Gattungs-Forschung
  - Marsch-Offiziere inklusive Paar-Bonus, Eiserner Himmel und Unzertrennlich
  - Bomber, falls er mitfliegt. Sein Bombenabwurf passiert weiter vor dem Kampf.
  - Truppen-Tier pro Gattung
- **Rebellenlager:** NPC, keine Verwundeten. Bei einem Sieg gilt das ganze Lager als besiegt.
- **Städte:** Mauer = Mauerstufe · 5 % · Mauerfaktor (Mörser-Abzug). Die Verteidiger sind zu 90 % verwundet.
- **Eigene Stadtverteidigung:** Mauer = Mauerstufe · 10 % · Mauerfaktor + Kranz-Bonus. Verwundete gehen ins Lazarett, bis es voll ist.
- **Lazarett:** Freie Plätze = Lazarett-Kapazität − vorhandene Verwundete. Was nicht mehr hineinpasst, fällt, und der Bericht zeigt das an.
- **XP:** nach der Formel aus dem Modell, jetzt auch bei einer Niederlage (30 %). Der Kommandant und jeder Marsch-Offizier bekommen denselben Wert, dazu kommt die XP für den Bombenabwurf.
- Die Rebellen auf der Weltkarte haben noch die bisherigen Größen. Das Rebellenlager-Modell (110 · Stufe) kommt mit Modul 8.
- Die Vorschau für Rebellen-Überfälle auf die eigene Stadt nutzt noch die alte Formel. Die Überfälle selbst sind im Spiel zurzeit abgeschaltet.

**Marschgröße**
- Die Truppen-Regler werden auf die Marschgröße begrenzt: HQ-Grundgröße · (1 + Marschgröße-% der gewählten Offiziere).
- „Auffüllen“ verteilt die Truppen anteilig bis zur Grenze.
- Wählst du Offiziere ab, wird neu begrenzt. Beim Losschicken wird noch einmal geprüft.
- Die Grenze gilt auch für Sammel-Märsche.
- Im Marsch-Fenster stehen die Anzeige „Marschgröße x / y“ mit Balken und die Aufschlüsselung (Grundgröße, Offiziere).

**Vorhersage im Marsch-Fenster**
- Für Rebellen und für ausgespähte Städte läuft vorab dieselbe Simulation.
- Angezeigt werden: Sieg oder Niederlage, Anzahl der Runden, eigene Verluste (verwundet / gefallen), XP und der Duo-Status.

**Kampfbericht** (neue Abschnitte nach dem Kopf):
- **Kampfverlauf:** Wie die Schlacht endete, dann pro Runde dein Schaden mit den ausgeschalteten Gegnern pro Gattung, der Gegner-Schaden mit deinen Verlusten und die Stärke beider Seiten als Balken. Runde 0 (Salve) ist golden hervorgehoben.
- **Verluste & Lazarett:** ausgeschaltet / verwundet → Lazarett / gefallen, die Lazarett-Belegung, eine Warnung, wenn es voll ist, und der Knopf „Zum Lazarett“.
- **Erfahrung:** XP für den Kommandanten und die Marsch-Offiziere, mit Porträt.
- **Aktive Boni:** alle Bonus-Quellen pro Seite, die Duo-Fähigkeiten mit ⚡ (aktiv) bzw. ✕ (inaktiv, mit Grund).
- Die bisherigen Abschnitte (Truppenübersicht, Boni, Truppen-Info, Bonus-Details) bleiben.
- Alte Berichte ohne Kampfverlauf werden wie bisher angezeigt.
