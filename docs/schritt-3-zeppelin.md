# Schritt 3 – Kriegs-Zeppelin (Datenmodell, Formeln, Simulationen)

Stand 10.12.2026. Die Daten stehen in `game/prototype.html` im Block `SOG.zeppelin` (ab „KRIEGS-ZEPPELIN“). Der Zeppelin hängt in `cSide()` und `simBattle()`.

Er ist **noch nicht** mit den echten Kämpfen und dem Flugplatz-Bildschirm verbunden. Dort arbeitet bis zur Abnahme noch der Bomber.

## 1. Stufen und Ausbau
| Wert | Formel |
|---|---|
| Stufe | 1–30, höchstens die Flugplatz-Stufe (Flugplatz ab Kaserne 10, wie bisher) |
| Grundschaden je Runde | 250 · 1,20^(L−1) |
| Bomben-Wucht (für die Panzerung) | 40 · 1,12^(L−1) |
| Ausbaukosten | Stahl und Treibstoff je 3.000 · 1,15^(L−1), Munition 1.500 · 1,15^(L−1), Zeppelin-Teile 10 · L |
| Ausbauzeit | 15 min · 1,22^(L−1) |

- **Beschleuniger:** Der Ausbau ist ein eigener Auftrag. Er nimmt Bau- und Universal-Beschleuniger, wie ein Gebäude. Das ist schon im Beschleuniger-System hinterlegt (Art `z`).
- **Bombenteppich** (eigene Fähigkeit, ab Stufe 5): In Runde 0 fliegt der Zeppelin eine Salve mit dem 1,5-fachen Runden-Schaden.

## 2. Verrechnung im Kampf
```
Zeppelin-Schaden-%  = Bombenschacht-Modul + Marsch-Offiziere (Jussi „Luftschlag“ + Paar-Bonus Patrick & Jussi)
Runden-Schaden      = Grundschaden(L) · (1 + Zeppelin-Schaden-%)
Runde 0             = 1,5 × Runden-Schaden (Bombenteppich, ab St. 5)
                      + 1,0 × Runden-Schaden, wenn „Eiserner Himmel“ aktiv ist (Jussis Zeppelin fliegt die Vorab-Salve mit)
Runden 1–10         = Runden-Schaden, verteilt wie Artillerie (50/30/20 auf die Reihen, Konter der Artillerie: ×1,6 gegen Infanterie, ×0,7 gegen Panzer)
Panzerung           = · W / (W + DEF_Ziel · (1 − Durchschlag)),  W = Bomben-Wucht
```
- Der Zeppelin schadet unabhängig von der Truppenzahl, also auch ohne Artillerie im Marsch. `dmgScale` gilt für ihn nicht.
- **Patrick allein** verbessert den Zeppelin nicht. **Jussi allein** bringt ihren „Luftschlag“. Nur **beide zusammen** bringen den Paar-Bonus auf Zeppelin-Schaden und die Mitflug-Salve bei „Eiserner Himmel“.
- Im Kampfbericht-Protokoll ist der Zeppelin-Anteil je Runde ausgewiesen („Zeppelin x“).

## 3. Module (4 Plätze, Stufe 0–20, höchstens die Zeppelin-Stufe)
| Modul | Wirkung je Stufe | max. (St. 20) |
|---|---|---|
| Bombenschacht | +3 % Zeppelin-Schaden | +60 % |
| Zielsystem | +2 % Durchschlag (ignoriert gegnerische DEF) | 40 % |
| Panzerhülle | +1 % DEF und +1 % Leben aller Truppen im Marsch (Unterstützung) | +20 % / +20 % |
| Triebwerke | +1 % Marschtempo, +2 % Aufklärung | +20 % / +40 % |

- **Modul-Kosten** Stufe m: Stahl 1.000 · 1,13^(m−1), Treibstoff 800 · 1,13^(m−1), Teile 3 · m.
- **Modul-Zeit:** 8 min · 1,18^(m−1).
- Weitere Module lassen sich als Eintrag in `SOG.zeppelin.mods` ergänzen.

## 4. Simulationen
Die Werte kommen direkt aus dem Spiel. Die Einstellungen sind wie in Schritt 1: Forschung im mittleren Spiel, Patrick Stufe 25 mit 2 ★ und Jussi Stufe 22 mit 1 ★, im späten Spiel 45/42 mit je 3 ★.

## A. Stufen-Tabelle (Auszug)
| Stufe | Grundschaden/Runde | Bomben-Wucht | Bombenteppich ab St. 5 | Kosten Stahl/Treibstoff/Munition | Teile | Ausbauzeit |
|---|---|---|---|---|---|---|
| 1 | 250 | 40 | – | 3.000 / 3.000 / 1.500 | 10 | 15 min |
| 5 | 518 | 63 | 778 | 5.247 / 5.247 / 2.624 | 50 | 33 min |
| 10 | 1.290 | 111 | 1.935 | 10.554 / 10.554 / 5.277 | 100 | 1 h 30 min |
| 15 | 3.210 | 195 | 4.815 | 21.227 / 21.227 / 10.614 | 150 | 4 h 3 min |
| 20 | 7.987 | 345 | 11.980 | 42.695 / 42.695 / 21.348 | 200 | 10 h 56 min |
| 25 | 19.874 | 607 | 29.811 | 85.876 / 85.876 / 42.938 | 250 | 1 T 5 h |
| 30 | 49.453 | 1.070 | 74.180 | 172.726 / 172.726 / 86.363 | 300 | 3 T 7 h |

## B. Module (je Stufe, max. 20 und ≤ Zeppelin-Stufe)
| Modul | Wirkung je Stufe | bei Stufe 10 | bei Stufe 20 | Kosten St. 10 (Stahl/Treibstoff, Teile) | Zeit St. 10 |
|---|---|---|---|---|---|
| Bombenschacht | zepDmg +3,0 % | zepDmg +30,0 % | zepDmg +60,0 % | 3.004 / 2.403, 30 | 35 min |
| Zielsystem | pierce +2,0 % | pierce +20,0 % | pierce +40,0 % | 3.004 / 2.403, 30 | 35 min |
| Panzerhülle | all_def +1,0 %, all_hp +1,0 % | all_def +10,0 %, all_hp +10,0 % | all_def +20,0 %, all_hp +20,0 % | 3.004 / 2.403, 30 | 35 min |
| Triebwerke | marchSpeed +1,0 %, scout +2,0 % | marchSpeed +10,0 %, scout +20,0 % | marchSpeed +20,0 %, scout +40,0 % | 3.004 / 2.403, 30 | 35 min |

## C. Zeppelin St. 10 (Bombenschacht 10) – Schaden je Runde nach Marsch-Offizieren
| Marsch-Offiziere | Zeppelin-Schaden-% Offiziere | Modul | gesamt | Schaden/Runde | Runde 0 |
|---|---|---|---|---|---|
| keine | 0,0 % | 30,0 % | 30,0 % | 1.677 | 2.515 |
| nur Jussi (St. 22, 1★) | 11,7 % | 30,0 % | 41,7 % | 1.828 | 2.742 |
| nur Patrick | 0,0 % | 30,0 % | 30,0 % | 1.677 | 2.515 |
| Patrick + Jussi (Paar-Bonus, Eiserner Himmel) | 19,7 % | 30,0 % | 49,7 % | 1.931 | 4.829 |

## D. Gefechte

### 1a) Gemischter Marsch mit Patrick & Jussi gegen Rebellenlager St. 8 – OHNE Zeppelin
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

### 1b) … MIT Kriegs-Zeppelin St. 10 (Bombenschacht 10, Zielsystem 10, Panzerhülle 10)
Angreifer: Spieler, HQ 10, Marsch 1165 – I 466 · P 350 · A 350 (Kampfkraft 46.765)
Verteidiger: Rebellenlager St. 8 – I 352 · P 220 · A 220 · M 88 (Kampfkraft 34.482)
Boni Angreifer: Forschung: all_atk +10,0 %, all_def +8,0 %, all_hp +8,0 % | Offiziere: Patrick „Ironclad“, Jussi „Skyward“ (inkl. Paar-Bonus): tank_atk +16,2 %, tank_hp +8,9 %, marchSize +11,0 %, art_atk +14,4 %, zepDmg +19,7 %, art_def +7,5 % | Kriegs-Zeppelin Stufe 10: all_def +10,0 %, all_hp +10,0 %, zepDmg +30,0 %
Duo: Eiserner Himmel: Vorab-Salve 9 % des Artillerie-Angriffs · Unzertrennlich inaktiv (Paar-Stufe 22 < 40) · Bombenteppich: Zeppelin-Salve in Runde 0 (1,5 × Runden-Schaden) · Eiserner Himmel: Jussis Zeppelin fliegt die Vorab-Salve mit
Boni Verteidiger: keine

| Runde | Schaden A→D | Gefallen bei D | Schaden D→A | Gefallen bei A | übrig A | übrig D |
|---|---|---|---|---|---|---|
| 0 (Salve) | 7.774 (Zeppelin 5.013) | I 95 · P 10 · A 25 | 0,0 | – | I 466 · P 350 · A 350 | I 257 · P 210 · A 195 · M 88 |
| 1 | 19.720 (Zeppelin 2.005) | I 251 · P 27 · A 46 | 7.761 | I 85 · P 9 · A 14 | I 381 · P 341 · A 336 | I 6 · P 183 · A 149 · M 88 |
| 2 | 18.812 (Zeppelin 2.005) | I 6 · P 126 · A 45 | 5.616 | I 58 · P 7 · A 11 | I 323 · P 334 · A 325 | P 58 · A 104 · M 88 |

**Ergebnis: SIEG Angreifer** – Verteidiger gibt auf (Runde 2)
Angreifer: verloren I 143 · P 16 · A 25 → verwundet I 71 · P 8 · A 12, gefallen I 72 · P 8 · A 13 · Kampfkraft 46.765 → 41.940
Verteidiger: verloren I 352 · P 162 · A 116 → verwundet –, gefallen I 352 · P 162 · A 116 · Kampfkraft 34.482 → 12.840
XP für Kommandant und jeden Marsch-Offizier: 433

### 2a) Reiner Panzer-Marsch (500 × T4) gegen Infanterie-Stadt (1.500 × T4, Mauer 5) – OHNE Zeppelin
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

### 2b) … MIT Kriegs-Zeppelin St. 12 (Bombenschacht 12, Zielsystem 12, Panzerhülle 8) – Zeppelin kontert Infanterie wie Artillerie
Angreifer: Spieler, nur Panzer – P 500 (Kampfkraft 36.906)
Verteidiger: Stadt, nur Infanterie – I 1500 (Kampfkraft 36.906)
Boni Angreifer: Forschung: all_atk +10,0 %, all_def +8,0 %, all_hp +8,0 % | Kriegs-Zeppelin Stufe 12: all_def +8,0 %, all_hp +8,0 %, zepDmg +36,0 %
Duo: Bombenteppich: Zeppelin-Salve in Runde 0 (1,5 × Runden-Schaden)
Boni Verteidiger: Mauer Stufe 5: all_atk +25,0 %, all_def +25,0 %, all_hp +25,0 %

| Runde | Schaden A→D | Gefallen bei D | Schaden D→A | Gefallen bei A | übrig A | übrig D |
|---|---|---|---|---|---|---|
| 0 (Salve) | 5.046 (Zeppelin 5.046) | I 55 | 0,0 | – | P 500 | I 1445 |
| 1 | 8.510 (Zeppelin 3.364) | I 92 | 9.961 | P 50 | P 450 | I 1353 |
| 2 | 7.997 (Zeppelin 3.364) | I 87 | 9.325 | P 47 | P 403 | I 1266 |
| 3 | 7.516 (Zeppelin 3.364) | I 81 | 8.728 | P 44 | P 360 | I 1185 |
| 4 | 7.067 (Zeppelin 3.364) | I 77 | 8.166 | P 41 | P 319 | I 1108 |
| 5 | 6.646 (Zeppelin 3.364) | I 72 | 7.639 | P 38 | P 281 | I 1036 |
| 6 | 6.253 (Zeppelin 3.364) | I 68 | 7.142 | P 36 | P 245 | I 969 |
| 7 | 5.885 (Zeppelin 3.364) | I 64 | 6.675 | P 33 | P 212 | I 905 |
| 8 | 5.541 (Zeppelin 3.364) | I 60 | 6.235 | P 31 | P 180 | I 845 |

**Ergebnis: SIEG Verteidiger** – Angreifer zieht sich zurück (Runde 8)
Angreifer: verloren P 320 → verwundet P 160, gefallen P 160 · Kampfkraft 36.906 → 13.308
Verteidiger: verloren I 655 → verwundet I 589, gefallen I 66 · Kampfkraft 36.906 → 20.783
XP für Kommandant und jeden Marsch-Offizier: 97

### 3a) Spätes Spiel: Patrick & Jussi (St. 45/42, 3★) gegen Rebellenlager St. 24 – OHNE Zeppelin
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

### 3b) … MIT Kriegs-Zeppelin St. 25 (alle Module 20)
Angreifer: Spieler, HQ 25, Marsch 3027 – I 1211 · P 908 · A 908 (Kampfkraft 544.184)
Verteidiger: Rebellenlager St. 24 – I 1056 · P 660 · A 660 · M 264 (Kampfkraft 463.851)
Boni Angreifer: Forschung: all_atk +30,0 %, all_def +25,0 %, all_hp +25,0 % | Offiziere: Patrick „Ironclad“, Jussi „Skyward“ (inkl. Paar-Bonus): tank_atk +25,8 %, tank_hp +13,5 %, marchSize +18,7 %, art_atk +25,2 %, zepDmg +34,6 %, art_def +12,9 % | Unzertrennlich: all_hp +8,0 % | Kriegs-Zeppelin Stufe 25: all_def +20,0 %, all_hp +20,0 %, zepDmg +60,0 %
Duo: Eiserner Himmel: Vorab-Salve 11 % des Artillerie-Angriffs · Bombenteppich: Zeppelin-Salve in Runde 0 (1,5 × Runden-Schaden) · Eiserner Himmel: Jussis Zeppelin fliegt die Vorab-Salve mit
Boni Verteidiger: keine

| Runde | Schaden A→D | Gefallen bei D | Schaden D→A | Gefallen bei A | übrig A | übrig D |
|---|---|---|---|---|---|---|
| 0 (Salve) | 157.140 (Zeppelin 106.156) | I 426 · P 45 · A 111 | 0,0 | – | I 1211 · P 908 · A 908 | I 630 · P 615 · A 549 · M 264 |
| 1 | 310.827 (Zeppelin 42.462) | I 630 · P 204 · A 163 | 90.746 | I 169 · P 17 · A 29 | I 1042 · P 891 · A 879 | P 412 · A 387 · M 264 |
| 2 | 273.469 (Zeppelin 31.139) | P 229 · A 387 · M 167 | 59.640 | I 107 · P 12 · A 20 | I 935 · P 878 · A 858 | P 183 · M 97 |

**Ergebnis: SIEG Angreifer** – Verteidiger gibt auf (Runde 2)
Angreifer: verloren I 276 · P 30 · A 50 → verwundet I 138 · P 15 · A 25, gefallen I 138 · P 15 · A 25 · Kampfkraft 544.184 → 502.196
Verteidiger: verloren I 1056 · P 477 · A 660 · M 167 → verwundet –, gefallen I 1056 · P 477 · A 660 · M 167 · Kampfkraft 463.851 → 64.627
XP für Kommandant und jeden Marsch-Offizier: 7984

## E. Vergleich
| Gefecht | Ergebnis | Runden | eigene Verluste | Gegner übrig (Kampfkraft) | Zeppelin-Schaden gesamt | Anteil am eigenen Schaden |
|---|---|---|---|---|---|---|
| 1a | Sieg | 3 | 303 | 7.594 | – | – |
| 1b | Sieg | 2 | 184 | 12.840 | 9.024 | 19,5 % |
| 2a | Niederlage | 6 | 322 | 30.959 | – | – |
| 2b | Niederlage | 8 | 320 | 20.783 | 31.957 | 52,9 % |
| 3a | Sieg | 3 | 666 | 46.304 | – | – |
| 3b | Sieg | 2 | 356 | 64.627 | 179.758 | 24,2 % |

## 5. Was die Simulationen zeigen
- **Mittleres Spiel** (Zeppelin St. 10): Er liefert rund 20 % des eigenen Schadens. Das Lager gibt eine Runde früher auf, und die eigenen Verluste sinken von 303 auf 184.
- **Falsche Truppenwahl** (nur Panzer gegen Infanterie mit Mauer): Der Zeppelin kontert Infanterie und richtet über die Hälfte des Schadens an. Das Gefecht wird knapper, bleibt aber eine Niederlage. Der Zeppelin hilft also, ersetzt aber keine passende Truppenwahl.
- **Spätes Spiel** (Zeppelin St. 25, alle Module 20): rund 24 % des Schadens. Der Sieg kommt eine Runde früher, die eigenen Verluste sinken von 666 auf 356.
- **Duo:** Patrick & Jussi heben den Runden-Schaden des Zeppelins um etwa 15 %. Die Runde-0-Salve fast verdoppeln sie (Mitflug bei „Eiserner Himmel“).

## 6. Offen zur Entscheidung
1. Grundschaden 250 · 1,20^(L−1). Ziel: etwa 15–25 % des Marsch-Schadens.
2. Bombenteppich ×1,5 ab Stufe 5 und die Eiserner-Himmel-Mitflug-Salve ×1,0.
3. Die 4 Module und ihre Werte, dazu Kosten und Zeiten.
4. Der Zeppelin ersetzt den Bomber. Vorschlag zur Übernahme:
   - Bomber-Stufe 1–70 wird umgerechnet auf Zeppelin-Stufe ⌈Stufe · 30 / 70⌉.
   - Die Bauteile werden zu Modulen: Bombenschacht → Bombenschacht, Panzerrumpf → Panzerhülle, Notfallsysteme → Zielsystem, Triebwerke → Triebwerke, jeweils ebenso umgerechnet.
   - Der Bombenabwurf vor dem Kampf entfällt und wird durch den Bombenteppich ersetzt.

**Nächster Schritt nach der Abnahme:**
- Echte Kämpfe auf den Zeppelin umstellen.
- Spielstand-Migration vom Bomber.
- Ausbau-Aufträge mit Beschleunigern.
- Zeppelin-Bildschirm mit Modulen.

---
## 7. Schritt 3b – Im Spiel umgesetzt (Stand 10.12.2026)
Abgenommen und unverändert übernommen: Grundschaden 250 · 1,20^(L−1), Bombenteppich ×1,5 ab Stufe 5, Eiserner-Himmel-Mitflug ×1,0, die 4 Module mit Kosten und Zeiten, die Migration vom Bomber.

**Kämpfe**
- Fliegt der Zeppelin mit (Häkchen im Marsch-Fenster), bekommt `cSide` den Zeppelin. Er hat Schaden je Runde, den Bombenteppich bzw. die Mitflug-Salve in Runde 0, Durchschlag und die Unterstützung der Panzerhülle.
- Das gilt für Rebellenlager und Städte. Die Vorhersage im Marsch-Fenster rechnet den Zeppelin mit ein.
- **Der alte Bomben-Abwurf vor dem Kampf entfällt** (`bombRun` gibt nichts mehr zurück). Der alte pauschale Bomber-Bonus auf Angriff, Verteidigung und Leben entfällt ebenfalls.
- Forschung, angepasst an den Zeppelin:
  - Bombentechnik: +5 % Zeppelin-Schaden je Stufe
  - Flugabwehr-Schutz: DEF, wenn der Zeppelin mitfliegt
  - Strahltriebwerke: Marschtempo mit Zeppelin, dazu das Triebwerke-Modul
- **Kampfbericht:** Der Abschnitt „Kriegs-Zeppelin“ zeigt Stufe, Module, den Schaden gesamt, Runde 0, den Anteil am eigenen Schaden und die Panzerhülle. Alte Bomber-Berichte werden weiter angezeigt.
- Zeppelin-Teile gibt es wie bisher bei Siegen und im Shop.

**Migration** (`migrateAir`, läuft beim Laden alter Spielstände):
- Bomber-Stufe → ⌈Stufe · 30 / 70⌉.
- Die Bauteile werden genauso umgerechnet und auf die Module übertragen, höchstens 20 und höchstens die neue Stufe:
  - Bombenschacht → Bombenschacht
  - Notfallsysteme → Zielsystem
  - Panzerrumpf → Panzerhülle
  - Triebwerke → Triebwerke
- Die alten Werte bleiben unter `S.air.from` gespeichert.
- Beispiel: Bomber St. 35 (Bombenschacht 20, Panzerrumpf 10, Notfallsysteme 5) → Zeppelin St. 15 (Bombenschacht 9, Panzerhülle 5, Zielsystem 3).

**Ausbau und Module mit Beschleunigern**
- Stufe und Module sind Aufträge (`S.zq`). Es läuft immer nur ein Auftrag gleichzeitig, dafür gibt es einen Hangar.
- Bezahlt wird beim Start. Die Grenzen: Stufe höchstens Flugplatz-Stufe, Module höchstens Zeppelin-Stufe und 20.
- Am Timer stehen die Knöpfe „Beschleuniger“ und Gold. Es passen Bau- und Universal-Beschleuniger, auch per „Restzeit abschließen“.
- Der Auftrag erscheint auch als Chip in der Bauleiste.

**Zeppelin-Bildschirm** (Flugplatz)
- Hangar-Bild mit Stufe (max. = Flugplatz), Status (bereit / im Einsatz), Zeppelin-Teile und „Teile kaufen“.
- Werte: Grundschaden, Schaden mit Modulen und Forschung, Bombenteppich, Durchschlag, Bomben-Wucht.
- Ausbau-Box mit Kosten, Teilen und Dauer, bzw. mit dem laufenden Auftrag samt Timer und Beschleunigern.
- 4 Modul-Karten mit Stufe x/20, Wirkung jetzt → nächste Stufe, Kosten, Teilen, Dauer und „Verbessern“.
- Synergie-Box für Jussi & Patrick:
  - Jussis Luftschlag und der Paar-Bonus (nur wenn beide im Marsch sind)
  - Eiserner Himmel + Zeppelin (ab Paar-Stufe 20)
  - der Hinweis, dass Patrick den Zeppelin nur über den Paar-Bonus stärkt
  - Vergleich: Schaden je Runde ohne Offiziere, mit Duo und in Runde 0 mit Duo
- Auf der Weltkarte und im Marsch-Fenster ist der Zeppelin gezeichnet statt des Flugzeugs.
