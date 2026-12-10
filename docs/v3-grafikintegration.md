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
- `building_tank_hangar`, `building_artillery_position`, `building_mortar_position` und `building_workshop` haben kein Gegenstück im Spiel. Sie stehen als `future.*`-Slots in der Registry, sichtbar in der Grafik-Übersicht.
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
