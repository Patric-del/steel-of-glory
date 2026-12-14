/* Hilfen für die QA-Prüfung – wird im Spiel (innerhalb des Spielblocks) per __() ausgewertet.
   Nur für Tests: verändert keine Spieldateien und läuft nicht im ausgelieferten Spiel. */
window.QA={
 W:ms=>new Promise(r=>setTimeout(r,ms)),
 rect(){return cv.getBoundingClientRect()},
 ev(t,id,x,y){const r=QA.rect();cv.dispatchEvent(new PointerEvent(t,{pointerId:id,clientX:r.left+x,clientY:r.top+y,bubbles:true,isPrimary:id===1}))},
 async drag(x,y,dx,dy,steps=10,gap=16){cv.setPointerCapture=()=>{};QA.ev('pointerdown',1,x,y);for(let k=1;k<=steps;k++){QA.ev('pointermove',1,x+dx*k/steps,y+dy*k/steps);if(gap)await QA.W(gap)}QA.ev('pointerup',1,x+dx,y+dy)},
 /* Kamera je Bild mitschreiben (Bildschirm-Pixel) */
 async trace(ms,fn){const c=()=>cam[mode],out=[];let run=true;const t0=performance.now();
  const loop=()=>{if(!run)return;const k=c();out.push({t:performance.now()-t0,x:k.x,y:k.y,z:k.z,v:fn?fn():null});requestAnimationFrame(loop)};requestAnimationFrame(loop);await QA.W(ms);run=false;return out},
 /* warten, bis Kamera und CSS-Animationen zur Ruhe gekommen sind (langsame Prüfrechner ohne Grafikkarte) */
 async settle(max=8000){const t0=performance.now();let last=null,calm=0;const fr=()=>new Promise(r=>requestAnimationFrame(()=>r()));while(performance.now()-t0<max){await QA.W(100);await fr();await fr();const c=cam[mode],k=[c.x,c.y,c.z].map(v=>+v.toFixed(2)).join();
  const anim=document.getAnimations?document.getAnimations().filter(a=>a.playState==='running'&&!(a.effect&&a.effect.getTiming&&a.effect.getTiming().iterations===Infinity)).length:0;
  if(k===last&&!anim&&!camVel&&!ciVel&&!ciTw){if(++calm>=3)return true}else calm=0;last=k}return false},
 saL(){return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sa-left'))||0},
 saR(){return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sa-right'))||0},
 vis(e){if(!e||!e.getClientRects().length)return false;const s=getComputedStyle(e);if(s.visibility==='hidden'||+s.opacity===0||s.display==='none')return false;let p=e;while(p&&p!==document.body){const ps=getComputedStyle(p);if(ps.display==='none'||ps.visibility==='hidden'||+ps.opacity===0)return false;p=p.parentElement}const r=e.getBoundingClientRect();/* 1-px-Elemente (nur für Vorleser) zählen nicht als sichtbar */return r.width>1.5&&r.height>1.5&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth},
 /* oberstes Element an der Mitte: verdeckte Knöpfe (hinter Fenstern) zählen nicht */
 onTop(e){const r=e.getBoundingClientRect(),x=Math.min(innerWidth-1,Math.max(0,r.left+r.width/2)),y=Math.min(innerHeight-1,Math.max(0,r.top+r.height/2)),t=document.elementFromPoint(x,y);return!!t&&(t===e||e.contains(t)||t.contains(e))},
 ownText(e){return[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join(' ').trim()},
 inScroller(e){let p=e.parentElement;while(p&&p!==document.body){const s=getComputedStyle(p);if(/auto|scroll/.test(s.overflowX)&&p.scrollWidth>p.clientWidth+2)return true;p=p.parentElement}return false},
 clean(){const s=document.getElementById('splash');if(s)s.remove();S.welcome=0;S.hint=0;hideHint();closeSheet();closePanel();if(typeof gogClose==='function')gogClose();document.getElementById('reward').classList.remove('on');document.getElementById('toasts').innerHTML=''},
 setupMid(){RES.forEach(r=>S.res[r]=Math.round(cap()*.6));S.gold=2400;PLOTS.forEach(p=>S.lv[p.id]=Math.min(9,p.id==='hq'?10:8));S.lv.hq=10;S.lv.barracks=10;S.lv.workshop=6;S.lv.hangar=5;S.lv.airfield=6;
  S.tier={inf:4,tank:3,art:3,siege:2};S.troops={inf:2400,tank:1300,art:900,siege:400};refresh();fx.length=0},
 march(fast){const e=S.ents.find(x=>x.k==='rebel'&&x.L<=3);const t=now();S.marches=[{id:S.nid++,kind:'atk',eid:e.id,troops:{inf:500,tank:400,art:300,siege:150},off:[],ph:'go',dep:t-(fast?1500:8000),arr:t+(fast?4500:52000),trav:fast?6000:60000}];refresh();return e},
};
'ok'
