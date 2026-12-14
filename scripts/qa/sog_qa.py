#!/usr/bin/env python3
"""Steel of Glory – automatische Qualitätsprüfung vor jedem Update.

Prüft das gebaute Spiel (game/prototypeHtml.ts) im Querformat mit simulierten Safe-Areas:
  A  Stadt & Luftschiff   – freies Schieben, Herauszoomen ohne Rücksprung, Zeppelin-Zugang
  B  Weltkarte & PixiJS   – Kartenränder, keine NaN/undefined-Anzeigen, flüssige Marschbewegung
  C  Oberfläche           – nichts am Rand abgeschnitten, „Lager voll“ nur wenn voll, keine Störungen, Skalierung
  D  Feste Regeln         – UTC, Vorwärts, Grenzen 26/T9/T10, Grenzland 196, Caps 50/60, Migration v8→v9, Team-Schutz

Aufruf:  python3 scripts/qa/sog_qa.py [--out qa-out]
Ergebnis: qa-out/qa-bericht.md, qa-out/qa-ergebnis.json, Nachweis-Bilder; Rückgabe 1 bei einem Fehler.
Optisches Gesamtbild (Stimmung, Wege, Stadtbereiche) kann kein Skript beurteilen → Status „manuell“ mit Bild.
"""
import asyncio, json, os, sys, time
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else os.path.join(ROOT, 'qa-out')
os.makedirs(OUT, exist_ok=True)

ts = open(os.path.join(ROOT, 'game/prototypeHtml.ts'), encoding='utf8').read()
HTML = json.loads(ts[ts.index('= ') + 2: ts.rindex(';')])
HOOK = "sogPost({t:'ready'});"
assert HOOK in HTML, 'Prüf-Einstieg nicht gefunden'
HTML = HTML.replace(HOOK, HOOK + "window.__=c=>eval(c);", 1)
LIB = open(os.path.join(ROOT, 'scripts/qa/qa_lib.js'), encoding='utf8').read()

# Geräte im Querformat: Breite, Höhe, Safe-Area links/rechts/unten
DEVICES = [('iPhone14', 844, 390, 47, 47, 21), ('iPhoneProMax', 932, 430, 59, 59, 21),
           ('Android', 800, 360, 24, 24, 0), ('iPhoneSE', 667, 375, 0, 0, 0)]
TEAM = "sogRecv({t:'cloud',me:{id:'qa-team',name:'QA Team',badge:'Team',dev:true},state:null});"
NORMAL = "sogRecv({t:'cloud',me:{id:'qa-spieler',name:'QA Spieler',badge:null,dev:false},state:null});"
RESULTS = []


def add(cid, area, title, status, detail, img=None):
    RESULTS.append({'id': cid, 'bereich': area, 'titel': title, 'status': status, 'detail': detail, 'bild': img})
    print(f'[{status.upper():8}] {cid}: {detail}'[:300])


async def page(b, dev=DEVICES[0], account=NORMAL):
    name, w, h, sl, sr, sb = dev
    pg = await b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=2)
    pg._errs = []
    pg.on('pageerror', lambda e: pg._errs.append(str(e)))
    await pg.route('https://game.test/', lambda r: r.fulfill(body=HTML, content_type='text/html'))
    await pg.route('https://fonts.googleapis.com/**', lambda r: r.abort())
    await pg.route('https://fonts.gstatic.com/**', lambda r: r.abort())
    if os.environ.get('QA_SLOW'):  # langsamen Prüfrechner nachstellen
        cdp = await pg.context.new_cdp_session(pg)
        await cdp.send('Emulation.setCPUThrottlingRate', {'rate': float(os.environ['QA_SLOW'])})
    await pg.goto('https://game.test/')
    await pg.wait_for_timeout(1300)
    await pg.evaluate(f"()=>{{const d=document.documentElement.style;d.setProperty('--sa-left','{sl}px');d.setProperty('--sa-right','{sr}px');d.setProperty('--sa-bottom','{sb}px');d.setProperty('--sa-top','0px');dispatchEvent(new Event('resize'))}}")
    await E(pg, LIB)
    await E(pg, account + "QA.clean();'ok'")
    await pg.wait_for_timeout(300)
    return pg


async def E(pg, code):
    return await pg.evaluate("c=>window.__(c)", code)


async def J(pg, body):
    """async-JS im Spielblock ausführen, Ergebnis als JSON zurück"""
    r = await pg.evaluate("c=>window.__(c)", "(async()=>{" + body + "})().then(v=>JSON.stringify(v))")
    return json.loads(r)


async def shot(pg, name):
    p = os.path.join(OUT, name + '.png')
    await pg.screenshot(path=p)
    return os.path.basename(p)


# ---------------- A  Stadt & Luftschiff ----------------
async def check_city(b):
    pg = await page(b)
    await E(pg, "QA.setupMid();setMode('city');'ok'")
    await pg.wait_for_timeout(500)
    r = await J(pg, """const c=cam.city,out={};if(!ciActive())return{err:'Stadtansicht nicht aktiv'};
     await QA.settle(8000);for(const zt of ['zdef','zmin']){const Z=ciZoom();ciTw=null;ciVel=null;c.z=Z[zt];ciClamp();await QA.settle();let best=0,snap=0;
      let bx=0,by=0;for(const[dx,dy]of[[-170,0],[170,0],[0,-90],[0,90]]){await QA.settle();const x0=c.x,y0=c.y;await QA.drag(VW*.55,VH*.5,dx,dy);const x1=c.x,y1=c.y;await QA.settle();
       if(dx)bx=Math.max(bx,Math.abs(c.x-x0)*c.z);else by=Math.max(by,Math.abs(c.y-y0)*c.z);
       /* Zurückfedern = Bewegung entgegen der Ziehrichtung (Nachlauf in Ziehrichtung ist gewollt); Kamera bewegt sich entgegengesetzt zum Finger */
       const L=Math.hypot(dx,dy),ux=-dx/L,uy=-dy/L,back=-((c.x-x1)*ux+(c.y-y1)*uy)*c.z;snap=Math.max(snap,back)}
      /* gebündelte Touch-Ereignisse (langsames Handy): Schwung darf nicht über den Rand schießen und zurückfedern */
      for(const[dx,dy]of[[0,-90],[0,90],[-170,0]]){c.x=CIX+CIW/2;c.y=CIY+CIH/2;ciClamp();ciVel=null;await QA.settle();const x0=c.x,y0=c.y;await QA.drag(VW*.55,VH*.5,dx,dy,8,0);const x1=c.x,y1=c.y;await QA.settle();
       const L=Math.hypot(dx,dy),ux=-dx/L,uy=-dy/L;snap=Math.max(snap,-((c.x-x1)*ux+(c.y-y1)*uy)*c.z)}
      out[zt]={z:+c.z.toFixed(3),x_px:Math.round(bx),y_px:Math.round(by),zurueck_px:Math.round(snap)}}
     return out""")
    if 'err' in r:
        add('A1', 'Stadt & Luftschiff', 'Stadt frei verschiebbar', 'fehler', r['err'])
    else:
        bad = [k for k, v in r.items() if (min(v['x_px'], v['y_px']) < 60 if k == 'zdef' else max(v['x_px'], v['y_px']) < 40) or v['zurueck_px'] > 45]
        add('A1', 'Stadt & Luftschiff', 'Stadt frei verschiebbar (Grundansicht beide Richtungen ≥ 60 px, ganz herausgezoomt ≥ 40 px)',
            'fehler' if bad else 'ok',
            '; '.join(f"{'Grundzoom' if k == 'zdef' else 'kleinster Zoom'}: waagerecht {v['x_px']} px, senkrecht {v['y_px']} px, federt {v['zurueck_px']} px zurück" for k, v in r.items())
            + (' → Kamera klemmt oder springt zurück' if bad else ''))
    # A2 Herauszoomen: Punkt unter den Fingern bleibt unter den Fingern, kein Sprung zur Mitte
    r = await J(pg, """const c=cam.city,Z=ciZoom();ciTw=null;ciVel=null;c.z=Z.zdef*1.15;c.x=CIX+CIW/2;c.y=CIY+CIH/2;ciClamp();await QA.W(400);
     cv.setPointerCapture=()=>{};const mx=VW*.68,my=VH*.42;let maxDrift=0,maxStep=0,last=null;
     QA.ev('pointerdown',1,mx-150,my);QA.ev('pointerdown',2,mx+150,my);const w0=toWorld(mx,my);
     for(let k=1;k<=16;k++){QA.ev('pointermove',1,mx-150+k*8.5,my);QA.ev('pointermove',2,mx+150-k*8.5,my);await QA.W(16);
      const s={x:(w0.x-c.x)*c.z+VW/2,y:(w0.y-c.y)*c.z+VH/2};if(c.z>Z.zmin*.95)maxDrift=Math.max(maxDrift,Math.hypot(s.x-mx,s.y-my));if(last)maxStep=Math.max(maxStep,Math.hypot(s.x-last.x,s.y-last.y));last=s}
     QA.ev('pointerup',2,mx+24,my);QA.ev('pointerup',1,mx-24,my);
     const tr=await QA.trace(1200,()=>({x:(w0.x-c.x)*c.z+VW/2,y:(w0.y-c.y)*c.z+VH/2}));let rel=0;for(let i=1;i<tr.length;i++)rel=Math.max(rel,Math.hypot(tr[i].v.x-tr[i-1].v.x,tr[i].v.y-tr[i-1].v.y));
     return{drift:Math.round(maxDrift),schritt:Math.round(maxStep),nachLoslassen:Math.round(rel),z:+c.z.toFixed(3),zmin:+Z.zmin.toFixed(3)}""")
    ok = r['drift'] <= 20 and r['nachLoslassen'] <= 25
    add('A2', 'Stadt & Luftschiff', 'Herauszoomen ohne Zurückspringen zur Mitte', 'ok' if ok else 'fehler',
        f"Punkt unter den Fingern wandert beim Zoomen (bis zur kleinsten Stufe) max. {r['drift']} px (erlaubt 20), größter Sprung nach dem Loslassen {r['nachLoslassen']} px je Bild (erlaubt 25); Zoom {r['z']} (kleinster {r['zmin']})")
    # A3 Zeppelin-Zugang
    r = await J(pg, """QA.clean();const Z=ciZoom();cam.city.z=Z.zdef;ciClamp();await QA.W(300);
     const btn=[...document.querySelectorAll('#bar button,#bar [data-p],#side button,#hud button,button')].find(e=>QA.vis(e)&&/zeppelin|luftschiff/i.test(e.textContent+' '+(e.getAttribute('aria-label')||'')+' '+(e.title||'')));
     if(!btn)return{btn:false};const br=btn.getBoundingClientRect();btn.click();await QA.W(1000);
     const res={btn:true,w:Math.round(br.width),h:Math.round(br.height),inSafe:br.left>=QA.saL()-1&&br.right<=innerWidth-QA.saR()+1,sel:ciSel,gog:typeof gogView!=='undefined'?gogView:null};
     if(ciSel==='airfield'){const s=ciSpot('airfield'),c=cam.city,px=(s.x-c.x)*c.z+VW/2,py=(s.y-c.y)*c.z+VH/2,r0=QA.rect(),el=document.elementFromPoint(r0.left+px,r0.top+py);
      res.spot=[Math.round(px),Math.round(py)];res.frei=!!el&&(el===cv||el.id==='pxl'||!!el.closest('#ciRing'))}
     return res""")
    img = await shot(pg, 'A3_zeppelin_zugang')
    if not r.get('btn'):
        add('A3', 'Stadt & Luftschiff', 'Zeppelin-Zugang sichtbar und direkt anwählbar', 'fehler',
            'kein eigener Zeppelin-/Luftschiff-Knopf in der Oberfläche; der Flugplatz liegt im Stadtbild oben rechts unter den Seitenknöpfen', img)
    else:
        ok = r['inSafe'] and min(r['w'], r['h']) >= 32 and (r.get('gog') == 'air' or (r.get('sel') == 'airfield' and r.get('frei')))
        add('A3', 'Stadt & Luftschiff', 'Zeppelin-Zugang sichtbar und direkt anwählbar', 'ok' if ok else 'fehler',
            f"Knopf {r['w']}×{r['h']} px, im sicheren Bereich: {r['inSafe']}, öffnet: {'Flugplatz-Ansicht' if r.get('gog') == 'air' else ('Flugplatz in der Stadt (frei sichtbar: ' + str(r.get('frei')) + ')' if r.get('sel') == 'airfield' else 'nichts')}", img)
    # A5 Kriegs-Zeppelin: ruhige Flugbahn (60 Hz simuliert, ganze Runde), weiche Wende, Antippen wählt Dock ohne Sprung zur Mitte
    await E(pg, "QA.clean();S.lv.airfield=Math.max(1,S.lv.airfield);setMode('city');'ok'")
    await J(pg, "return await QA.settle(6000)")
    r = await J(pg, """if(!PXON())return{pixi:false};const t0=now();let mx=0,ms=0,last=null;for(let k=0;k<7200;k++){const n=t0+k*1000/60;if(PXL.pools.zepc)PXL.pools.zepc.i=0;pxZepCity(n);const s=PXL.pools.zepc.list[0];
     const o={x:s.x,y:s.y,sx:s.scale.x};if(last){mx=Math.max(mx,Math.hypot(o.x-last.x,o.y-last.y));ms=Math.max(ms,Math.abs(o.sx-last.sx))}last=o}
     await QA.W(300);const h=ZSHIP.hit;if(!h)return{pixi:true,mx,ms,hit:false};const c=cam.city,sx=(h.x-c.x)*c.z+VW/2,sy=(h.y-c.y)*c.z+VH/2;
     cv.setPointerCapture=()=>{};QA.ev('pointerdown',1,sx,sy);QA.ev('pointerup',1,sx,sy);await QA.settle();
     const d=ciSpot('airfield'),m={x:CIX+CIW/2,y:CIY+CIH/2},dd=Math.hypot(cam.city.x-d.x,cam.city.y-d.y),dm=Math.hypot(cam.city.x-m.x,cam.city.y-m.y);
     return{pixi:true,mx:+mx.toFixed(2),ms:+ms.toFixed(4),hit:true,sel:ciSel,hervor:now()-ZSHIP.sel<4000,naeherAmDock:dd<dm}""")
    img = await shot(pg, 'A5_kriegs_zeppelin')
    ok = r.get('pixi') and r.get('hit') and r['mx'] <= 2 and r['ms'] <= .01 and r.get('sel') == 'airfield' and r.get('naeherAmDock')
    add('A5', 'Stadt & Luftschiff', 'Kriegs-Zeppelin: ruhige Flugbahn, weiche Wende, Antippen wählt das Dock', 'ok' if ok else 'fehler',
        (f"größter Schritt je Bild {r.get('mx')} px, Breitenänderung je Bild {r.get('ms')}, Antippen → {r.get('sel')}, Kamera am Dock (nicht Mitte): {r.get('naeherAmDock')}") if r.get('pixi') else 'PixiJS nicht aktiv', img)
    await E(pg, "QA.clean();ciClose();'ok'")
    await pg.wait_for_timeout(400)
    img = await shot(pg, 'A4_stadt_ueberblick')
    add('A4', 'Stadt & Luftschiff', 'Stadtbereiche und Wege klar erkennbar (Gesamteindruck)', 'manuell',
        'Optischer Eindruck – bitte am Bild/auf dem Handy beurteilen', img)
    if pg._errs:
        add('A0', 'Stadt & Luftschiff', 'Keine Skriptfehler', 'fehler', pg._errs[0])
    await pg.close()


# ---------------- B  Weltkarte & PixiJS ----------------
async def check_world(b):
    pg = await page(b)
    await E(pg, "QA.setupMid();setMode('world');'ok'")
    await pg.wait_for_timeout(600)
    diag = "const t=[];let l=performance.now();for(let i=0;i<6;i++){await new Promise(r=>requestAnimationFrame(r));const q=performance.now();t.push(Math.round(q-l));l=q}return{ms:t,pixi:PXON(),err:PXL.err,x:Math.round(cam.world.x),y:Math.round(cam.world.y)}"
    print('  [Diagnose Weltkarte vorher]', await J(pg, diag), flush=True)
    r = await J(pg, """const c=cam.world,half=WG*TW/2,out=[];for(const[dx,dy]of[[3000,0],[-3000,0],[0,2500],[0,-2500],[2500,2500],[-2500,-2500]]){camVel=null;
      for(let i=0;i<3;i++)await QA.drag(VW/2,VH/2,dx/3,dy/3,6);const st=await QA.settle(15000);const t0=performance.now();await new Promise(r=>requestAnimationFrame(r));
      out.push({x:c.x,y:c.y,z:c.z,ruhe:st,bild_ms:Math.round(performance.now()-t0),pixi:PXON(),ok:isFinite(c.x)&&isFinite(c.y)&&c.x>=-half-1&&c.x<=half+1&&c.y>=-1&&c.y<=WG*TH+1})}
     return out""")
    print('  [Diagnose Würfe]', r, flush=True)
    bad = [o for o in r if not o['ok']]
    img = await shot(pg, 'B1_kartenrand')
    add('B1', 'Weltkarte & PixiJS', 'Saubere Kartenränder (Kamera bleibt an der Karte)', 'fehler' if bad else 'ok',
        f"6 Würfe über den Rand: {len(r) - len(bad)} von {len(r)} korrekt begrenzt" + (f'; außerhalb: {bad[0]}' if bad else ''), img)
    # B2 NaN/undefined in allen Ansichten
    r = await J(pg, """const bad=[],chk=w=>{const t=document.getElementById('app').innerText;const m=t.match(/[^\\n]{0,30}(\\bNaN\\b|undefined|Infinity|\\[object Object\\])[^\\n]{0,20}/);if(m)bad.push(w+': „'+m[0].trim()+'“')};
     const nums={res:Object.values(S.res),gold:[S.gold],troops:Object.values(S.troops),cam:[cam.world.x,cam.world.y,cam.world.z,cam.city.x,cam.city.y,cam.city.z]};
     for(const[k,v]of Object.entries(nums))if(v.some(x=>typeof x!=='number'||!isFinite(x)))bad.push('Wert '+k+' ist keine Zahl');
     QA.march(false);for(const m of['city','world']){setMode(m);await QA.W(400);chk(m==='city'?'Stadt':'Weltkarte')}
     for(const p of Object.keys(PANELS)){try{openPanel(p);await QA.W(250);chk('Leiste '+p)}catch(e){bad.push('Leiste '+p+': '+e.message)}closePanel()}
     if(typeof GOGV!=='undefined')for(const g of Object.keys(GOGV)){if(g==='rep')continue;try{gogOpen(g);await QA.W(250);chk('Ansicht '+g)}catch(e){bad.push('Ansicht '+g+': '+e.message)}gogClose()}
     for(const p of PLOTS.slice(0,40)){try{act.plot(p.id);await QA.W(120);chk('Gebäude '+p.id)}catch(e){bad.push('Gebäude '+p.id+': '+e.message)}closeSheet();if(typeof gogClose==='function')gogClose()}
     for(const m of S.marches){const e=ent(m.eid);if(!e||!isFinite(e.x))bad.push('Marsch ohne gültiges Ziel')}
     /* Stadt-Info auf der Weltkarte: neue, alte (ohne Mörser/Statistik) und echte Spieler-Städte */
     setMode('world');const cs=S.ents.filter(x=>x.k==='city').slice(0,6);if(cs[1]){cityUpd(cs[1]);delete cs[1].army.siege;delete cs[1].max.siege;delete cs[1].kills}
     const real={id:987654,k:'city',real:1,x:cs[0]?cs[0].x:5,y:cs[0]?cs[0].y:5,name:'QA Spieler',rp:'123',L:5,army:{inf:10},max:{inf:10},res:{},busy:0};S.ents.push(real);
     for(const c of [...cs,real]){try{openSheet(()=>sheetEnt(c.id));await QA.W(150);chk('Stadt-Info '+c.name)}catch(e){bad.push('Stadt-Info '+c.name+': '+e.message)}closeSheet()}
     S.ents=S.ents.filter(x=>x!==real);
     return{bad,ansichten:2+Object.keys(PANELS).length+(typeof GOGV!=='undefined'?Object.keys(GOGV).length-1:0)+Math.min(40,PLOTS.length)}""")
    add('B2', 'Weltkarte & PixiJS', 'Keine NaN-/undefined-Anzeigen', 'fehler' if r['bad'] else 'ok',
        f"{r['ansichten']} Ansichten geprüft" + (': ' + ' · '.join(r['bad'][:5]) if r['bad'] else ', alles Zahlen'))
    # B3 PixiJS-Bewegung
    await E(pg, "QA.clean();setMode('world');const e=QA.march(true),a=P(BX+.5,BY+.5),b=P(e.x+.5,e.y+.5);cam.world.x=(a.x+b.x)/2;cam.world.y=(a.y+b.y)/2;cam.world.z=1.2;S.gfxQ='hoch';resize();'ok'")
    await pg.wait_for_timeout(500)
    r = await J(pg, """if(!PXON())return{pixi:false,err:PXL.err};const t0=now(),step=1000/60,pts=[];
     const at=(n,hi)=>{S.gfxQ=hi?'hoch':'niedrig';PXL.q.length=0;PXL.bq.length=0;ctx.setTransform(1,0,0,1,0,0);const c=cam.world;ctx.setTransform(DPR*c.z,0,0,DPR*c.z,DPR*(VW/2-c.x*c.z),DPR*(VH/2-c.y*c.z));drawWorld(n);pxFrame(n,step/1000)};
     for(let k=0;k<90;k++){at(t0+k*step,true);const s=PXL.pools.veh&&PXL.pools.veh.list.find(x=>x.visible);pts.push(s?{x:s.x,y:s.y}:null)}
     const ok=pts.filter(Boolean),st=[];for(let i=1;i<ok.length;i++)st.push(Math.hypot(ok[i].x-ok[i-1].x,ok[i].y-ok[i-1].y));const sorted=[...st].sort((a,b)=>a-b),med=sorted[sorted.length>>1]||0;
     const tot=ok.length>1?Math.hypot(ok[ok.length-1].x-ok[0].x,ok[ok.length-1].y-ok[0].y):0;let still=0,run=0;st.forEach(d=>{run=d<.01?run+1:0;still=Math.max(still,run)});
     const cnt=k=>(PXL.pools[k]?PXL.pools[k].list.filter(s=>s.visible).length:0);at(t0+1600,true);const hoch={staub:cnt('dust'),licht:cnt('glow')};at(t0+1600,false);const nied={staub:cnt('dust'),licht:cnt('glow')};S.gfxQ='hoch';
     return{pixi:true,bilder:ok.length,weg:Math.round(tot),median:+med.toFixed(2),groesster:+(sorted[sorted.length-1]||0).toFixed(2),stillstand:still,hoch,nied}""")
    img = await shot(pg, 'B3_pixi_marsch')
    if not r.get('pixi'):
        add('B3', 'Weltkarte & PixiJS', 'Flüssige Marsch- und Effektbewegung über PixiJS', 'fehler', 'PixiJS nicht aktiv: ' + str(r.get('err')), img)
    else:
        smooth = r['weg'] >= 15 and r['groesster'] <= max(4 * r['median'] + 2, 6) and r['stillstand'] <= 6
        dens = r['hoch']['staub'] > 0 and r['nied']['staub'] == 0 and r['nied']['licht'] == 0
        add('B3', 'Weltkarte & PixiJS', 'Flüssige Marsch- und Effektbewegung über PixiJS', 'ok' if smooth and dens else 'fehler',
            f"{r['bilder']} Bilder (60 Hz simuliert), Weg {r['weg']} px, Schritt je Bild median {r['median']} / max {r['groesster']} px, längster Stillstand {r['stillstand']} Bilder; Staub/Licht hoch {r['hoch']['staub']}/{r['hoch']['licht']}, niedrig {r['nied']['staub']}/{r['nied']['licht']}", img)
    if pg._errs:
        add('B0', 'Weltkarte & PixiJS', 'Keine Skriptfehler', 'fehler', pg._errs[0])
    await pg.close()


# ---------------- C  Oberfläche & Skalierung ----------------
SCREENS = [('Stadt', "setMode('city');"), ('Weltkarte', "QA.march(false);setMode('world');"), ('Einstellungen', "openPanel('cfg');"),
           ('Shop', "openPanel('shop');"), ('Armee', "gogOpen('army');"), ('Kaserne', "gogOpen('train');"), ('Aufgaben', "gogOpen('tasks');")]
EDGE_JS = """const L=QA.saL()-1,R=innerWidth-QA.saR()+1,cut=[],small=[],tiny=[],overlap=[];
 for(const e of document.querySelectorAll('#app *')){if(!QA.vis(e)||e.closest('#prot'))continue;const t=QA.ownText(e);const r=e.getBoundingClientRect();
  if(t&&!QA.inScroller(e)){if(r.left<L||r.right>R)cut.push(`„${t.slice(0,24)}“ ${Math.round(r.left)}–${Math.round(r.right)}`);
   const s=getComputedStyle(e);if(e.scrollWidth>e.clientWidth+1&&/hidden|clip/.test(s.overflow+s.overflowX)&&s.whiteSpace!=='normal')cut.push(`„${t.slice(0,24)}“ abgeschnitten`);
   /* vom Rahmen abgeschnitten: ein Vorfahr mit overflow≠visible schneidet den Text */
   {let p=e.parentElement;while(p&&p.id!=='app'){const ps=getComputedStyle(p);if(!/visible/.test(ps.overflowX)||!/visible/.test(ps.overflow)){const pr=p.getBoundingClientRect();if(r.right>pr.right+1.5||r.left<pr.left-1.5){cut.push(`„${t.slice(0,24)}“ vom Rahmen abgeschnitten`);break}}p=p.parentElement}}
   if(e.scrollWidth>e.clientWidth+1&&(e.tagName==='B'||/^\d/.test(t))&&s.whiteSpace==='nowrap'&&getComputedStyle(e.parentElement).overflow!=='visible')cut.push(`„${t.slice(0,24)}“ Zahl breiter als Platz`);
   const fs=parseFloat(s.fontSize);if(fs<9)tiny.push(`„${t.slice(0,18)}“ ${fs}px`);else if(fs<10)small.push(`„${t.slice(0,18)}“ ${fs}px`)}}
 const btn=[...document.querySelectorAll('#app button,#app .cib,#app .chip')].filter(e=>QA.vis(e)&&QA.onTop(e)&&!QA.inScroller(e)&&!e.closest('#cv'));
 for(let i=0;i<btn.length;i++)for(let j=i+1;j<btn.length;j++){if(btn[i].contains(btn[j])||btn[j].contains(btn[i]))continue;const a=btn[i].getBoundingClientRect(),b=btn[j].getBoundingClientRect();
  const w=Math.min(a.right,b.right)-Math.max(a.left,b.left),h=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);if(w>2&&h>2&&w*h>.15*Math.min(a.width*a.height,b.width*b.height))overlap.push(`„${(btn[i].textContent||btn[i].className).trim().slice(0,14)}“ × „${(btn[j].textContent||btn[j].className).trim().slice(0,14)}“`)}
 const touch=btn.filter(e=>{const r=e.getBoundingClientRect();return Math.min(r.width,r.height)<26}).map(e=>`„${(e.textContent||e.className).trim().slice(0,14)}“ ${Math.round(e.getBoundingClientRect().width)}×${Math.round(e.getBoundingClientRect().height)}`);
 return{cut,small,tiny,overlap,touch}"""


async def check_ui(b):
    agg = {'cut': [], 'small': [], 'tiny': [], 'overlap': [], 'touch': []}
    imgs = []
    for dev in DEVICES:
        pg = await page(b, dev)
        await E(pg, "QA.setupMid();RES.forEach(r=>S.res[r]=987654321);S.gold=123456789;S.troops.inf=99999999;refresh();'ok'")
        for nm, js in SCREENS:
            await E(pg, "QA.clean();" + js + "'ok'")
            await pg.wait_for_timeout(300)
            await J(pg, "return await QA.settle(6000)")
            r = await J(pg, EDGE_JS)
            for k in agg:
                agg[k] += [f'{dev[0]} {nm}: {x}' for x in r[k]]
            if nm in ('Stadt', 'Weltkarte') and dev[0] in ('iPhone14', 'Android'):
                imgs.append(await shot(pg, f'C1_{dev[0]}_{nm}'))
        if pg._errs:
            add('C0', 'Oberfläche', 'Keine Skriptfehler', 'fehler', dev[0] + ': ' + pg._errs[0])
        await pg.close()
    add('C1', 'Oberfläche', 'Nichts am Rand abgeschnitten (Safe-Area, große Zahlen bis 987 Mio.)', 'fehler' if agg['cut'] else 'ok',
        f"{len(DEVICES)} Geräte × {len(SCREENS)} Ansichten" + (f": {len(set(agg['cut']))} Treffer, z. B. " + ' · '.join(list(dict.fromkeys(agg['cut']))[:6]) if agg['cut'] else ', keine Treffer'), imgs[0] if imgs else None)
    add('C3', 'Oberfläche', 'Keine sich überdeckenden Knöpfe', 'fehler' if agg['overlap'] else 'ok',
        ' · '.join(list(dict.fromkeys(agg['overlap']))[:6]) if agg['overlap'] else 'keine Überdeckungen')
    st = 'fehler' if agg['tiny'] or agg['touch'] else ('hinweis' if agg['small'] else 'ok')
    add('C4', 'Oberfläche', 'Ausgewogene Skalierung (Schrift ≥ 9 px, Tippflächen ≥ 26 px)', st,
        ('zu klein: ' + ' · '.join(list(dict.fromkeys(agg['tiny'] + agg['touch']))[:6]) + '. ' if st == 'fehler' else '')
        + (f"{len(set(agg['small']))} Texte mit 9–10 px (Hinweis)" if agg['small'] else 'alle Texte ≥ 10 px'))
    # C2 Lager voll nur wenn voll, C3b keine Dauer-Einblendungen
    pg = await page(b)
    r = await J(pg, """QA.setupMid();const cp=cap(),out=[];RES.forEach(r=>S.res[r]=Math.floor(cp*.5));refresh();await QA.W(900);
     RES.forEach(r=>{if(/Lager voll/.test(document.getElementById('rr-'+r).textContent))out.push(r+' zeigt „Lager voll“ bei 50 %')});
     RES.forEach(r=>S.res[r]=cp);refresh();await QA.W(900);RES.forEach(r=>{if(!/Lager voll/.test(document.getElementById('rr-'+r).textContent))out.push(r+' voll, aber kein Hinweis')});
     RES.forEach(r=>S.res[r]=Math.floor(cp*.5));PLOTS.forEach(p=>S.stash[p.id]=0);document.getElementById('toasts').innerHTML='';const pid=PLOTS.find(p=>TYPES[p.t].prod&&S.lv[p.id]).id;act.collect(pid);await QA.W(100);
     const t=document.getElementById('toasts').innerText;if(/Lager voll/.test(t))out.push('Einsammeln ohne Vorrat meldet „'+t.trim().slice(0,50)+'“ obwohl das Lager halb leer ist');return out""")
    add('C2', 'Oberfläche', '„Lager voll“ nur bei vollem Lager', 'fehler' if r else 'ok', ' · '.join(r) if r else 'Anzeige und Meldungen stimmen mit dem Lagerstand überein')
    r = await J(pg, """QA.clean();const n=now();S.bq=[{pid:'hq',L:S.lv.hq+1,start:n-60000,end:n+3600e3}];S.tq={u:'inf',n:490,start:n-60000,end:n+1800e3};refresh();setMode('city');await QA.settle(6000);await QA.W(400);
     const bars=[...document.querySelectorAll('#cibars .qbar')].filter(QA.vis).map(e=>{const r=e.getBoundingClientRect(),sp=e.querySelector('span'),cd=e.querySelector('.cd');return{h:Math.round(r.height),txt:sp?sp.textContent:'',zeit:cd?cd.textContent:'',sw:sp?sp.scrollWidth-sp.clientWidth:0}});S.bq=[];S.tq=null;refresh();return bars""")
    img = await shot(pg, 'C5_balken_an_gebaeuden')
    okb = len(r) >= 1 and all(b['h'] >= 40 and b['txt'] and ':' in b['zeit'] for b in r)
    add('C5', 'Oberfläche', 'Fortschrittsbalken an Gebäuden (Symbol, Restzeit, Bezeichnung)', 'ok' if okb else 'fehler',
        (f"{len(r)} Balken sichtbar: " + ' · '.join(f"„{b['txt']}“ {b['zeit']} ({b['h']} px hoch)" for b in r[:3])) if r else 'keine Balken sichtbar, obwohl Bau und Ausbildung laufen', img)
    r = await J(pg, """QA.clean();S.hint=1;setMode('city');await QA.W(9000);const vis=[...document.querySelectorAll('#hint,#toasts .toast,#reward.on,#sheetWrap.on,#panel.on,#cele,.powup')].filter(QA.vis).map(e=>e.id||e.className);return vis""")
    img = await shot(pg, 'C3_stadt_nach_9s')
    add('C3b', 'Oberfläche', 'Keine dauerhaft störenden Einblendungen (nach 9 s Ruhe)', 'fehler' if r else 'ok',
        ('noch sichtbar: ' + ', '.join(r)) if r else 'Hinweise und Meldungen sind verschwunden', img)
    await pg.close()


# ---------------- D  Feste Regeln ----------------
async def check_rules(b):
    pg = await page(b)
    r = await J(pg, """const o={};
     o.utc=today()===new Date().toISOString().slice(0,10)&&new Date(nextUtcMidnight()).toISOString().endsWith('T00:00:00.000Z');
     o.caps=MAXL===26&&TMAXT===9&&SOG.caps.build===26&&SOG.caps.tier===9;o.rebel=npcRebel(30).tier===10&&npcRebel(1).tier<=10;
     let minR=1e9,n=0;for(let i=0;i<300;i++){const p=spawnCityPos(1,[],i*7919);if(p){n++;minR=Math.min(minR,Math.hypot(p.x-WD.center.x,p.y-WD.center.y))}}o.grenz={n,minR:+minR.toFixed(1),ok:n>0&&minR>=196};
     o.limits=SOG.limits.marchSpeed===.5&&SOG.limits.resProd===.6&&WD.march.cap===.5&&speedShare('marchSpeed',5).total===.5&&speedShare('resProd',5).total===.6&&['buildTime','researchTime','trainTime','healTime'].every(k=>SOG.limits[k]===.5);
     const s={v:8,lv:{hq:30,farm1:29},tier:{inf:10,tank:12,art:9,siege:9},bq:[{pid:'farm1',L:31}],air:{lv:30}};migrate8to9(s);o.mig=s.lv.hq===26&&s.lv.farm1===26&&s.tier.inf===9&&s.tier.tank===9&&s.bq.length===0;
     const h0=S.lv.hq;S.lv.hq=12;fwdGuard();S.lv.hq=3;fwdGuard();o.fwd=S.lv.hq===12;
     openPanel('cfg');await QA.W(200);const html=document.getElementById('app').innerHTML;o.noReset=!/zurücksetzen|neu anfangen|Spielstand laden/i.test(html);
     o.normal={team:TEAM(),werkzeuge:/TEAM-WERKZEUGE|act\\.testOpen|act\\.fast|act\\.fps|act\\.pxr/.test(document.getElementById('panel').innerHTML)};closePanel();
     const lv=S.lv.hq;act.maxAll();act.fps();o.normal.maxAll=S.lv.hq===lv;o.normal.fps=!!document.getElementById('fps');sogMe.dev='true';o.normal.stringDev=TEAM();sogMe.dev=false;
     o.gfx=(()=>{const a=JSON.stringify([trainSec('inf',100),cap(),power(),rate('food')]);S.gfxQ='niedrig';const b=JSON.stringify([trainSec('inf',100),cap(),power(),rate('food')]);S.gfxQ='hoch';return a===b})();
     o.art=(()=>{const a=artOn();act.art();const b=artOn();act.art();return a!==b&&artOn()===a})();
     return o""")
    def line(cid, title, ok, detail):
        add(cid, 'Feste Regeln', title, 'ok' if ok else 'fehler', detail)
    line('D1', 'Einheitliche UTC-Zeit', r['utc'], 'Tageswechsel 00:00 UTC, Datum nach UTC')
    line('D2', 'Gebäude max. 26, Truppen T1–T9', r['caps'], 'Stufen 27–30 und T10–T20 gesperrt')
    line('D3', 'Rebellen max. T10', r['rebel'], 'Rebellen Stufe 30 → T10')
    line('D4', 'Grenzland-Start mind. 196 Felder', r['grenz']['ok'], f"{r['grenz']['n']} Startplätze, kleinster Abstand {r['grenz']['minR']}")
    line('D5', 'Deckel 50 % / 60 %', r['limits'], 'Tempo-Boni 50 %, Produktion 60 %, auch bei +500 %')
    line('D6', 'Migration v8 → v9', r['mig'], 'Stufe 30 → 26, T10/T12 → T9, Aufträge über 26 verworfen')
    line('D7', 'Nur vorwärts', r['fwd'], 'alter Stand senkt nichts ab')
    line('D8', 'Kein Zurücksetzen/Laden im Spiel', r['noReset'], 'kein Knopf vorhanden')
    n = r['normal']
    line('D9', 'Team-/Admin-Schutz', not n['team'] and not n['werkzeuge'] and n['maxAll'] and not n['fps'] and not n['stringDev'],
         f"normales Konto: Team {n['team']}, Werkzeuge sichtbar {n['werkzeuge']}, Alles-Max wirkungslos {n['maxAll']}, FPS {n['fps']}, „true“ als Text {n['stringDev']}")
    line('D10', 'Leistungsstufe ohne Einfluss auf Spielwerte', r['gfx'], 'Ausbildungszeit, Lager, Macht gleich bei hoch/niedrig')
    line('D11', 'Grafikschalter V3/Klassisch funktioniert', r['art'], 'Umschalten hin und zurück')
    m = await J(pg, "const hq=S.lv.hq,o=[1,4,5,9,10,14,15,19,20,24,25,26,27,40].map(L=>{S.lv.hq=L;return arBand(ciBandOf(),L)});S.lv.hq=hq;const r7=AR.assets.city_stage_t7;return{o,lock:!!(r7&&r7.lk)}")
    line('D14', 'Stadtbilder je HQ-Stufe (6 Bilder, 27–40 gesperrt)', m['o'][:12] == [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6] and m['lock'],
         f"HQ 1–4→1, 5–9→2, 10–14→3, 15–19→4, 20–24→5, 25–26→6; Stufe 27–40: Reserve gesperrt {m['lock']}")
    # Team-Konto sieht Werkzeuge
    pt = await page(b, account=TEAM)
    r = await J(pt, "openPanel('cfg');await QA.W(200);return /Team: FPS-Anzeige/.test(document.getElementById('panel').innerHTML)")
    line('D12', 'Team-Konto sieht Team-Werkzeuge', r, 'FPS-Anzeige, Darstellung, Test-Werkzeuge vorhanden')
    await pt.close()
    # Migration echt über Neustart (Sicherung wird nicht überschrieben)
    await E(pg, TEAM + "act.maxAll();S.v=8;PLOTS.forEach(p=>S.lv[p.id]=30);UK.forEach(u=>S.tier[u]=10);S.air.lv=30;S.welcome=0;localStorage.setItem(KEY,JSON.stringify(S));'ok'")
    await pg.reload()
    await pg.wait_for_timeout(1500)
    r = json.loads(await pg.evaluate("c=>window.__(c)", "JSON.stringify({v:S.v,hq:S.lv.hq,tier:Math.max(...Object.values(S.tier)),air:S.air.lv,bak:!!localStorage.getItem(KEY+'_backup_v8')})"))
    line('D13', 'Migration beim echten Neustart, Sicherung bleibt', r['v'] == 9 and r['hq'] == 26 and r['tier'] == 9 and r['air'] <= 26 and r['bak'],
         f"v{r['v']}, HQ {r['hq']}, höchste Truppe T{r['tier']}, Zeppelin {r['air']}, Sicherung v8 vorhanden {r['bak']}")
    await pg.close()


def report():
    order = {'fehler': 0, 'hinweis': 1, 'manuell': 2, 'ok': 3}
    icon = {'ok': '✅', 'fehler': '❌', 'hinweis': '⚠️', 'manuell': '👁'}
    nf = sum(r['status'] == 'fehler' for r in RESULTS)
    lines = [f"# Steel of Glory – Qualitätsprüfung", '',
             f"Stand: {os.environ.get('GITHUB_SHA', '')[:7] or 'lokal'} · {time.strftime('%d.%m.%Y %H:%M UTC', time.gmtime())} · Ergebnis: **{'BESTANDEN' if nf == 0 else f'{nf} FEHLER – Update gestoppt'}**", '',
             '| | Punkt | Ergebnis |', '|---|---|---|']
    for r in sorted(RESULTS, key=lambda r: (r['bereich'], r['id'])):
        lines.append(f"| {icon[r['status']]} | **{r['id']}** {r['titel']} | {r['detail'].replace('|', '/')}{' · Bild: ' + r['bild'] if r.get('bild') else ''} |")
    open(os.path.join(OUT, 'qa-bericht.md'), 'w', encoding='utf8').write('\n'.join(lines) + '\n')
    json.dump(RESULTS, open(os.path.join(OUT, 'qa-ergebnis.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    if os.environ.get('GITHUB_STEP_SUMMARY'):
        open(os.environ['GITHUB_STEP_SUMMARY'], 'a', encoding='utf8').write('\n'.join(lines) + '\n')
    return nf


def check_syntax():
    """Spielskript mit Node auf Syntaxfehler prüfen (ein Fehler dort lässt das ganze Spiel nicht starten)"""
    import subprocess, tempfile, re
    scripts = re.findall(r'<script>(.*?)</script>', HTML, re.S)
    bad = []
    for i, sc in enumerate(scripts):
        if 'window.PIXI=PIXI' in sc:
            continue
        with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False, encoding='utf8') as f:
            f.write(sc)
        r = subprocess.run(['node', '--check', f.name], capture_output=True, text=True)
        if r.returncode:
            bad.append(r.stderr.strip().splitlines()[-1][:200] if r.stderr else 'Syntaxfehler')
    add('S1', 'Prüfung', 'Spielskript ohne Syntaxfehler', 'fehler' if bad else 'ok', bad[0] if bad else f'{len(scripts)} Skriptblöcke geprüft')
    return not bad


async def main():
    only = os.environ.get('QA_ONLY', '')
    if not check_syntax():
        report()
        sys.exit(1)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for name, fn in [('A', check_city), ('B', check_world), ('C', check_ui), ('D', check_rules)]:
            if only and name not in only:
                continue
            try:
                await fn(b)
            except Exception as e:
                add(name + '!', 'Prüfung', f'Prüfbereich {name} lief durch', 'fehler', f'Prüfung abgebrochen: {e}'[:400])
        await b.close()
    nf = report()
    print(f"\n{'BESTANDEN' if nf == 0 else str(nf) + ' FEHLER'} · Bericht: {os.path.join(OUT, 'qa-bericht.md')}")
    sys.exit(1 if nf else 0)


asyncio.run(main())
