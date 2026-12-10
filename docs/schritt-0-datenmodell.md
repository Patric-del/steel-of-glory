# Schritt 0 – Datenmodell v6 (Steel of Glory)

Alle Zahlen stehen im Code in einem einzigen Block: `const SOG = {...}` in `game/prototype.html`.
Wenn sich hier ein Wert ändert, ändert er sich überall im Spiel.

## Ressourcen

Es gibt vier Ressourcen: Rationen (`food`), Stahl (`steel`), Treibstoff (`fuel`) und Munition (`ammo`).
Munition ersetzt das bisherige Geld. Produziert wird sie in der Munitionsfabrik, die vorher „Bank“ hieß.

## Truppen (Werte für T1)

| Gattung | Rolle | Reihe | Angriff | Vert. | Leben | Last | Macht | Tempo | Kosten | Zeit (s) | Kaserne |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Infanterie | Schild/Front | 1 | 10 | 12 | 30 | 6 | 10 | 1,00 | 20 Rat. · 8 Stahl | 1,2 | 1 |
| Panzer | Durchbruch | 2 | 22 | 20 | 70 | 12 | 30 | 1,20 | 50 Stahl · 30 Treib. · 8 Mun. | 3,0 | 2 |
| Artillerie | Fernkampf | 3 | 30 | 8 | 25 | 4 | 30 | 0,90 | 35 Stahl · 15 Treib. · 20 Mun. | 3,0 | 3 |
| Mörser | Belagerung | 4 | 18 | 10 | 35 | 5 | 25 | 0,75 | 40 Stahl · 20 Treib. · 30 Mun. | 3,5 | 4 |

- Die Spalte „Reihe“ ist schon hinterlegt (1 = vorne). Benutzt wird sie erst in Schritt 1, wenn die Kampfsimulation die Reihen auswertet.
- Ein Marsch ist so schnell wie seine langsamste Gattung.

## Stufen

- Gebäude: Stufe 1–30
- Truppen: T1–T10
- Wert(T) = Wert(T1) · 1,35^(T−1). T10 ist damit 14,9-mal so stark wie T1.
- Benötigte Kasernenstufe für T1…T10: 1, 3, 6, 9, 12, 15, 18, 22, 26, 30
- Beförderung:
  - Kosten = T1-Kosten · 60 · aktuelles Tier
  - Dauer = 40 s · Tier

## Konter

- Infanterie schlägt Panzer, Panzer schlagen Artillerie, Artillerie schlägt Infanterie.
- Schaden gegen die gekonterte Gattung: × 1,6
- Schaden gegen die Gattung, die einen kontert: × 0,7
- Mörser im Feld:
  - Sie machen × 0,8 Schaden.
  - Sie erleiden × 1,2 Schaden.

## Mauer und Belagerung

- Mauerbonus der Verteidiger je Mauerstufe:
  - Spieler: +10 % auf Angriff, Verteidigung und Leben
  - NPC-Städte: +5 %
- Mauerfaktor = max(0, 1 − Mörser-Anteil im Angreifer-Heer · 2,5)
- Ab 40 % Mörser ist die Mauer also wirkungslos.

## Migration v5 → v6

Alte Spielstände werden beim Laden einmal umgerechnet:

- Geld wird zu Munition.
- Feldjäger werden zu Mörsern. Das gilt für Truppen, Stufe, Verwundete, Märsche, Berichte, Weltkarten-Heere und Rohstofffelder.
- Die Forschungen zu Feldjägern gehen auf die Mörser über.
- Spieldaten echter Spieler, die noch einen alten Stand haben, werden beim Empfang umgerechnet.

## Zur Prüfung offen

1. **Konter-Richtung:** Stimmt Infanterie > Panzer > Artillerie > Infanterie mit der GoG-Logik überein?
2. **Konter-Faktoren:** Die genauen GoG-Werte sind nicht öffentlich. Die Faktoren 1,6 und 0,7 sind Platzhalter.
3. **Wachstum pro Tier:** 1,35 ist ein angenommener Wert.
4. **Mörser:** Feldschwäche (0,8 / 1,2) und Mauerbruch (2,5) sind angenommene Werte.
