#!/usr/bin/env python3
"""V3-Grafikpaket → Spiel.

Liest art/v3/manifest.json (verbindlich) und art/game-mapping.json (Zuordnung Spielfunktion → Asset-Familie),
erzeugt game/sprites/v3_<id>.webp für alle vorhandenen, aktiven Grafiken und schreibt die zentrale
Asset-Registry game/assets-registry.json (wird von scripts-build-html.js als window.SOG_ASSETS eingebettet).

Regeln aus CLAUDE_README.md:
- nur Einträge mit exists=true laden; fehlende nie vortäuschen (Registry: k=null + Bild-Prompt)
- Truppenbilder unverändert lassen (nur verkleinert/als WebP kodiert, keine Bildbearbeitung)
- Gebäude ab Stufe 27 (T5), Truppen ab Rang 10, Zeppelin ab Stufe 6 = gesperrte Reserve → nicht ins App-Paket
- Originale bleiben unangetastet in art/v3

Aufruf:  python3 -I scripts/build_v3_assets.py   (braucht pillow, numpy, opencv-python-headless)
"""
import json, os, re, sys
import numpy as np, cv2
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V3 = os.path.join(ROOT, 'art', 'v3')
OUT = os.path.join(ROOT, 'game', 'sprites')
REG = os.path.join(ROOT, 'game', 'assets-registry.json')


def bgdiff(f):
    """Abstand jedes Pixels zu einem Hintergrundmodell aus den Bildrändern (Verlauf links/rechts bzw. oben/unten)."""
    h, w, _ = f.shape
    f = f.astype(np.float32)
    L = np.median(f[:, :4], axis=1); R = np.median(f[:, -4:], axis=1)
    t = np.linspace(0, 1, w)[None, :, None]; row = L[:, None, :] * (1 - t) + R[:, None, :] * t
    T = np.median(f[:4], axis=0); B = np.median(f[-4:], axis=0)
    s = np.linspace(0, 1, h)[:, None, None]; col = T[None] * (1 - s) + B[None] * s
    return np.minimum(np.linalg.norm(f - row, axis=2), np.linalg.norm(f - col, axis=2))


def cutout(path, trim=(3, 3, 10, 3), up=2, thr=22):
    """Freistellung eines Konzept-Ausschnitts mit dunklem Hintergrund (draft_crop): Randmodell + GrabCut."""
    im = np.array(Image.open(path).convert('RGB'))
    t, l, r, b = trim
    im = im[t:im.shape[0] - b, l:im.shape[1] - r]
    im = cv2.resize(im, None, fx=up, fy=up, interpolation=cv2.INTER_CUBIC)
    h, w, _ = im.shape
    d = bgdiff(im)
    m = np.full((h, w), cv2.GC_PR_BGD, np.uint8)
    m[d > thr] = cv2.GC_PR_FGD; m[d > thr * 2.2] = cv2.GC_FGD; m[d < thr * .45] = cv2.GC_BGD
    e = max(2, int(min(h, w) * .02)); m[:e] = m[-e:] = cv2.GC_BGD; m[:, :e] = m[:, -e:] = cv2.GC_BGD
    cv2.grabCut(cv2.cvtColor(im, cv2.COLOR_RGB2BGR), m, None, np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK)
    fg = np.where((m == 1) | (m == 3), 255, 0).astype(np.uint8)
    fg = cv2.morphologyEx(fg, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(fg)
    if n > 1:
        k = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA]); keep = np.zeros_like(fg)
        for i in range(1, n):
            x, y, bw, bh, ar = st[i]
            thin = bh < h * .08 or bw > bh * 8                     # Reste der Rahmenlinien
            edge = (x <= e + 2 or x + bw >= w - e - 2) and ar < st[k, cv2.CC_STAT_AREA] * .25   # Nachbarmotiv im Atlas
            if i == k or (ar > st[k, cv2.CC_STAT_AREA] * 0.02 and not thin and not edge): keep[lab == i] = 255
        fg = keep
    ff = fg.copy(); mk = np.zeros((h + 2, w + 2), np.uint8); cv2.floodFill(ff, mk, (0, 0), 255); fg = fg | cv2.bitwise_not(ff)
    a = cv2.GaussianBlur(fg, (5, 5), 0)
    out = np.dstack([im, a]); ys, xs = np.where(a > 20)
    return Image.fromarray(out[ys.min():ys.max() + 1, xs.min():xs.max() + 1], 'RGBA')


def ellipse_mask(path):
    """Kartenstadt-Ausschnitt mit Geländehintergrund: weiche Ellipse um die Stadt (kein hartes Rechteck auf der Karte)."""
    im = Image.open(path).convert('RGB'); w, h = im.size
    a = np.zeros((h, w), np.uint8)
    cv2.ellipse(a, (w // 2, int(h * .55)), (int(w * .47), int(h * .44)), 0, 0, 360, 255, -1)
    a = cv2.GaussianBlur(a, (0, 0), max(3, w * .035))
    return Image.fromarray(np.dstack([np.array(im), a]), 'RGBA')


def fit(im, maxw):
    if im.width > maxw:
        im = im.resize((maxw, round(im.height * maxw / im.width)), Image.LANCZOS)
    return im


def tier_of(aid):
    m = re.match(r'.*_t(\d+)$', aid)
    return int(m.group(1)) if m else None


def family(aid):
    m = re.match(r'(.*)_t\d+$', aid)
    return m.group(1) if m else aid


def main():
    man = json.load(open(os.path.join(V3, 'manifest.json'), encoding='utf-8'))
    gm = json.load(open(os.path.join(ROOT, 'art', 'game-mapping.json'), encoding='utf-8'))
    caps = gm['caps']
    # Zusatzpakete (z. B. art/city-hd) im selben Manifest-Format; Pfade relativ zum Paketordner
    extra, hotspots = [], {}
    for mp in gm.get('extra_manifests', []):
        em = json.load(open(os.path.join(ROOT, mp), encoding='utf-8')); base = os.path.dirname(os.path.join(ROOT, mp))
        for a in em['assets']: extra.append(dict(a, _base=base))
        if 'hotspots' in em: hotspots = {'size': em.get('size'), 'tiers': em['hotspots']}
    sup = gm.get('superseded', {})
    os.makedirs(OUT, exist_ok=True)
    for f in os.listdir(OUT):
        if f.startswith('v3_'): os.remove(os.path.join(OUT, f))
    assets, made, kb = {}, 0, 0
    for a in man['assets'] + extra:
        aid, fam, t = a['id'], family(a['id']), tier_of(a['id'])
        unit = fam.startswith('unit_')
        if unit: locked = t > caps['unit']
        elif fam.startswith('zeppelin_'): locked = t is not None and t > caps['zeppelin_visual']
        else: locked = bool(a.get('reserve'))
        # Bild liegt schon im Ordner, obwohl das Manifest „fehlt“ sagt → automatisch nutzen (Patric legt nur die Datei ab)
        src0 = os.path.join(a.get('_base', V3), a['path'])
        if not a['exists'] and os.path.isfile(src0):
            a = dict(a, exists=True, status=a['status'] + '+datei')
        e = {'f': fam, 't': t, 'st': a['status'], 'ex': bool(a['exists']), 'lk': locked, 'k': None}
        if a.get('legacy_unmapped'): e['legacy'] = True
        if a.get('quality_note'): e['q'] = a['quality_note']
        if fam in sup: e['sup'] = sup[fam]
        if not a['exists']:
            e['p'] = a['prompt']; e['d'] = a.get('description', '')
        elif not locked and fam not in sup:
            src = os.path.join(a.get('_base', V3), a['path'])
            if unit:                                     # Truppenbilder unverändert – nur skaliert
                im = fit(Image.open(src).convert('RGBA'), 256); q = 88
            elif a['path'].startswith('assets/icons/') or (a['path'].startswith('assets/world/') and Image.open(src).size == (512, 512)):
                im = fit(Image.open(src).convert('RGBA'), 144); q = 86
            elif aid == 'map_flag':                      # schwarze Flagge auf dunklem Grund: nicht freistellbar → als Karte
                im = fit(Image.open(src).convert('RGB'), 144); q = 86
            elif fam == 'map_city':
                im = fit(ellipse_mask(src), 260); q = 84
            elif fam == 'city_interior':
                im = Image.open(src).convert('RGB'); q = 76
            elif fam == 'city_interior_hd':                   # bespielbarer Hintergrund: volle Auflösung, nichts beschnitten
                im = Image.open(src).convert('RGB'); q = 84
            elif fam == 'zeppelin_war':                       # Kriegs-Zeppelin: freigestellt, Transparenz behalten
                im = fit(Image.open(src).convert('RGBA'), 900); q = 88
            elif fam == 'city_stage':                         # Stadtentwicklung (6 Bilder): volle Auflösung
                im = Image.open(src).convert('RGB'); q = 80
            else:                                        # draft_crop mit dunklem Hintergrund
                im = fit(cutout(src), 300); q = 86
            key = 'v3_' + aid
            p = os.path.join(OUT, key + '.webp')
            im.save(p, 'WEBP', quality=q, method=6)
            e['k'] = key; e['w'], e['h'] = im.size
            made += 1; kb += os.path.getsize(p) / 1024
        assets[aid] = e
    reg = {'v': man['schema_version'], 'caps': caps, 'design_max': gm['design_max'], 'bands': gm['bands'],
           'slots': gm['slots'], 'single': gm['single'], 'unassigned': gm['unassigned'], 'hotspots': hotspots, 'assets': assets}
    json.dump(reg, open(REG, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    n = len(assets); ex = sum(1 for e in assets.values() if e['ex']); lk = sum(1 for e in assets.values() if e['ex'] and e['lk'])
    print(f'{n} registriert · {ex} vorhanden · {made} ins Spiel ({kb:.0f} KB) · {lk} gesperrte Reserve · {n - ex} fehlen')


if __name__ == '__main__':
    sys.exit(main())
