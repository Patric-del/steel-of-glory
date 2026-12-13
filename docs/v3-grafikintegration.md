# V3-Gesamtpaket: Grafikintegration, Inhaltsgrenzen, Asset-Registry

Quelle: `steel_of_glory_v3_gesamtpaket.zip`. Die Originale liegen unverändert unter `art/v3/`, zusammen mit
`CLAUDE_README.md`, `manifest.json` (Schema 5), `BILD_PROMPTS.md`, Ordnerstruktur und Archiv.

## 1. Was das Paket enthält

| | Anzahl |
|---|---|
| registrierte Grafiken im Manifest | 277 |
| vorhanden (`exists=true`) | 149 |
| davon aktiv im Spiel | 97 |
| davon gesperrte Reserve (nicht im App-Paket) | 52 |
| fehlen noch (Bild-Prompt vorhanden) | 128 |

Alle Grafiken sind Entwürfe (`draft_crop`, `draft_atlas`, `legacy`) und nicht als finale HD-Assets freigegeben.

## 2. Inhaltsgrenzen: Gebäude 26, Truppen T9

- `SOG.caps = {build: 26, tier: 9}` ist der aktuelle Inhaltsstand.
- `MAXL` und `TMAXT` folgen diesen Grenzen. Ausbau, Beförderung, Alles-Max, Flugplatz und Zeppelin-Stufe enden dort.
- Die Design-Obergrenzen `maxBuildLv: 30` und `maxTier: 10` bleiben stehen. Alle Formeln behalten ihren Wert:
  - Kosten und Zeiten
  - `tierGrowth`
  - `tierReqBarracks`
  - Zeppelin-Verhältnis `bmaxFor`
- Ein späteres Update hebt nur `caps` an.
- NPC-Rebellen sind unabhängig vom Spielerstand. Sie nutzen weiter `TDES = maxTier` (Lager Stufe 28–30 = T10, wie in Schritt 1 freigegeben).
- Dadurch bleibt die Server-Funktion `sog-world` im Verhalten gleich. Der Mock-Test mit dem neu erzeugten `model.js` liefert dieselben Ergebnisse, ein neues Deploy ist nicht nötig.
- Migration v8 → v9 setzt alte Spielstände über der Grenze auf 26 / T9 und verwirft laufende Aufträge darüber. Das betrifft nur Alles-Max-Konten.
- In der Oberfläche:
  - Gebäudeblatt: „Höchste Stufe des aktuellen Stands“ plus Hinweis auf die Reserve 27–30.
  - Kaserne: Hinweis auf T10+.
  - Zeppelin: Hinweis auf die Reserve-Stufen.

## 3. Zentrale Asset-Registry

```
art/v3/manifest.json ─┐
art/game-mapping.json ┴─ scripts/build_v3_assets.py ─→ game/sprites/v3_*.webp
                                                   └─→ game/assets-registry.json ─→ window.SOG_ASSETS (scripts-build-html.js)
```

- Das Spiel fragt nur nach **Slots**, nie nach Dateinamen:
  - `arKey('city.hq', Stufe)`
  - `arKey('unit.tank', Rang)`
  - `arOne('icon.gold')`
- Die Registry rechnet die Stufe in die Ausbaustufe (T) um und liefert die Grafik.
- Sie liefert `null`, wenn die Grafik fehlt oder gesperrt ist. Dann zeichnet das Spiel die bisherige Grafik. Kein Spielfeature hängt an einer Datei.
- Stufen-Bänder (in `game-mapping.json`):

  | Gebiet | Bänder |
  |---|---|
  | Gebäude, Stadtansicht, Kartenstadt | 1–5 T1 · 6–10 T2 · 11–17 T3 · 18–26 T4 · 27+ T5 (gesperrt) |
  | Truppen | je Rang ein Bild, 1–9 aktiv, 10–20 gesperrt |
  | Rebellenlager (unabhängig, eigene Festlegung) | 1–5 T1 · 6–12 T2 · 13–20 T3 · 21–30 T4 |
  | NPC-Städte, Sammelpunkte | eigene Bänder, Grafiken fehlen noch |
  | Zeppelin | 1–5 · 6–10 · 11–17 · 18–22 · 23–26 aktiv (T1–T5), T6–T7 Reserve |
  | Zeppelin-Module (Stufe 0–20) | 4er-Bänder |

- Einstellungen → **Grafik: V3-Entwürfe / Klassisch** schaltet alles auf den alten Stand zurück. Der Schalter wird pro Spielstand gespeichert.
- Einstellungen → **Grafik-Übersicht** zeigt alle 277 Einträge mit Status. Ein Tipp auf „fehlt“ zeigt den Bild-Prompt zum Kopieren.

### Bildaufbereitung
- **Truppenbilder** sind unverändert: nur auf 256 px verkleinert und als WebP gespeichert, kein Freistellen, keine Farbänderung.
- **Gebäude-, Lager- und Markerausschnitte** (dunkler Hintergrund) werden automatisch freigestellt (Randmodell + GrabCut). Reste von Rahmenlinien und Nachbarmotiven aus dem Atlas werden verworfen.
- **Kartenstädte** (Gelände-Hintergrund) bekommen eine weiche Ellipsenmaske.
- **Allianzflagge** (schwarz auf dunkel) wird nicht freigestellt und als Kartenbild verwendet.
- **Icons**: 144 px.
- **Stadtansichten**: volle Breite.
- Neu bauen nach einem Grafik-Update:

  ```
  python3 -I scripts/build_v3_assets.py && node scripts-build-html.js
  ```

## 4. Zuordnung nach Spielfunktion

| Grafik | Spielfunktion |
|---|---|
| `building_hq_t1–t4` | Hauptquartier in der Stadt + Gebäudeblatt |
| `building_refinery_t1–t4` | Raffinerie (Treibstoff) |
| `city_interior_t1–t4` | Stadtansicht im HQ-Blatt nach HQ-Stufe. Nur Referenz, die interaktiven Gebäude bleiben eigene Objekte, keine doppelten Gebäude. Für den Ladebildschirm ist das Breitbild zu flach (wird unscharf), dort bleibt das bisherige Bild |
| `map_city_t1–t4` | eigene Stadt und echte Spielerstädte auf Welt- und Königreichskarte (nach HQ-Stufe) |
| `building_rebel_camp_t1–t4` | Rebellenlager auf der Karte (nach Lagerstufe) + Zielblatt |
| `building_high_command_t4` | Zentrales Oberkommando in der Königreichsmitte (Kulisse, Eroberung mit Allianz-Modul) |
| `map_marker` | Auswahlmarker (Ziel / Feld), eigene Ebene |
| `map_battle` | Marker über Zielen mit laufendem Angriff |
| `map_flag` | Allianz-Seite |
| `map_route` | registriert. Die Marschroute zeichnet das Spiel weiter selbst (dynamische Linie). Die Grafik ist für die Routen-Legende vorgesehen |
| `map_city` (Legacy-Symbol) | registriert als neutraler Stadtmarker |
| `building_npc_city`, `building_gather_point`, `building_rebel_camp` (Legacy-Symbole) | Kopfbild im Zielblatt |
| `unit_infantry/tank/artillery/mortar_t1–t9` | Kaserne: Liste, Großbild, Rangleiste I–IX + Schloss T10–20 |
| `icon_res_*`, `icon_currency_gold` | Rohstoff- und Goldsymbole überall |
| `icon_currency_vip` | VIP-Punkte |
| `icon_speedup_*` | Beschleuniger (Dauer-Etikett bleibt) |
| `icon_zeppelin_parts` | Zeppelin-Teile (Flugplatz, Shop) |
| `icon_shop` | Shop-Knopf (Geschenk) |
| `icon_attack` | Angreifen-Knopf, gewonnene Angriffe in Berichten |
| `icon_battle` | verlorene Angriffe |
| `icon_defend` | Verteidigungsberichte |
| `icon_target` | Spähberichte |
| `icon_counter` | registriert, für die Konter-Anzeige vorgesehen |
| `icon_package_basic/premium` | Shop-Angebote |

**Nicht automatisch gleichgesetzt** (README):
- `building_tank_hangar`, `building_artillery_position`, `building_mortar_position` und `building_workshop` sind seit 13.12.2026 echte Gebäude (Slots `city.hangar`, `city.artpos`, `city.mortar`, `city.workshop`, siehe Abschnitt 10).
- `rations_factory`, `fuel_refinery`, `zeppelin_hangar` und alle `*_t6` bleiben unzugeordnet.
- Zuordnungen nach Spiellogik:
  - Farm → `ration_factory`
  - Raffinerie → `refinery`
  - Flugplatz → `zeppelin_dock`

Neue Gebäude (Panzerhangar, Artillerie-, Mörserstellung) wären neue Spielinhalte mit eigenen Formeln. Sie kommen wie bisher erst als Modell-Vorschlag.

## 5. Fehlende Grafiken (128)

| Bereich | fehlt |
|---|---|
| Gebäude T1–T5 | Kaserne, Forschung, Lagerhaus, Lazarett, Stahlwerk, Munitionsfabrik, Rationenproduktion, Zeppelin-Dock, Befestigung, Mörserstellung, Werkstatt |
| Karte | NPC-Stadt T1–T5, Sammelpunkt T1–T5 |
| Stadt | Grundgerüst `city_interior_base` (leere Szene für feste Bauplätze) |
| Zeppelin | Hauptschiff T1–T7, 4 Module × T1–T7 |
| Legacy | alte `*_t6`-Pfade und ältere Familien (unzugeordnet) |

- Bis eine Grafik da ist, zeigt das Spiel die bisherige.
- Der Prompt jeder fehlenden Datei steht in `art/v3/BILD_PROMPTS.md`, im Manifest und in der Grafik-Übersicht im Spiel.
- Nach dem Rendern: Datei in `art/v3/assets/...` legen, im Manifest `exists: true` setzen, Build-Befehl aus Abschnitt 3 ausführen.

## 6. Vorbereitung auf Erweiterungen und Monetarisierung

- **Shop-Katalog `SOG.shop.products`**: Produkt-ID (Store-Kennung), Preis, Belohnungen und Grafik-Slot sind getrennte Felder.
  - Der Anzeigepreis wird aus `price` formatiert.
  - Die Belohnung wird gutgeschrieben. Im fertigen Spiel geschieht das erst nach serverseitiger Kaufprüfung (App Store / Google Play), wie im README gefordert.
- **Inhalts-Updates**:
  - `caps` anheben
  - Reserve-Grafiken freigeben: im Manifest `reserve:false` bzw. Mapping-Grenze anpassen
  - neu bauen
  - Formeln und Spielstände bleiben gültig.
- **Neue Gebäude oder Module**: Slot in `game-mapping.json` eintragen, Grafiken erscheinen automatisch. Die Spiellogik kennt nur den Slot.

## 7. Bespielbare Stadt-Innenansicht (Stufenbilder von Patric, 10.12.2026)

- **Quelle:** 5 Stufenbilder (1670 × 941, 16:9) unter `art/city-hd/`. Das Paket hat ein eigenes Manifest im V3-Format und liegt dort zusammen mit den Hotspots.
  - Der Build liest es über `extra_manifests` aus `art/game-mapping.json`.
  - T1–T4 sind aktiv (HQ-Stufe 1–5 / 6–10 / 11–17 / 18–26).
  - T5 ist gesperrte Reserve und nicht im App-Paket.
  - Die alten flachen Panoramen `city_interior_t*` sind in der Registry als „ersetzt“ markiert und werden nicht mehr ins App-Paket gebaut.
- **Darstellung:**
  - Die Bilder werden in voller Auflösung eingebaut. Es gibt keinen Zuschnitt und kein Freistellen.
  - Die Ansicht füllt den Bildschirm (Hochformat: volle Höhe, seitlich verschiebbar). Verschieben und Zoomen gehen bis 2,6 ×, ohne dass dunkle Ränder sichtbar werden.
  - Beim Wechsel der Ausbaustufe wird automatisch auf das Hauptquartier zentriert.
  - Bei „Grafik: Klassisch“ oder fehlendem Bild erscheint die bisherige Stadt.
- **Hotspots** (`hotspots` im Manifest, je Stufe eine Ellipse pro Gebäudegruppe in Bildpixeln):

  | Gruppe | Bauplätze |
  |---|---|
  | Hauptquartier, Kaserne, Forschung, Lazarett, Lagerhaus, Flugplatz/Zeppelin-Dock, Mauer/Tor | je einer |
  | Stahlwerke | 3 |
  | Raffinerien | 2 |
  | Munitionsfabriken | 2 |
  | Farmen | 4 |

  - Auf T1 liegen noch nicht abgebildete Gebäude auf den freien Bauflächen.
  - Hotspots verschieben: Werte im Manifest ändern und neu bauen.
- **Badges** haben eine feste Bildschirmgröße und bewegen sich mit der Ansicht. Sie zeigen:
  - die Stufe (bei Gruppen „Anzahl × Höchststufe“)
  - ein grünes ↑, wenn ein Ausbau jetzt möglich ist
  - einen Hammer mit Fortschritt und Restzeit, solange ein Bau läuft
  - eine Rohstoffblase, wenn es etwas einzusammeln gibt. Ein Tipp auf die Blase sammelt direkt ein.
- **Aktionsmenü beim Antippen** (Gebäude leuchtet auf):
  - Name, Stufe und Status
  - **Details/Übersicht**: Gebäudeblatt. Bei Gruppen eine Liste aller Bauplätze.
  - **Ausbau**: direkt, wenn möglich; sonst öffnet sich das Blatt mit dem Grund.
  - **Tempo**: Beschleuniger-Fenster
  - **Sammeln**
  - Direktsprung: **Truppen** (Kaserne T1–T9), **Forschung**, **Zeppelin** (Module), **Heilen**
- **Grenzen:** Ausbau läuft über das bestehende `act.up`. Gebäude enden bei 26; dann zeigt das Menü „Maximum – Update-Reserve“. Truppen-Ränge, Shop und Weltkarte bleiben unverändert.
- **Schärfe:** Die Vorlage ist 1670 px breit. Auf Handys mit 3-facher Pixeldichte wird das Bild beim Füllen der Höhe etwa 2,5-fach vergrößert und wirkt etwas weich. Für gestochen scharfe Darstellung bräuchte es dieselben Bilder in rund 4000 px Breite.

## 8. GoG-Blick und -Spielfluss (13.12.2026)

- **Freie Bühne:** Die Kamera rechnet mit dem Bereich zwischen Rohstoffleiste, unterer Leiste und Seitenknöpfen (`ciSafe`). Im Querformat zählt die Knopfreihe oben mit.
- **Zoom:**
  - Ganz herausgezoomt steht die ganze Festung frei in diesem Bereich. Dahinter liegt die abgedunkelte, weichgezeichnete Landschaft. Sie wird ohne Canvas-Filter erzeugt und läuft daher auch in iOS-WebViews.
  - In der Grundansicht füllt die Festung im Hochformat die Höhe, im Querformat etwa 85 % der Breite.
  - Hineinzoomen geht bis etwa 2,4-fach.
- **Kamera:**
  - Ziehen ist am Rand leicht elastisch und federt zurück.
  - Nach schnellem Wischen gleitet die Ansicht mit Nachlauf weiter.
  - Weiche Kamerafahrten beim Antippen eines Gebäudes, beim HQ-Ausbau und beim Wechsel der Ausbaustufe (Fahrt zum Hauptquartier).
- **Antippen:**
  - Das Gebäude bekommt einen Lichtschein und einen umlaufenden, gestrichelten Ring. Die Kamera holt es leicht vergrößert in die Bildmitte.
  - Darunter erscheinen runde Schnellaktionen im Bogen, kein Fenster: Details/Übersicht, Ausbauen (mit Dauer oder Grund: Rohstoffe fehlen, Bautrupp belegt, HQ zuerst), Beschleunigen, Einsammeln und je nach Gebäude Ausbilden, Forschung, Zeppelin oder Heilen.
  - Fehlt unten der Platz, klappt der Bogen über das Dach.
  - Ziehen schließt die Auswahl.
- **Anker am Gebäude:**
  - Eine Schild-Plakette am Gebäudefuß zeigt die Stufe, bei Gruppen mit „×Anzahl“. Daneben erscheint ein grüner Pfeil, wenn ein Ausbau sofort möglich ist.
  - Ein Fortschrittsbalken zeigt laufenden Bau, Ausbildung und Heilung.
  - Über dem Dach schweben Blasen:
    - Rohstoffe: Tippen sammelt ein.
    - Fertige Truppen und Geheilte: Tippen bestätigt. Die Einheiten sind wie bisher bereits gutgeschrieben, die Spiellogik bleibt unverändert.
  - Weit herausgezoomt blenden die Plaketten aus.
- **Hotspots:** Lazarett und Farmen sind auf T3/T4 getrennt. Die automatische Prüfung bestätigt, dass kein Hotspot-Mittelpunkt in einem anderen liegt.
- **HUD:** „Empfohlene Aufgabe“ ist jetzt eine einzeilige Auftragszeile über der Leiste. Mit „‹“ lässt sie sich zu einem Abzeichen einklappen. Die Seitenknöpfe sind im Hochformat kleiner.
- **Untermenüs:**
  - Kaserne: Der Ausbilden-Knopf bleibt unten sichtbar. Einheitennamen werden nicht mehr vom Bild überdeckt.
  - Offiziere: Köpfe werden nicht mehr angeschnitten, die Rangsteine haben mehr Abstand, Kopfzeile und Reiter passen aufs Handy.

## 9. Festes Querformat und Ränder (13.12.2026)

- **`app.json`:**
  - `orientation: landscape`
  - iOS: nur `LandscapeLeft` und `LandscapeRight`, `requireFullScreen`
  - Plugin `expo-screen-orientation` mit `initialOrientation: LANDSCAPE`
  - Die nativen Einträge wirken erst ab dem nächsten App-Build. Die Sperre im Code wirkt sofort, auch per Update.
- **`App.tsx`:**
  - Die Ausrichtung wird beim Start und nach jeder Rückkehr aus dem Hintergrund auf Querformat gesperrt.
  - Die WebView läuft randlos, die Stadt liegt also auch hinter der Notch.
  - Die nativen Ränder gehen als `--sa-left/right/top/bottom` ins Spiel. Der Build ersetzt `env(safe-area-inset-*)` durch `var(--sa-*, env(…))`, damit iOS und Android gleich rechnen.
- **Spiel:**
  - Die Bühne der Stadt, Vollbild-Menüs, Panels, Blätter und Schließen-Knöpfe halten die Ränder ein.
  - Auftragszeile und Berichte-Ticker enden vor der Navigationsleiste. Ist zu wenig Platz, wird der Ticker ausgeblendet.
  - Im Querformat füllt die Grundansicht die ganze Breite.
- **Prüfung** (`/tmp/lscheck.py`, automatisiert):
  - 13 Ansichten × 4 Geräte: iPhone 14 mit Notch, iPhone Pro Max, iPhone SE, Android
  - Geprüft wird auf Knöpfe außerhalb der Ränder, angeschnittene Knöpfe, zu kleine Tippflächen und Überlappungen im HUD.
  - Ergebnis: 0 Befunde außer Listeninhalten, die beim Scrollen unter den Home-Indikator laufen. Das ist erlaubt; der untere Abstand ist eingebaut.

## 10. Grenzland-Start und vier neue Gebäude (13.12.2026)

**Grenzland-Start.** Neue Spieler bekommen ihren Startplatz nur noch im Grenzland (äußerer Ring, Abstand ≥ 196 Felder zur Mitte). Das Hinterland hat `spawn:false`. Die Mitte mit dem Oberkommando bleibt Fernziel für Allianzen. Bereits vergebene Städte bleiben, wo sie sind: der Server ruft `spawnCityPos` nur auf, wenn ein Spieler noch keine Stadt hat.

**Neue Gebäude** (Stufe 1–26, 27–30 gesperrt wie alle Gebäude; jede Stufe höchstens HQ-Stufe):

| Gebäude | Freischaltung | Bonus je Stufe | bei Stufe 26 |
|---|---|---|---|
| Panzerhangar (`hangar`) | Kaserne 5 | Panzer-Angriff +1 %, Panzer-Leben +0,5 %, Marschtempo +1 % × Panzeranteil | +26 % / +13 % / bis +26 % |
| Artilleriestellung (`artpos`) | Kaserne 8 | Artillerie-Angriff +1,5 %, Artillerie-Verteidigung +0,5 % | +39 % / +13 % |
| Mörserstellung (`mortar`) | Kaserne 12 | Mörser-Angriff +1 %; gegen Städte und Lager zusätzlich Angriff aller Truppen +0,5 %; gegnerische Mauer −2 % | +26 % / +13 % / −52 % |
| Werkstatt (`workshop`) | HQ 6 | Ausrüstung bis Werkstatt-Stufe | 4 Teile bis Stufe 26 |

Werkstatt-Ausrüstung (sofort schmieden/aufwerten gegen Stahl, Munition, Treibstoff): Kommandohelm Rohstoffproduktion +0,8 %/St., Marschstiefel Marschtempo +0,6 %/St., Dienstwaffe Angriff +0,5 %/St., Schutzweste Verteidigung +0,5 %/St.

Deckel bleiben: Marschtempo aus Offizieren, VIP, Zeppelin, Hangar und Stiefeln zusammen höchstens +50 %, Produktion aus Offizieren, VIP und Helm höchstens +60 %.

Technik: `TYPES[t].req` ersetzt die Sonderregel für den Flugplatz (`reqMiss`). Kampfboni laufen als Posten „Gebäude“ und „Ausrüstung“ durch `cSide` (Angriff, eigene Verteidigung, Server). `siegeWall` ersetzt beim Stadtangriff `wallFactor`. Alte Spielstände (v9) bekommen die vier Bauplätze mit Stufe 0 und eine leere Ausrüstung, ohne Versionswechsel.

**Grafik.** Stadt-Innenansicht: eigene Hotspots je Ausbaustufe T1–T5 (T1 freie Bauflächen, T2–T4 passende Bauten im Bild). Klassische Stadt: vier freie Bauplätze vor der Mauer unten links, gezeichnet als Ersatzgrafik. Infokarte: Panzerhangar und Artilleriestellung T1–T4 aus V3, Mörserstellung und Werkstatt zeigen „Grafik folgt“.

Fehlende 2D-Bilder: `building_mortar_position_t1–t4`, `building_workshop_t1–t4`, Ausrüstungs-Symbole (Helm, Stiefel, Waffe, Weste), eigene Klassik-Grafiken für alle vier Gebäude. Ablage über `art/` + `scripts/build_v3_assets.py`, das Spiel nimmt sie dann automatisch.

## 11. GoG-Feinschliff: nahtlose Stadt, HUD, Forschung (13.12.2026)

- **Nahtlose Stadt:** Herauszoomen endet, sobald die Stadt den Bildschirm füllt; es bleibt kein „Bild im Bild“. Beim elastischen Überziehen geht die Festung mit weicher Kante in eine gespiegelte, weichgezeichnete Fortsetzung mit Dunst über. Diese Umgebung bewegt sich leicht langsamer (Parallax), Wolkenfetzen am Rand leicht schneller. Das gibt Tiefe beim Ziehen, Nachlaufen und Zoomen (`ciBackdrop`, `ciFeather`, `ciClouds`).
- **HUD:** Obere Schnellknöpfe mit kurzen Beschriftungen auf eigenen kleinen Schildern und mehr Abstand; die Event-Restzeit sitzt als Abzeichen am Knopf. Unten liegt eine durchgehende Metallleiste mit Welt-Knopf, Berichte-Zeile und Menü statt einzelner Kästen. Der Auftrag liegt darüber, der Hinweis „Ziehen zum Bewegen“ blendet nach 7 s aus.
- **Einstellungen:** goldener Zahnrad-Knopf neben dem Ton. Der blaue Zahnrad-Knopf gehört zu Expo Go (Entwicklerwerkzeug) und ist in einer echten App nicht vorhanden. Ausblenden in Expo Go: Gerät schütteln → „Tools button“ aus.
- **Forschung:** Im Querformat stehen die Bereiche links als Spalte, der Baum hat rechts einen eigenen Scrollbereich mit weichen Rändern. Unter der Kopfleiste läuft nichts mehr durch. Jede Technik hat ein eigenes Motiv aus der Registry (`TICO`, klassischer Ersatz, sonst Bereichs-Medaillon). Truppen-Forschung zeigt die Einheit mit Abzeichen für Angriff, Verteidigung oder Leben. Zustände: gesperrt (Schloss), offen, läuft, Maximum. Dazu kommt ein Fortschrittsbalken.

## 12. Spielschleife wie GoG: Kapitel, Tagesaufgaben, Werkstatt-Wartezeit, Armee, Märsche (13.12.2026)

- **Werkstatt mit Wartezeit:** Schmieden läuft als Auftrag (`S.gq`) mit GoG-Wartezeit: Stufe 1 = 2 Min., Stufe 26 ≈ 17 Std. Bauwesen und Bautempo-Boni kürzen die Zeit. Es kann immer nur ein Teil gleichzeitig geschmiedet werden. Beschleuniger (Bau und Universal) und Gold wirken wie bei Bau und Forschung. Fortschritt erscheint in der Werkstatt, als Chip oben links und als Balken im Stadtbild; dazu kommt ein Ring-Knopf „Tempo“.
- **Kapitel-Aufgaben:** 6 Kapitel (Brückenkopf → Großmacht) mit insgesamt 36 Aufgaben, Fortschrittsanzeige je Aufgabe und Kapitel-Truhe. Die Auftragszeile zeigt immer die nächste Kapitel-Aufgabe, zuerst eine abholbare.
- **Tägliche Aufgaben:** 9 Tätigkeiten mit Aktivitätspunkten und 4 Truhen (20/50/80/110). Sie zählen automatisch mit: Bau, Ausbildung, Forschung, Rebellen, Sammeln, Einsammeln, Heilen, Schmieden und Geschenk. Rücksetzung täglich.
- **Armee im Vollbild:** Einheitenkarten mit Bild, Stufe, Zahlen (Stadt, Marsch, verwundet), Werten mit allen Boni, Tempo und Konter. Rechts stehen die Märsche mit Ziel, Restzeit und Fortschritt.
- **Märsche auf einen Blick:** Jeder Marsch hat oben links einen eigenen Chip (Art, Ziel, Restzeit, Balken). Antippen springt auf der Karte zum Ziel.
- **Kampfbericht:** Ein eigener Abschnitt „Deine Boni im Kampf“ (Gebäude, Ausrüstung, Forschung, VIP, Offiziere) zeigt die Werte je Truppenart. Der Mauerbonus nennt den Abzug durch die Mörserstellung.
- **Einheiten-Abzeichen:** runde Porträts aus der Registry statt Buchstaben-Kästchen.
- **Testwerkzeuge:** „Max“ ist aus der Schnellleiste entfernt; der Testmodus liegt jetzt unter Einstellungen → Team-Werkzeuge.
- **Feedback:** Fertige Gebäude melden „+120 Macht“ im Stadtbild und als Meldung.
