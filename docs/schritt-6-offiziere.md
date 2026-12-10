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

## 8. Entscheidungen (abgenommen)

1. Das Duo ist ab Start freigeschaltet und belegt beide Marsch-Plätze, mit gemeinsamer Stufe, gemeinsamen Sternen und Synergie.
2. Rekrutierungs-Chancen, Garantie nach 50 Ziehungen, Gold-Marke 300 Gold (Platzhalter), Sternfaktor 0,15 und XP-Kurve L^1,6 bleiben so.
3. Die Marschgröße wird mit Schritt 1 (Kampfsimulation) angeschlossen.

## 9. Prüfprotokoll

Der Code prüft die Offiziers-Daten beim Start selbst (`offValidate()`):
- Gibt es die Seltenheit?
- Stimmt die Zahl der Fähigkeiten?
- Sind alle Wert-Schlüssel bekannt?
- Sind die Zahlen positiv?

Aktuell gibt es keine Fehler.

**Werte auf Stufe 1 und auf Max-Stufe mit 5 Sternen:**

| Offizier | Stufe 1 | Max-Stufe, 5 Sterne |
|---|---|---|
| Kraus (Grün, Stufe 40) | Bauzeit −2 % | Bauzeit −10,3 % · Baukosten −8,1 % |
| Weber (Grün, Stufe 40) | Produktion +3 % | Produktion +13,4 % · Traglast +13,4 % |
| Hahn (Grün, Stufe 40) | Inf.-Angriff +2 % | Inf.-Angriff +9,0 % · Inf.-Verteidigung +9,0 % |
| Vogel (Grün, Stufe 40) | Marschtempo +3 % | Marschtempo +12,1 % · Traglast +9,0 % |
| Brandt (Blau, Stufe 50) | Inf.-Angriff +3 % | Inf.-Angriff +15,5 % · Inf.-Leben +15,5 % · Marschgröße +8,6 % |
| Roth (Blau, Stufe 50) | Pz.-Angriff +3 % | Pz.-Angriff +15,5 % · Pz.-Verteidigung +15,5 % · Marschtempo +8,6 % |
| Sommer (Blau, Stufe 50) | Forschungszeit −3 % | Forschungszeit −15,5 % · Forschungskosten −10,4 % · Produktion +8,6 % |
| Kranz (Lila, Stufe 60) | Art.-Angriff +4 % | Art.-Angriff +22,5 % · Art.-Leben +17,6 % · Mauer +22,5 % · Leben alle +9,7 % |
| Wolff (Lila, Stufe 60) | Pz.-Leben +4 % | Pz.-Leben +22,5 % · Pz.-Angriff +17,6 % · Marschgröße +13,5 % · Mörser-Angriff +15,6 % |
| Falk (Lila, Stufe 60) | Baukosten −3 % | Baukosten −15,6 % · Ressourcenkosten −15,6 % · Bauzeit −15,6 % · Forschungskosten −9,7 % |

**Test der Obergrenzen:** Für den Test wurden Falks Werte künstlich auf 60 % angehoben. Das Ergebnis wurde sauber begrenzt: Bauzeit auf −35 %, Baukosten auf −25 %.
Die Obergrenzen gelten in den Basis-Posten und zusätzlich als Sicherheitsnetz auch für Marsch-Werte.

**Bildpfade des Duos:**
- `assets/commanders/legendary_cmd_1.png` (dazu `imgAlt`: `.jpg`)
- `assets/commanders/legendary_cmd_2.png` (dazu `imgAlt`: `.jpg`)

Beide Formate liegen im Projekt.

## 10. Klarstellung: Lina Falk im Basis-Posten

Im Posten wirken nur die Fähigkeiten, die zum Posten passen:

| Falk sitzt in … | Diese Werte wirken |
|---|---|
| Bauleitung | Bauzeit und Baukosten (beide −15,6 % auf Max-Stufe) |
| Versorgung | Ressourcenkosten (hier: Ausbildungskosten) |
| Forschungsstab | Forschungskosten |

Die Bauzeit in der Max-Tabelle ist also gewollt. Sie zählt aber nur in der Bauleitung.

## 11. Schritt 6b – Bildschirme und Anbindung

- **Kader:** Karten nach Seltenheit sortiert. Farbiger Rahmen, Stufe, Sterne, Status (Posten oder Marsch). Fehlt ein Offizier noch, steht dort der Stand der Fragmente.
- **Detail:**
  - XP-Balken mit den Handbüchern I–III
  - Beförderung mit Fragmenten (Rang und Sterne)
  - Fähigkeiten mit Wert jetzt und auf der nächsten Stufe; gesperrte Fähigkeiten zeigen, ab welcher Stufe sie kommen
  - Posten-Zuweisung
- **Duo-Seite:** beide Porträts, gemeinsame Stufe, Sterne und Duo-Fragmente, Fähigkeiten der beiden Mitglieder, Synergie, Duo-Fähigkeiten.
- **Posten:**
  - drei Posten mit Porträt oder freiem Platz
  - aktueller Bonus mit Obergrenzen
  - Auswahl-Liste, sortiert nach passendem Bonus
  - Anzeige „Für Märsche bereit“
- **Rekrutierung:**
  - Silber- und Gold-Marken, je 1× oder 10× ziehen
  - Chancen-Anzeige und Garantie-Zähler bis zum sicheren Gold-Treffer
  - Kauf einer Gold-Marke
  - Ergebnis-Karten mit Aufdeck-Effekt (neu, doppelt, Fragmente, Duo-Fragmente)
- **Marsch:**
  - zwei Plätze im Angriffs- und Sammel-Fenster; das Duo füllt beide
  - Vorschau der Offiziers-Boni
  - Offiziere im Posten oder unterwegs sind gesperrt
- **Anbindung an die Wirtschaft:** Die Posten wirken jetzt wirklich auf Bauzeit, Baukosten, Forschungszeit, Forschungskosten, Produktion und Ausbildungskosten.
- **XP aus Kämpfen:** Offiziere im Marsch bekommen dieselbe XP wie der Kommandant, wenn sie gegen Rebellen siegen.
- **Startbestand:** 10 Silber-Marken, 2 Gold-Marken, 20 Handbücher I, 3 Handbücher II.
- **Noch offen:** Die Kampf-Boni der Offiziere werden mit Schritt 1 (Kampfsimulation) verrechnet.

## 12. UI v2 – Spielgefühl statt Tabelle (Stand 10.12.2026)
- **Kader:** Karten mit Seltenheits-Rahmen aus Metall (Gold und Lila mit Glanz-Animation), Stufe im Sechseck, Rang als Schulterstück, Sterne, Status-Plakette **STAB** (blau) oder **IM EINSATZ** (rot, pulsierend). Gesperrte Offiziere sind grau, mit Fragment-Leiste.
- **Detail:** großes Porträt, Beförderungs-Box mit nächstem Rang, XP-Leiste, Bücherregal und Fähigkeiten als Symbol-Kacheln mit Flavour-Namen (zum Beispiel Panzerkeil oder Feuerwalze).
- **Duo:** Banner mit Patrick links, Jussi rechts und Wappen in der Mitte. Darunter der Gespann-Bonus als vier große Werte und die Duo-Fähigkeiten als Karten mit Schlachtfeld-Text. Die Zahl steht nur klein als Wert darunter.
- **Stab & Einsatz:** zwei getrennte Zonen. Basis-Stab (blau, „wirkt dauerhaft in der Stadt“) und Einsatz (rot, mit den Gruppen „bereit“ und „unterwegs“).
- **Rekrutierung:** Silber-Büro und Gold-Generalstab mit Medaille und Strahlen. „Goldene Garantie“ zeigt, wie viele Ziehungen es noch bis Legendär sind. Ziehen startet ein Overlay mit verdeckten Karten, die sich nacheinander umdrehen. Der Titel richtet sich nach dem besten Fund.
- **Beförderung:** Overlay mit Rangabzeichen, Stern-Animation und Bonus-Text.
- **Marsch:** Box „Offiziere im Einsatz“ mit zwei Plätzen. Das Duo füllt beide Plätze und ist mit ⚡ verbunden. Darunter Bonus-Chips.
- Platzhalter-Porträt „Bild folgt“ für die 6 Offiziere ohne Bild.
- Die Werte und Formeln sind gegenüber Schritt 6 unverändert, es wurde nur die Darstellung geändert.

## 13. Patrick und Jussi als eigene Karten (Stand 10.12.2026)
- **Kader:** Patrick „Ironclad“ und Jussi „Skyward“ sind jetzt zwei eigene legendäre Karten, wie bei GoG. Jede hat ihr eigenes Porträt, ihren Namen, ihre Rolle und ihren Status (STAB / IM EINSATZ / bereit). Ein kleines ⚡-Schild zeigt den Partner.
- **Einsatz:** Jeder belegt **einen** Marsch-Platz und kann auch allein ziehen oder in den Stab. Das ändert die frühere Entscheidung „Duo belegt beide Plätze“.
- **Eigene Fähigkeiten** wirken immer, auch ohne Partner:
  - Patrick: Panzer-Angriff, Panzer-Leben, Marschgröße
  - Jussi: Artillerie-Angriff, Zeppelin-Schaden, Artillerie-Verteidigung
- **Paar-Bonus:** Die Synergie (Panzer- und Artillerie-Angriff, Marschgröße, Zeppelin-Schaden) und die Duo-Fähigkeiten (Eiserner Himmel, Unzertrennlich) wirken **nur, wenn beide im selben Marsch sind**. Die Formel ist unverändert: `base + perStar · Sterne`.
- **Fortschritt:** Stufe, Sterne, Duo-Fragmente und XP bleiben ein **gemeinsamer** Datensatz (`S.off.duo`). Beide steigen zusammen auf.
- **Stab:** Jedes Mitglied kann einzeln einen Posten besetzen. Der Wert dafür ist unverändert: `basePost`, also Bauzeit `4 % + 0,08 %/Stufe`.
- **Prüfung:** Bei Stufe 20 mit 1 Stern hat Patrick allein +9,03 % Panzer-Angriff. Mit Jussi zusammen sind es +14,03 %, weil der Paar-Bonus +5 % (3 + 2·1) dazukommt.
- **Alte Spielstände:** Ein alter Wert `'duo'` in einem Marsch wird zu Patrick + Jussi. Ein Stab-Posten mit `'duo'` geht an Patrick.
- **Offen zur Entscheidung:** Sollen Patrick und Jussi später **getrennt** aufsteigen, mit eigener Stufe, eigenen Sternen und eigenen Fragmenten?

## 14. Einzelnes Leveln für alle Offiziere und neue Porträts (Stand 10.12.2026, Speicherstand v8)
**Datenmodell**
- `S.off.duo` gibt es nicht mehr. Patrick und Jussi stehen jetzt wie alle anderen in `S.off.owned.patrick` und `S.off.owned.jussi`. Jeder hat eigene Werte für Stufe, XP, Sterne und Fragmente.
- In `OFF.list` haben beide einen normalen Eintrag (`r:'gold'`, `duo:true`), der automatisch aus `OFF.duo.members` erzeugt wird. XP, Handbücher, Beförderung und Fähigkeiten laufen deshalb über dieselben Funktionen wie bei allen Offizieren.
- Beim Start sind beide im Kader, jeweils auf Stufe 1 mit 0 Sternen.

**Rekrutierung**
- Ein Legendär-Treffer (5 % oder die Pity bei der 50. Gold-Ziehung) gibt `duoFragsOnGold` = 10 Fragmente.
- Sie gehen per Zufall zu 50 % an Patrick und zu 50 % an Jussi.
- Testlauf mit 4000 Gold-Ziehungen: 203 Legendär-Treffer, davon 107 für Patrick und 96 für Jussi.

**Paar-Bonus** (nur wenn beide im selben Marsch sind)
- Paar-Sterne = `min(Sterne Patrick, Sterne Jussi)`
- Paar-Stufe = `min(Stufe Patrick, Stufe Jussi)`
- Synergie-Wert = `base + perStar · Paar-Sterne`
- Duo-Fähigkeiten werden frei, wenn die Paar-Stufe 20 (Eiserner Himmel) bzw. 40 (Unzertrennlich) erreicht. Ihr Wert ist `base + perStar · Paar-Sterne`.
- Der schwächere Partner bremst also das Paar. Das ist ein Anreiz, beide zu leveln.
- Beispiel: Patrick hat Stufe 20 mit 2 Sternen, Jussi Stufe 12 mit 1 Stern.
  - Patrick allein: Panzer-Angriff +10,21 %
  - Beide zusammen: Panzer-Angriff +15,21 % (+3 + 2·1)
  - Eiserner Himmel ist noch gesperrt, weil die Paar-Stufe erst 12 ist.

**Migration v7 → v8**
- Alter Duo-Datensatz: Beide übernehmen Stufe, XP und Sterne.
- Duo-Fragmente werden geteilt, Patrick bekommt aufgerundet die Hälfte, Jussi den Rest.
- Ein Posten `'duo'` geht an Patrick.
- Ein laufender Marsch mit `'duo'` wird zu Patrick + Jussi.

**Porträts**
- Alle 12 Offiziere haben ein Porträt, ausgeschnitten aus der Kader-Übersicht.
- Spielgrafiken: `game/sprites/off_<id>.webp` mit 384 px.
- Originale: `assets/commanders/officer_<id>.png` sowie `legendary_patrick_v2.png` und `legendary_jussi_v2.png`.
- Jussi hat jetzt grüne Augen.
- Das Spiel verwendet zuerst `off_<id>`. Die alten Bilder bleiben als Reserve.
- Die Ausschnitte stammen aus einem Übersichtsbild und sind deshalb klein. Die Karten sind scharf, in der großen Detailansicht wirken die Bilder weicher.

**Bildschirme**
- Kader: 12 einzelne Karten.
- Detailansicht von Patrick oder Jussi: eigene Beförderung, eigene Handbücher und eigene Fähigkeiten. Dazu eine Paar-Box mit Stufe und Sternen des Partners und dem Hinweis, dass sich die Paar-Stärke nach dem schwächeren Partner richtet.
- Duo-Bereich: Bei jedem Mitglied stehen eigene Stufe und Sterne, in der Mitte die Paar-Stärke. Unten ist die Box „Einzeln verbessern“ mit einem Sprung zur jeweiligen Detailansicht.
