# Schritt 6 – Offiziere und Kommandanten (Datenmodell v7)

Gegenstück zu den GoG-Wachen. Im Code steht alles in `SOG.officers` (Datei `game/prototype.html`).
Dieser Schritt enthält nur Daten und Formeln. Die Bildschirme dafür kommen danach.

## 1. Seltenheit

| Stufe | Farbe | Max-Stufe | XP-Faktor | Fragmente für Stern 1…5 | Fragmente bei Doppelzug |
|---|---|---|---|---|---|
| Gewöhnlich | Grün | 40 | 1,0 | 10 · 20 · 40 · 80 · 160 | 10 |
| Selten | Blau | 50 | 1,2 | 20 · 40 · 80 · 160 · 320 | 20 |
| Episch | Lila | 60 | 1,5 | 30 · 60 · 120 · 240 · 480 | 30 |
| Legendär | Gold | 80 | 2,0 | 50 · 100 · 200 · 400 · 800 | 50 |

## 2. Formeln

- **XP bis zur nächsten Stufe:** xpNext(L) = round(100 · L^1,6 · XP-Faktor)
- **XP gesamt bis zur Max-Stufe:**
  - Grün (bis 40): 544.664
  - Blau (bis 50): 1.175.302
  - Lila (bis 60): 2.370.502
  - Gold (bis 80): 6.714.276
- **Ausbildungshandbücher:** Handbuch I = 100 XP, II = 1.000 XP, III = 10.000 XP
- **Wert einer Fähigkeit in %:** v(L, S) = (Basis + proStufe · (L − 1)) · (1 + 0,15 · S), dabei ist L die Stufe und S die Zahl der Sterne (0–5)
- **Fähigkeiten freigeschaltet:**
  - Fähigkeit 1 ab Stufe 1
  - Fähigkeit 2 ab Stufe 10
  - Fähigkeit 3 ab Stufe 20
  - Fähigkeit 4 ab Stufe 30
- **Ränge nach Sternen:** Leutnant (0) · Oberleutnant (1) · Hauptmann (2) · Major (3) · Oberst (4) · General (5)
- **Obergrenzen** für die Summe aller Offiziere:

| Bonus | Obergrenze |
|---|---|
| Bauzeit | −35 % |
| Baukosten | −25 % |
| Forschungszeit | −35 % |
| Forschungskosten | −25 % |
| Ressourcenkosten | −25 % |

## 3. Einsatz

- **Basis-Posten:** je Posten genau ein Offizier.
  - Bauleitung ab HQ-Stufe 1
  - Versorgung ab HQ-Stufe 5
  - Forschungsstab ab HQ-Stufe 8
- Im Posten wirken nur die passenden Fähigkeiten:
  - Bauleitung: Bauzeit und Baukosten
  - Versorgung: Produktion und Ressourcenkosten
  - Forschungsstab: Forschungszeit und Forschungskosten
- **Marsch:** bis zu 2 Offiziere pro Marsch. Das Duo belegt beide Plätze.
- Ein Offizier ist entweder im Posten oder im Marsch, nie in beiden.

## 4. Rekrutierung

| Marke | Grün | Blau | Lila | Gold | Fragmente statt Offizier |
|---|---|---|---|---|---|
| Silber | 75 % | 22 % | 3 % | 0 % | 40 % Chance, 3–6 Stück |
| Gold | 30 % | 45 % | 20 % | 5 % | 30 % Chance, 5–10 Stück |

- Ein Gold-Treffer gibt **10 Duo-Fragmente**.
- **Garantie:** spätestens jede 50. Gold-Ziehung ist ein Gold-Treffer.
- Ein doppelter Offizier gibt Fragmente (siehe Tabelle 1).
- Fragmente für einen Offizier, den man noch nicht hat, werden aufbewahrt und beim Freischalten gutgeschrieben.
- Simuliert mit 10.000 Gold-Ziehungen: 5,9 % Gold-Treffer (5 % Grundchance plus Garantie).
- Preis einer Gold-Marke im Shop: 300 Gold (Platzhalter).

## 5. Start-Kader: 10 Offiziere

| Offizier | Seltenheit | Rolle | Fähigkeiten in % (Basis + pro Stufe) |
|---|---|---|---|
| Feldwebel Kraus | Grün | Bau | Bauzeit −2 + 0,10 · Baukosten −1,5 + 0,08 |
| Hauptmann Weber | Grün | Ressourcen | Produktion +3 + 0,12 · Traglast +3 + 0,12 |
| Unteroffizier Hahn | Grün | Infanterie | Inf.-Angriff +2 + 0,08 · Inf.-Verteidigung +2 + 0,08 |
| Leutnant Vogel | Grün | Marsch | Marschtempo +3 + 0,10 · Traglast +2 + 0,08 |
| Major Brandt | Blau | Infanterie | Inf.-Angriff +3 + 0,12 · Inf.-Leben +3 + 0,12 · Marschgröße +2 + 0,06 |
| Hauptmann Roth | Blau | Panzer | Pz.-Angriff +3 + 0,12 · Pz.-Verteidigung +3 + 0,12 · Marschtempo +2 + 0,06 |
| Dr. Elena Sommer | Blau | Forschung | Forschungszeit −3 + 0,12 · Forschungskosten −2 + 0,08 · Produktion +2 + 0,06 |
| Oberst Kranz | Lila | Artillerie | Art.-Angriff +4 + 0,15 · Art.-Leben +3 + 0,12 · Mauer +4 + 0,15 · Leben alle +2 + 0,06 |
| Oberstleutnant Wolff | Lila | Panzer | Pz.-Leben +4 + 0,15 · Pz.-Angriff +3 + 0,12 · Marschgröße +3 + 0,08 · Mörser-Angriff +3 + 0,10 |
| Major Lina Falk | Lila | Bau und Ressourcen | Baukosten −3 + 0,10 · Ressourcenkosten −3 + 0,10 · Bauzeit −3 + 0,10 · Forschungskosten −2 + 0,06 |

Die Bildpfade sind Platzhalter: `assets/commanders/officer_<name>.png`.

## 6. Legendäres Duo: Patrick „Ironclad“ und Jussi „Skyward“

Das Duo ist ein gemeinsamer Datensatz mit gemeinsamer Stufe (1–80), gemeinsamen Sternen (0–5) und Duo-Fragmenten.
Die Kosten für die Sterne entsprechen Gold aus Tabelle 1. Die Bilder liegen in `assets/commanders/legendary_cmd_1` und `legendary_cmd_2`.

| Mitglied | Fähigkeit 1 (ab Stufe 1) | Fähigkeit 2 (ab Stufe 10) | Fähigkeit 3 (ab Stufe 20) |
|---|---|---|---|
| Patrick „Ironclad“ | Pz.-Angriff +5 + 0,15 | Pz.-Leben +4 + 0,12 | Marschgröße +3 + 0,10 |
| Jussi „Skyward“ | Art.-Angriff +5 + 0,15 | Zeppelin-Schaden +6 + 0,20 | Art.-Verteidigung +4 + 0,12 |

**Synergie** (immer aktiv, weil das Duo nur gemeinsam marschiert). Wert = Basis + pro Stern · Sterne:

| Bonus | Basis | pro Stern |
|---|---|---|
| Pz.-Angriff | +3 % | +2 % |
| Art.-Angriff | +3 % | +2 % |
| Marschgröße | +2 % | +2 % |
| Zeppelin-Schaden | +5 % | +3 % |

**Duo-Fähigkeiten:**
- **Eiserner Himmel** (aktiv, ab Stufe 20): In der ersten Kampfrunde feuern Zeppelin und Artillerie eine Vorab-Salve. Schaden = (8 % + 1 % je Stern) des gesamten Artillerie-Angriffs.
- **Unzertrennlich** (passiv, ab Stufe 40): Sind Panzer und Artillerie im Marsch, bekommen alle Truppen + (5 % + 1 % je Stern) Leben.
- **Im Basis-Posten:** Bauzeit −4 % + 0,08 je Stufe.

**Beispielwerte** (Panzer-Angriff von Patrick bzw. Zeppelin-Schaden von Jussi, ohne Synergie):

| Stufe / Sterne | Pz.-Angriff | Zeppelin-Schaden |
|---|---|---|
| Stufe 1, 0 Sterne | 5,0 % | 6,0 % |
| Stufe 20, 0 Sterne | 7,8 % | 9,8 % |
| Stufe 40, 3 Sterne | 15,7 % | 20,0 % |
| Stufe 80, 5 Sterne | 29,5 % | 38,1 % |

Rechenbeispiel: Duo auf Stufe 40 mit 3 Sternen, Werte für den ganzen Marsch inklusive Synergie:

| Bonus | Wert |
|---|---|
| Pz.-Angriff | +24,7 % |
| Art.-Angriff | +24,7 % |
| Marschgröße | +18,0 % |
| Zeppelin-Schaden | +34,0 % |
| Pz.-Leben | +12,6 % |
| Art.-Verteidigung | +12,6 % |

## 7. Migration v6 → v7

- Bisherige Kommandanten werden zu Offizieren und behalten ihre Stufe. Das sind Brandt, Weber, Kranz und Vogel.
- Neu bekommt jeder Spieler:
  - Major Brandt
  - das Duo auf Stufe 1
  - 5 Silber-Marken und 1 Gold-Marke

## 8. Zur Prüfung offen

1. Soll das Duo **ab Start freigeschaltet** sein? Bisher ja, weil ihr beide das Gesicht des Spiels seid. In GoG müsste man es sich über Gold-Ziehungen und Fragmente erarbeiten.
2. Soll das Duo **beide Marsch-Plätze** belegen? Bisher ja. Alternative: Es belegt einen Platz, und ein Offizier kommt dazu.
3. Rekrutierungs-Chancen, Garantie nach 50 Ziehungen und der Preis einer Gold-Marke.
4. Sternfaktor 0,15 je Stern, also +75 % bei 5 Sternen, sowie die XP-Kurve L^1,6.
5. Die Marschgröße ist schon als Wert hinterlegt. Im Spiel gibt es aber noch keine Truppen-Obergrenze pro Marsch. Die kommt mit Schritt 1, der Kampfsimulation.
