// AUTOMATISCH ERZEUGT von scripts-build-server.js aus game/prototype.html – nicht von Hand ändern.
// 104 Top-Level-Definitionen. Gleiche Formeln wie in der App.
/* eslint-disable */
export function makeModel(S){
const SOG={
 version:9,
 maxBuildLv:30,                 // Design-Obergrenze Gebäude (Formeln, Zeppelin-Verhältnis) – aktiv spielbar ist caps.build
 maxTier:10,                    // Design-Obergrenze Truppen (Formeln, NPC-Rebellen) – aktiv spielbar ist caps.tier
 // V3: aktueller Inhaltsstand. Gebäude 27–30 und Truppen ab T10 sind gesperrte Update-Reserven
 // (Formeln bleiben gültig; ein späteres Update hebt nur diese zwei Zahlen an).
 caps:{build:26,tier:9},
 // 4 Kernressourcen (Reihenfolge = Anzeige oben)
 res:{food:{n:'Rationen'},steel:{n:'Stahl'},fuel:{n:'Treibstoff'},ammo:{n:'Munition'}},
 // Truppen: Werte gelten für T1. row = Reihe im Kampf (1 = vorne). Schritt 1: Artillerie 30/8/25 → 40/8/30, damit sie Infanterie kontert (siehe Konter-Matrix)
 troops:{
  inf:  {n:'Infanterie', k:'I',col:'#8fb565',row:1,atk:10,def:12,hp:30,load:6, pow:10,spd:1.0, cost:{food:20,steel:8},          t:1.2,unlockBarracks:1,role:'Schild/Front'},
  tank: {n:'Panzer',     k:'P',col:'#d0a35a',row:2,atk:22,def:20,hp:70,load:12,pow:30,spd:1.2, cost:{steel:50,fuel:30,ammo:8}, t:3.0,unlockBarracks:2,role:'Durchbruch'},
  art:  {n:'Artillerie', k:'A',col:'#d0705a',row:3,atk:40,def:8, hp:30,load:4, pow:30,spd:0.9, cost:{steel:35,fuel:15,ammo:20},t:3.0,unlockBarracks:3,role:'Fernkampf'},
  siege:{n:'Mörser',     k:'M',col:'#9a8fd0',row:4,atk:18,def:10,hp:35,load:5, pow:25,spd:0.75,cost:{steel:40,fuel:20,ammo:30},t:3.5,unlockBarracks:4,role:'Belagerung/Mauerbrecher'}},
 // Marschtempo: Ein Marsch ist so schnell wie seine langsamste Gattung (spd 1,0 = Grundtempo)
 // Stufen-Wachstum: Wert(T) = Wert(T1) · tierGrowth^(T−1)  →  T10 = 14,9 × T1
 tierGrowth:1.35,
 // Kasernen-Stufe, die für T1…T10 nötig ist (Index = Tier)
 tierReqBarracks:[0,1,3,6,9,12,15,18,22,26,30],
 // Beförderung: Kosten = T1-Kosten · promoCostMul · aktuelles Tier; Dauer = promoTime · Tier Sekunden
 promoCostMul:60,promoTime:40,
 // Konter (Schere-Stein-Papier): A schlägt B
 beats:{inf:'tank',tank:'art',art:'inf'},
 counterAdv:1.6,                // Schadensfaktor gegen die gekonterte Gattung
 counterDis:0.7,                // Schadensfaktor gegen die Gattung, die einen kontert
 // Belagerung: schwach im Feld, bricht Mauern
 siege:{fieldAtk:0.8,           // Mörser machen im Feldkampf nur 80 % Schaden
        fieldTaken:1.2,         // … und erleiden 20 % mehr Schaden
        wallBreak:2.5},         // Mauerbonus sinkt um (Mörser-Anteil × 2,5) – ab 40 % Mörser ist die Mauer wirkungslos
 // Mauer: Bonus auf Angriff/Verteidigung/Leben der Verteidiger je Mauerstufe
 wallPerLv:{player:0.10,npc:0.05}
};
SOG.officers={
 // Seltenheit: maxLv = höchste Stufe, xpMul = Faktor auf die XP-Kurve,
 // starFrags = Fragmente für Stern 1…5, dupFrags = Fragmente bei doppelter Ziehung
 rarity:{
  green: {n:'Gewöhnlich',col:'#5fbf4a',maxLv:40,xpMul:1.0,starFrags:[10,20,40,80,160],  dupFrags:10},
  blue:  {n:'Selten',    col:'#4f8fd6',maxLv:50,xpMul:1.2,starFrags:[20,40,80,160,320], dupFrags:20},
  purple:{n:'Episch',    col:'#a05ad6',maxLv:60,xpMul:1.5,starFrags:[30,60,120,240,480],dupFrags:30},
  gold:  {n:'Legendär',  col:'#e8b84f',maxLv:80,xpMul:2.0,starFrags:[50,100,200,400,800],dupFrags:50}},
 // XP bis zur nächsten Stufe: xpNext(L) = round(xpBase · L^xpExp · xpMul)
 xpBase:100,xpExp:1.6,
 // Ausbildungshandbücher (Gegenstück zu den Wachen-Büchern)
 books:{b1:{n:'Handbuch I',xp:100},b2:{n:'Handbuch II',xp:1000},b3:{n:'Handbuch III',xp:10000}},
 // Wert einer Fähigkeit: v(L,S) = (base + perLv·(L−1)) · (1 + starMul·S)
 starMul:0.15,
 // Ränge nach Sternen (0–5)
 ranks:['Leutnant','Oberleutnant','Hauptmann','Major','Oberst','General'],
 // Obergrenzen für Summen aus allen Offizieren (gegen Überbuffen)
 caps:{buildTime:.35,buildCost:.25,researchTime:.35,researchCost:.25,resCost:.25},
 // Basis-Posten: je Posten 1 Offizier, freigeschaltet ab HQ-Stufe. Ein Offizier ist entweder im Posten ODER im Marsch.
 posts:{build:{n:'Bauleitung',hq:1},res:{n:'Versorgung',hq:5},research:{n:'Forschungsstab',hq:8}},
 marchSlots:2,                    // bis zu 2 Offiziere pro Marsch; Patrick und Jussi belegen je einen Platz
 // Rekrutierung: Wahrscheinlichkeiten in %; frag = Fragmente statt ganzer Offizier
 recruit:{
  silver:{n:'Silber-Marke',green:75,blue:22,purple:3,gold:0, fragChance:40,fragAmt:[3,6]},
  gold:  {n:'Gold-Marke',  green:30,blue:45,purple:20,gold:5,fragChance:30,fragAmt:[5,10],duoFragsOnGold:10},   // Legendär-Treffer: 10 Fragmente für Patrick ODER Jussi (je 50 %)
  pity:{goldLegendary:50},        // spätestens jede 50. Gold-Ziehung ergibt Legendär-Fragmente (Patrick oder Jussi)
  goldTokenPrice:300},            // Shop-Preis einer Gold-Marke in Gold (Platzhalter)
 // Fähigkeiten-Freischaltung je Stufe (Index = Fähigkeit 1…4)
 skillUnlock:[1,10,20,30],
 // Stat-Schlüssel: buildTime, buildCost, researchTime, researchCost, resProd, resCost, load, marchSpeed, marchSize,
 //   <truppe>_atk / _def / _hp (inf, tank, art, siege), all_hp, zepDmg, wallDef
 list:{
  kraus: {n:'Feldwebel Kraus',      r:'green', img:'assets/commanders/officer_kraus.png', role:'Bau',
          sk:[{s:'buildTime',base:2,perLv:.10},{s:'buildCost',base:1.5,perLv:.08}]},
  weber: {n:'Hauptmann Weber',      r:'green', img:'assets/commanders/officer_weber.png', role:'Ressourcen',
          sk:[{s:'resProd',base:3,perLv:.12},{s:'load',base:3,perLv:.12}]},
  hahn:  {n:'Unteroffizier Hahn',   r:'green', img:'assets/commanders/officer_hahn.png',  role:'Kampf · Infanterie',
          sk:[{s:'inf_atk',base:2,perLv:.08},{s:'inf_def',base:2,perLv:.08}]},
  vogel: {n:'Leutnant Vogel',       r:'green', img:'assets/commanders/officer_vogel.png', role:'Kampf · Marsch',
          sk:[{s:'marchSpeed',base:3,perLv:.10},{s:'load',base:2,perLv:.08}]},
  brandt:{n:'Major Brandt',         r:'blue',  img:'assets/commanders/officer_brandt.png',role:'Kampf · Infanterie',
          sk:[{s:'inf_atk',base:3,perLv:.12},{s:'inf_hp',base:3,perLv:.12},{s:'marchSize',base:2,perLv:.06}]},
  roth:  {n:'Hauptmann Roth',       r:'blue',  img:'assets/commanders/officer_roth.png',  role:'Kampf · Panzer',
          sk:[{s:'tank_atk',base:3,perLv:.12},{s:'tank_def',base:3,perLv:.12},{s:'marchSpeed',base:2,perLv:.06}]},
  sommer:{n:'Dr. Elena Sommer',     r:'blue',  img:'assets/commanders/officer_sommer.png',role:'Forschung',
          sk:[{s:'researchTime',base:3,perLv:.12},{s:'researchCost',base:2,perLv:.08},{s:'resProd',base:2,perLv:.06}]},
  kranz: {n:'Oberst Kranz',         r:'purple',img:'assets/commanders/officer_kranz.png', role:'Kampf · Artillerie',
          sk:[{s:'art_atk',base:4,perLv:.15},{s:'art_hp',base:3,perLv:.12},{s:'wallDef',base:4,perLv:.15},{s:'all_hp',base:2,perLv:.06}]},
  wolff: {n:'Oberstleutnant Wolff', r:'purple',img:'assets/commanders/officer_wolff.png', role:'Kampf · Panzer',
          sk:[{s:'tank_hp',base:4,perLv:.15},{s:'tank_atk',base:3,perLv:.12},{s:'marchSize',base:3,perLv:.08},{s:'siege_atk',base:3,perLv:.10}]},
  falk:  {n:'Major Lina Falk',      r:'purple',img:'assets/commanders/officer_falk.png',  role:'Bau & Ressourcen',
          sk:[{s:'buildCost',base:3,perLv:.10},{s:'resCost',base:3,perLv:.10},{s:'buildTime',base:3,perLv:.10},{s:'researchCost',base:2,perLv:.06}]}},
 // Legendäres Duo – ein gemeinsamer Datensatz (gemeinsame Stufe, Sterne, Duo-Fragmente)
 duo:{id:'ironclad_skyward',n:'Ironclad & Skyward',r:'gold',
  members:[
   {id:'patrick',n:'Patrick „Ironclad“',img:'assets/commanders/legendary_patrick_v2.png',imgAlt:'assets/commanders/legendary_cmd_1.jpg',spr:'off_patrick',role:'Panzer · Durchbruch',
    sk:[{s:'tank_atk',base:5,perLv:.15},{s:'tank_hp',base:4,perLv:.12},{s:'marchSize',base:3,perLv:.10}]},
   {id:'jussi',n:'Jussi „Skyward“',img:'assets/commanders/legendary_jussi_v2.png',imgAlt:'assets/commanders/legendary_cmd_2.jpg',spr:'off_jussi',role:'Artillerie · Zeppelin',
    sk:[{s:'art_atk',base:5,perLv:.15},{s:'zepDmg',base:6,perLv:.20},{s:'art_def',base:4,perLv:.12}]}],
  // Paar-Bonus (nur wenn Patrick UND Jussi im selben Marsch sind): Wert = base + perStar·Paar-Sterne; Paar-Sterne = min(Sterne Patrick, Sterne Jussi)
  synergy:[{s:'tank_atk',base:3,perStar:2},{s:'art_atk',base:3,perStar:2},{s:'marchSize',base:2,perStar:2},{s:'zepDmg',base:5,perStar:3}],
  // Duo-Fähigkeiten: frei ab Paar-Stufe = min(Stufe Patrick, Stufe Jussi); Wert = base + perStar·Paar-Sterne
  skills:[
   {lv:20,n:'Eiserner Himmel',type:'aktiv',d:'Erste Kampfrunde: Zeppelin und Artillerie feuern eine Vorab-Salve. Schaden = (8 % + 1 % je Stern) des gesamten Artillerie-Angriffs.',base:8,perStar:1},
   {lv:40,n:'Unzertrennlich', type:'passiv',d:'Wenn Panzer UND Artillerie im Marsch sind: Leben aller Truppen + (5 % + 1 % je Stern).',base:5,perStar:1}],
  basePost:{s:'buildTime',base:4,perLv:.08},  // falls das Duo einen Basis-Posten besetzt
  startOwned:true,startLv:1,startStars:0}     // beide ab Start im Kader; jeder levelt einzeln (eigene Stufe, Sterne, Fragmente)
};
const OFF=SOG.officers;
OFF.duo.members.forEach(m=>{OFF.list[m.id]={n:m.n,r:'gold',img:m.img,role:m.role,sk:m.sk,duo:true}});
const MEM=['patrick','jussi'],isMem=id=>MEM.includes(id),memOf=id=>OFF.duo.members[MEM.indexOf(id)];
const normOff=l=>[...new Set((l||[]).flatMap(x=>x==='duo'?MEM:[x]))];
const duoTogether=l=>{const n=normOff(l);return MEM.every(m=>n.includes(m))};
const offSkVal=(sk,L,S)=>(sk.base+sk.perLv*(L-1))*(1+OFF.starMul*S);
function offStats(id){const o=S.off&&S.off.owned[id];if(!o)return{};const d=OFF.list[id],out={};
 d.sk.forEach((sk,i)=>{if(o.lv>=OFF.skillUnlock[i])out[sk.s]=(out[sk.s]||0)+offSkVal(sk,o.lv,o.stars)});return out}
const memStats=id=>offStats(id);
const pairOwned=()=>!!(S.off&&MEM.every(m=>S.off.owned[m]));
const pairStar=()=>pairOwned()?Math.min(...MEM.map(m=>S.off.owned[m].stars)):0;
const pairLv=()=>pairOwned()?Math.min(...MEM.map(m=>S.off.owned[m].lv)):0;
function pairStats(){if(!pairOwned())return{};const st=pairStar(),out={};OFF.duo.synergy.forEach(sy=>out[sy.s]=(out[sy.s]||0)+sy.base+sy.perStar*st);return out}
const duoSkillVal=sk=>sk.base+sk.perStar*pairStar();
function marchOffBonus(list){const out={},l=normOff(list).slice(0,OFF.marchSlots),add=st=>Object.entries(st).forEach(([k,v])=>out[k]=(out[k]||0)+v);
 l.forEach(id=>add(isMem(id)?memStats(id):offStats(id)));if(duoTogether(l))add(pairStats());
 Object.keys(out).forEach(k=>{out[k]=out[k]/100;if(OFF.caps[k]!=null)out[k]=Math.min(out[k],OFF.caps[k])});return out}
function baseOffBonus(){const out={};if(!S.off)return out;Object.entries(S.off.posts).forEach(([p,id])=>{if(!id)return;
  if(isMem(id)){const d=S.off.owned[id];if(!d)return;const b=OFF.duo.basePost;out[b.s]=(out[b.s]||0)+offSkVal(b,d.lv,d.stars);return}
  const st=offStats(id),cat={build:['buildTime','buildCost'],res:['resProd','resCost'],research:['researchTime','researchCost']}[p];
  cat.forEach(k=>{if(st[k])out[k]=(out[k]||0)+st[k]})});
 Object.keys(out).forEach(k=>{out[k]=out[k]/100;if(OFF.caps[k]!=null)out[k]=Math.min(out[k],OFF.caps[k])});return out}
const RES=Object.keys(SOG.res);
const RN={};
RES.forEach(r=>RN[r]=SOG.res[r].n);
const BLD={hangar:{tank_atk:.01,tank_hp:.005,march:.01},artpos:{art_atk:.015,art_def:.005},mortar:{siege_atk:.01,fort:.005,wallBreak:.02,wallMax:.52}};
const bLv=id=>(S&&S.lv&&S.lv[id])||0;
function bldCombat(tgt){const h=bLv('hangar'),a=bLv('artpos'),m=bLv('mortar'),B=BLD,v={};
 if(h){v.tank_atk=B.hangar.tank_atk*h;v.tank_hp=B.hangar.tank_hp*h}
 if(a){v.art_atk=B.artpos.art_atk*a;v.art_def=B.artpos.art_def*a}
 if(m){v.siege_atk=B.mortar.siege_atk*m;if(tgt==='camp'||tgt==='city')v.all_atk=B.mortar.fort*m}
 if(!Object.keys(v).length)return[];const n=[h&&'Panzerhangar '+h,a&&'Artilleriestellung '+a,m&&'Mörserstellung '+m].filter(Boolean).join(', ');return[{n:'Gebäude: '+n,v}]}
const mortarWall=()=>Math.min(BLD.mortar.wallMax,BLD.mortar.wallBreak*bLv('mortar'));
const siegeWall=A=>wallFactor(A)*(1-mortarWall());
const hangarMarch=tr=>{const n=UK.reduce((a,u)=>a+((tr&&tr[u])||0),0);return n?BLD.hangar.march*bLv('hangar')*(((tr.tank)||0)/n):0};
const GEAR={slots:{helm:{n:'Kommandohelm',k:'resProd',per:.008,lab:'Rohstoffproduktion',ico:'gold'},boots:{n:'Marschstiefel',k:'marchSpeed',per:.006,lab:'Marschtempo',ico:'power'},
 weapon:{n:'Dienstwaffe',k:'all_atk',per:.005,lab:'Angriff aller Truppen',ico:'power'},vest:{n:'Schutzweste',k:'all_def',per:.005,lab:'Verteidigung aller Truppen',ico:'fort'}},
 cost:L=>{const f=Math.pow(1.3,L-1);return{steel:Math.round(300*f),ammo:Math.round(200*f),fuel:Math.round(120*f)}},
 /* Schmiedezeit in Sekunden: St. 1 = 2 Min., St. 26 ≈ 17 Std. (Bauwesen und Bautempo-Boni kürzen mit) */
 time:L=>Math.max(1,Math.round(120*Math.pow(1.28,L-1)*(1-.03*TL('constr'))*(1-speedShare('buildTime').total)*tf()))};
const gearLv=g=>(S&&S.gear&&S.gear[g])||0;
const gearB=k=>Object.entries(GEAR.slots).reduce((a,[g,d])=>a+(d.k===k?d.per*gearLv(g):0),0);
const gearCombat=()=>{const a=gearB('all_atk'),d=gearB('all_def');return a||d?[{n:'Ausrüstung (Werkstatt)',v:{all_atk:a,all_def:d}}]:[]};
const U={};
Object.entries(SOG.troops).forEach(([k,v])=>U[k]={...v,un:v.unlockBarracks});
const UK=Object.keys(SOG.troops),BEATS=SOG.beats;
const usum=o=>UK.reduce((s,u)=>s+((o&&o[u])||0),0);
const PWU={};
UK.forEach(u=>PWU[u]=SOG.troops[u].pow);
const TREQ=SOG.tierReqBarracks,TMAXT=SOG.caps.tier,TDES=SOG.maxTier,EV_DUR=30*60*1000;
const TECH={
 agri:{c:'eco',r:1,n:'Landwirtschaft',e:.05,u:'%',d:'Nahrungsproduktion',max:10},
 metal:{c:'eco',r:1,n:'Metallurgie',e:.05,u:'%',d:'Stahlproduktion',max:10},
 oil:{c:'eco',r:2,n:'Ölförderung',e:.05,u:'%',d:'Treibstoffproduktion',max:10,req:{agri:2}},
 fin:{c:'eco',r:2,n:'Munitionstechnik',e:.05,u:'%',d:'Munitionsproduktion',max:10,req:{metal:2}},
 store:{c:'eco',r:2,n:'Lagertechnik',e:.08,u:'%',d:'Lagerkapazität',max:10,req:{agri:3}},
 constr:{c:'eco',r:3,n:'Bauwesen',e:.03,u:'%',d:'schnellere Bauzeit',max:10,req:{metal:4}},
 science:{c:'eco',r:3,n:'Wissenschaft',e:.03,u:'%',d:'schnellere Forschung',max:10,req:{fin:3}},
 indust:{c:'eco',r:4,n:'Industrialisierung',e:.04,u:'%',d:'gesamte Produktion',max:15,req:{oil:5,fin:5}},
 automat:{c:'eco',r:5,n:'Automatisierung',e:.1,u:'%',d:'Speicher der Produktionsgebäude',max:10,req:{indust:5,constr:5}},
 ballist:{c:'mil',r:1,n:'Ballistik',e:.03,u:'%',d:'Angriff aller Truppen',max:20},
 guard:{c:'mil',r:1,n:'Panzerung',e:.03,u:'%',d:'Verteidigung aller Truppen',max:20},
 armor:{c:'mil',r:1,n:'Ausdauertraining',e:.03,u:'%',d:'Gesundheit aller Truppen',max:20},
 drill:{c:'mil',r:2,n:'Drill',e:.05,u:'%',d:'schnellere Ausbildung',max:10,req:{ballist:3}},
 medic:{c:'mil',r:2,n:'Feldmedizin',e:.06,u:'%',d:'Lazarettplatz und Heiltempo',max:10,req:{armor:3}},
 tactic:{c:'mil',r:3,n:'Taktik',e:.02,u:'%',d:'Angriff und Gesundheit bei Kontervorteil',max:15,req:{ballist:6,armor:6}},
 doctr:{c:'mil',r:4,n:'Militärdoktrin',e:.02,u:'%',d:'Angriff aller Truppen',max:20,req:{tactic:5}},
 bastion:{c:'mil',r:4,n:'Schutzdoktrin',e:.02,u:'%',d:'Verteidigung aller Truppen',max:20,req:{tactic:5,guard:8}},
 elite:{c:'mil',r:5,n:'Elitetruppen',e:.02,u:'%',d:'Gesundheit aller Truppen',max:20,req:{doctr:5,medic:5}},
 infA:{c:'unit',r:1,n:'Infanterie-Waffen',e:.04,u:'%',d:'Angriff Infanterie',max:15},
 infD:{c:'unit',r:1,n:'Infanterie-Deckung',e:.04,u:'%',d:'Verteidigung Infanterie',max:15},
 infH:{c:'unit',r:1,n:'Infanterie-Ausdauer',e:.04,u:'%',d:'Gesundheit Infanterie',max:15},
 tankA:{c:'unit',r:2,n:'Panzerkanonen',e:.04,u:'%',d:'Angriff Panzer',max:15,req:{infA:3}},
 tankD:{c:'unit',r:2,n:'Reaktivpanzerung',e:.04,u:'%',d:'Verteidigung Panzer',max:15,req:{infD:3}},
 tankH:{c:'unit',r:2,n:'Panzerwartung',e:.04,u:'%',d:'Gesundheit Panzer',max:15,req:{infH:3}},
 artA:{c:'unit',r:3,n:'Präzisionsgranaten',e:.04,u:'%',d:'Angriff Artillerie',max:15,req:{tankA:3}},
 artD:{c:'unit',r:3,n:'Stellungsbau',e:.04,u:'%',d:'Verteidigung Artillerie',max:15,req:{tankD:3}},
 artH:{c:'unit',r:3,n:'Mobile Lafetten',e:.04,u:'%',d:'Gesundheit Artillerie',max:15,req:{tankH:3}},
 siegeA:{c:'unit',r:4,n:'Sprenggranaten',e:.04,u:'%',d:'Angriff Mörser',max:15,req:{artA:3}},
 siegeD:{c:'unit',r:4,n:'Panzerplatten',e:.04,u:'%',d:'Verteidigung Mörser',max:15,req:{artD:3}},
 siegeH:{c:'unit',r:4,n:'Feldreparatur',e:.04,u:'%',d:'Gesundheit Mörser',max:15,req:{artH:3}},
 logist:{c:'log',r:1,n:'Logistik',e:.05,u:'%',d:'Marschtempo',max:10},
 carryT:{c:'log',r:1,n:'Transportwesen',e:.06,u:'%',d:'Traglast',max:10},
 gather:{c:'log',r:2,n:'Abbautechnik',e:.08,u:'%',d:'Sammeltempo',max:10,req:{carryT:3}},
 scoutT:{c:'log',r:2,n:'Aufklärung',e:.1,u:'%',d:'günstigeres Ausspähen',max:5,req:{logist:3}},
 march:{c:'log',r:3,n:'Marschkommando',e:1,u:'',d:'zusätzlicher Marsch',max:2,req:{logist:5,carryT:5}},
 fort:{c:'def',r:1,n:'Befestigung',e:.03,u:'%',d:'Verteidigung der Stadt',max:15},
 garris:{c:'def',r:2,n:'Garnison',e:.03,u:'%',d:'Leben der Verteidiger',max:15,req:{fort:3}},
 bunker:{c:'def',r:3,n:'Bunkerbau',e:.04,u:'%',d:'weniger Gefallene, mehr Verwundete',max:10,req:{garris:5}},
 bombT:{c:'air',r:3,n:'Bombentechnik',e:.05,u:'%',d:'Zeppelin-Schaden',max:15,air:1},
 aeroD:{c:'air',r:3,n:'Flugabwehr-Schutz',e:.02,u:'%',d:'Verteidigung, wenn der Zeppelin mitfliegt',max:15,air:3},
 aeroS:{c:'air',r:4,n:'Strahltriebwerke',e:.03,u:'%',d:'Marschtempo mit Zeppelin',max:10,air:5,req:{bombT:5}},
 counter:{c:'def',r:4,n:'Gegenschlag',e:.03,u:'%',d:'Angriff der Verteidiger',max:15,req:{bunker:3}}};
const TK=Object.keys(TECH),TL=k=>(S.tech&&S.tech[k])||0,TMAX=TK.reduce((s,k)=>s+TECH[k].max,0);
SOG.shop={
 currency:'EUR',
 products:[
  {id:'starter',productId:'sog.pack.starter',n:'Startpaket',price:1.99,once:1,rewards:{gold:300,food:3000,steel:3000,fuel:1500,ammo:1500},asset:'icon.pack_premium',d:'Einmal pro Konto'},
  {id:'builder',productId:'sog.unlock.builder2',n:'Zweiter Bautrupp',price:2.99,once:1,rewards:{builder:1},asset:'icon.sp_build',d:'Dauerhaft zwei Gebäude gleichzeitig bauen'},
  {id:'g1',productId:'sog.gold.s',n:'Gold S',price:0.99,rewards:{gold:100},asset:'icon.pack_basic'},
  {id:'g2',productId:'sog.gold.l',n:'Gold L',price:4.99,rewards:{gold:620},asset:'icon.gold',d:'Rund 23 % mehr Gold pro Euro als Gold S'}]};
const NAMES=['Stahlwolf','Nordwacht','Eisenherz','RoterFalke','Kaiserjäger','Sturmgrau','Donnerberg','Wüstenfuchs','Blaue Lanze','Feldmarschall','Ostfront','Grenzposten'];
const $=s=>document.querySelector(s),now=()=>Date.now(),pad=n=>String(n).padStart(2,'0');
function fmtT(s){s=Math.max(0,Math.ceil(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return h?`${h}:${pad(m)}:${pad(x)}`:`${m}:${pad(x)}`}
function fmtN(n){n=Math.floor(n);return n>=1e6?(n/1e6).toFixed(1).replace('.',',')+' Mio':n>=1e4?(n/1e3).toFixed(1).replace('.',',')+'k':n.toLocaleString('de-DE')}
const tf=()=>S.fast?.05:1;
const hospCap=()=>S.lv.hosp?Math.round((60+60*S.lv.hosp)*(1+.06*TL('medic'))*(1+vipB('hospCap'))):0;
const hl=id=>S.heroes[id]?S.heroes[id].lv:0;
const atkBonus=()=>.03*TL('ballist')+.02*TL('doctr')+.03*(hl('brandt')-1);
const hpBonus=()=>.03*TL('armor')+.02*TL('elite');
const defBonus=()=>.03*TL('guard')+.02*TL('bastion');
const MULT=(t,u)=>{let m=BEATS[t]===u?SOG.counterAdv:BEATS[u]===t?SOG.counterDis:1;if(t==='siege')m*=SOG.siege.fieldAtk;if(u==='siege')m*=SOG.siege.fieldTaken;return m};
const wallFactor=A=>{const n=usum(A);return n?Math.max(0,1-((A.siege||0)/n)*SOG.siege.wallBreak):1};
SOG.combat={
 maxRounds:10,                // höchstens 10 Kampfrunden; danach hält der Verteidiger
 dmgScale:0.4,                // Schaden = n · ATK · ATK/(ATK+DEF_Ziel) · Konter · dmgScale  (0,4 → typische Gefechte dauern 3–6 Runden)
 routAt:0.60,                 // eine Seite gibt auf, wenn sie ≥ 60 % ihrer Start-Kampfkraft verloren hat
 // Zielpriorität: Reihe 1 = vorne. reach = Anteil des Schadens auf die 1., 2., 3. … LEBENDE gegnerische Reihe
 // (fehlende Reihen rücken nach; Gewichte werden auf 100 % umgelegt). Überschaden fließt in die nächste Reihe.
 reach:{inf:[1],              // Infanterie: nur Frontlinie
        tank:[.7,.3],         // Panzer: Durchbruch, 30 % in die zweite Reihe
        art:[.5,.3,.2],       // Artillerie: Fernkampf bis in den Rückraum
        siege:[.6,.4]},       // Mörser: Steilfeuer in die ersten zwei Reihen
 // Marschgröße: (base + perHQ·(HQ−1) + Forschung + VIP) · (1 + Σ Marschgröße-% der Marsch-Offiziere inkl. Paar-Bonus)
 march:{base:150,perHQ:100,researchFlat:0,vipFlat:0},
 // Verluste → Verwundete (bis das Lazarett voll ist), Rest gefallen
 wounded:{attack:0.5,defendCity:0.9,npc:0},
 // XP = besiegte Kampfkraft · perPow (Sieg) bzw. · perPow · lossShare (Niederlage); gleich für Kommandant und jeden Marsch-Offizier
 xp:{perPow:0.02,lossShare:0.3},
 // Zeppelin (Modul 3): Schaden je Runde = baseDmg · (1 + Zeppelin-Schaden-%), wirkt wie Artillerie-Feuer
 zep:{baseDmg:0},                 // ersetzt durch SOG.zeppelin (Schritt 3): Runden-Schaden = zepBase(L) · (1 + Zeppelin-Schaden-%)
 // Vorschlag Rebellenlager (für Modul 8): Größe(L) = perL · L (wächst wie die Marschgröße), Tier = ceil(L/3), feste Mischung
 npcRebel:{perL:110,mix:{inf:.40,tank:.25,art:.25,siege:.10}}
};
const CB=SOG.combat;
function cStats(u,tier,b){const g=Math.pow(SOG.tierGrowth,(tier||1)-1),t=SOG.troops[u],x=(b&&b[u])||{};return{atk:t.atk*g*(1+(x.atk||0)),def:t.def*g*(1+(x.def||0)),hp:t.hp*g*(1+(x.hp||0))}}
function cBonus(parts){const b={};UK.forEach(u=>b[u]={atk:0,def:0,hp:0});(parts||[]).forEach(p=>Object.entries(p.v||{}).forEach(([k,v])=>{const i=k.indexOf('_'),ty=k.slice(0,i),st=k.slice(i+1);
 if(!['atk','def','hp'].includes(st))return;(ty==='all'?UK:[ty]).forEach(u=>{if(b[u])b[u][st]+=v})}));return b}
const cTier=(s,u)=>typeof s.tier==='number'?s.tier:((s.tier&&s.tier[u])||1);
const cPow=(s,n)=>UK.reduce((a,u)=>a+(n[u]||0)*PWU[u]*Math.pow(SOG.tierGrowth,cTier(s,u)-1),0);
function marchCap(hq,offList,flat){const M=CB.march,f=flat||{},base=M.base+M.perHQ*(hq-1)+(f.research??M.researchFlat)+(f.vip??(M.vipFlat+vipB('marchFlat'))),pct=(marchOffBonus(offList||[]).marchSize||0);
 return{base,pct,cap:Math.floor(base*(1+pct))}}
function npcRebel(L){const R=CB.npcRebel,tot=Math.round(R.perL*L),tr={};UK.forEach(u=>tr[u]=Math.round(tot*R.mix[u]));return{troops:tr,tier:Math.min(TDES,Math.ceil(L/3))}}
function cSide(o){const parts=[],flags=[],off=normOff(o.off||[]).slice(0,OFF.marchSlots);
 if(o.research)parts.push({n:'Forschung',v:o.research});(o.extra||[]).forEach(p=>parts.push(p));
 if(off.length){const ob=marchOffBonus(off);parts.push({n:'Offiziere: '+off.map(id=>OFF.list[id].n).join(', ')+(duoTogether(off)?' (inkl. Paar-Bonus)':''),v:ob})}
 let salvo=0,zep=0;const tr={};UK.forEach(u=>tr[u]=Math.max(0,(o.troops&&o.troops[u])||0));
 if(duoTogether(off)){const pl=pairLv(),D=OFF.duo;
  if(pl>=D.skills[0].lv&&(tr.art||0)>0){salvo=duoSkillVal(D.skills[0])/100;flags.push(`Eiserner Himmel: Vorab-Salve ${(salvo*100).toFixed(0)} % des Artillerie-Angriffs`)}
  else flags.push(`Eiserner Himmel inaktiv (Paar-Stufe ${pl} < ${D.skills[0].lv}${(tr.art||0)>0?'':' oder keine Artillerie'})`);
  if(pl>=D.skills[1].lv&&(tr.tank||0)>0&&(tr.art||0)>0){const v=duoSkillVal(D.skills[1])/100;parts.push({n:'Unzertrennlich',v:{all_hp:v}})}
  else flags.push(`Unzertrennlich inaktiv (Paar-Stufe ${pl} < ${D.skills[1].lv}${(tr.tank&&tr.art)?'':' oder nicht Panzer + Artillerie'})`)}
 if(o.wall){parts.push({n:`Mauer Stufe ${o.wall.lv}`,v:{all_atk:o.wall.v,all_def:o.wall.v,all_hp:o.wall.v}})}
 const ob=parts.find(p=>p.n.startsWith('Offiziere'));let zs=null,zsalvo=0;
 if(o.zeppelin){zs=zepStats(o.zeppelin,((ob&&ob.v.zepDmg)||0)+(o.zepExtra||0));zep=zs.dmg;parts.push({n:`Kriegs-Zeppelin Stufe ${zs.L}`,v:{...zs.sup,zepDmg:zs.modPct}});
  if(zs.salvo){zsalvo+=zs.salvo;flags.push(`Bombenteppich: Zeppelin-Salve in Runde 0 (${ZEP.salvo.mul.toFixed(1).replace('.',',')} × Runden-Schaden)`)}
  if(salvo>0){zsalvo+=zs.dmg*ZEP.eiserner.share;flags.push('Eiserner Himmel: Jussis Zeppelin fliegt die Vorab-Salve mit')}}
 return{name:o.name,troops:{...tr},tier:o.tier||1,bon:cBonus(parts),parts,flags,salvo,zep,zsalvo,zov:zs?{atk:zs.atk,pierce:zs.pierce}:null,zs,off,ctx:o.ctx||'attack',hospFree:o.hospFree??Infinity}}
function cHit(X,u,pool,Y,n,dmg,ov){const st=ov||X.st[u],pc=ov?ov.pierce||0:0,rows=UK.filter(v=>n.Y[v]>1e-9).sort((a,b)=>SOG.troops[a].row-SOG.troops[b].row);if(!rows.length||pool<=0)return;
 const w=CB.reach[u].slice(0,rows.length),ws=w.reduce((a,b)=>a+b,0);
 w.forEach((wi,i)=>{const v=rows[i],sv=Y.st[v];dmg[v]=(dmg[v]||0)+pool*(wi/ws)*MULT(u,v)*(st.atk/(st.atk+sv.def*(1-pc)))})}
function cApply(Y,nY,dmg){const kill={};let carry=0;UK.slice().sort((a,b)=>SOG.troops[a].row-SOG.troops[b].row).forEach(v=>{const d=(dmg[v]||0)+carry;carry=0;if(!d)return;
  const hp=Y.st[v].hp,can=nY[v]*hp;if(d>=can){kill[v]=nY[v];carry=d-can;nY[v]=0}else{kill[v]=d/hp;nY[v]-=d/hp}});return kill}
function simBattle(A,D){const S2=[A,D].map(s=>({...s,st:Object.fromEntries(UK.map(u=>[u,cStats(u,cTier(s,u),s.bon)])),n:{...s.troops}}));
 const[a,d]=S2,p0=[cPow(a,a.troops),cPow(d,d.troops)],log=[];
 // Runde 0: Vorab-Salve (Eiserner Himmel) und Zeppelin-Anflug
 const sumD=o=>Object.values(o).reduce((x,y)=>x+y,0);
 if(a.salvo>0||a.zsalvo>0){const dmg={},dz={};if(a.salvo>0)cHit(a,'art',a.salvo*(a.n.art||0)*a.st.art.atk,d,{Y:d.n},dmg);if(a.zsalvo>0){cHit(a,'art',a.zsalvo,d,{Y:d.n},dz,a.zov);for(const v in dz)dmg[v]=(dmg[v]||0)+dz[v]}
  const k=cApply(d,d.n,dmg);log.push({r:0,note:'Vorab-Salve',aDmg:sumD(dmg),zDmg:sumD(dz),aKill:k,dDmg:0,dKill:{},left:[{...a.n},{...d.n}]})}
 let win=null,end='';
 for(let r=1;r<=CB.maxRounds;r++){const dA={},dD={};
  UK.forEach(u=>{if(a.n[u]>0)cHit(a,u,a.n[u]*a.st[u].atk*CB.dmgScale,d,{Y:d.n},dA);if(d.n[u]>0)cHit(d,u,d.n[u]*d.st[u].atk*CB.dmgScale,a,{Y:a.n},dD)});
  const dz={};if(a.zep>0){cHit(a,'art',a.zep,d,{Y:d.n},dz,a.zov);for(const v in dz)dA[v]=(dA[v]||0)+dz[v]}
  const kD=cApply(d,d.n,dA),kA=cApply(a,a.n,dD);
  log.push({r,zDmg:sumD(dz),aDmg:Object.values(dA).reduce((x,y)=>x+y,0),aKill:kD,dDmg:Object.values(dD).reduce((x,y)=>x+y,0),dKill:kA,left:[{...a.n},{...d.n}]});
  const fa=cPow(a,a.n)/p0[0],fd=cPow(d,d.n)/p0[1],ra=fa<=1-CB.routAt,rd=fd<=1-CB.routAt;
  if(rd||ra){win=rd&&ra?(fa>fd?'A':'D'):rd?'A':'D';end=(fd<=1e-6?'Verteidiger vernichtet':fa<=1e-6?'Angreifer vernichtet':(win==='A'?'Verteidiger gibt auf':'Angreifer zieht sich zurück'))+` (Runde ${r})`;break}}
 if(!win){win='D';end=`Runde ${CB.maxRounds} erreicht – Verteidiger hält`}
 // Verluste, Verwundete, XP
 const out=S2.map((s,i)=>{const lost={},wd={},dead={};let free=s.hospFree;const share=CB.wounded[s.ctx]??0;
  UK.forEach(u=>{lost[u]=Math.round((s.troops[u]||0)-s.n[u])});UK.forEach(u=>{const w=Math.min(Math.floor(lost[u]*share),Math.max(0,free));wd[u]=w;free-=w;dead[u]=lost[u]-w});
  return{name:s.name,start:{...s.troops},left:Object.fromEntries(UK.map(u=>[u,Math.round(s.n[u])])),lost,wounded:wd,dead,pow0:Math.round(p0[i]),powLeft:Math.round(cPow(s,s.n))}});
 const killedPow=out[1].pow0-out[1].powLeft,xp=Math.round(killedPow*CB.xp.perPow*(win==='A'?1:CB.xp.lossShare));
 return{win,end,rounds:log,A:out[0],D:out[1],xp,aParts:A.parts,dParts:D.parts,flags:A.flags,stats:[a.st,d.st]}}
function cText(res,ttl){const f=x=>x>=100?Math.round(x).toLocaleString('de-DE'):x.toFixed(1).replace('.',','),tr=o=>UK.filter(u=>o[u]).map(u=>`${SOG.troops[u].k} ${Math.round(o[u])}`).join(' · ')||'–';
 const L=[`### ${ttl}`,`Angreifer: ${res.A.name} – ${tr(res.A.start)} (Kampfkraft ${f(res.A.pow0)})`,`Verteidiger: ${res.D.name} – ${tr(res.D.start)} (Kampfkraft ${f(res.D.pow0)})`];
 const pb=ps=>ps.map(p=>`${p.n}: `+Object.entries(p.v).filter(([k,v])=>v&&/_(atk|def|hp)$|marchSize|zepDmg/.test(k)).map(([k,v])=>`${k} +${(v*100).toFixed(1).replace('.',',')} %`).join(', ')).join(' | ');
 L.push(`Boni Angreifer: ${pb(res.aParts)||'keine'}`);if(res.flags.length)L.push(`Duo: ${res.flags.join(' · ')}`);L.push(`Boni Verteidiger: ${pb(res.dParts)||'keine'}`);
 L.push('','| Runde | Schaden A→D | Gefallen bei D | Schaden D→A | Gefallen bei A | übrig A | übrig D |','|---|---|---|---|---|---|---|');
 res.rounds.forEach(r=>L.push(`| ${r.r===0?'0 (Salve)':r.r} | ${f(r.aDmg)}${r.zDmg?` (Zeppelin ${f(r.zDmg)})`:''} | ${tr(r.aKill)} | ${f(r.dDmg)} | ${tr(r.dKill)} | ${tr(r.left[0])} | ${tr(r.left[1])} |`));
 L.push('',`**Ergebnis: ${res.win==='A'?'SIEG Angreifer':'SIEG Verteidiger'}** – ${res.end}`);
 [['Angreifer',res.A],['Verteidiger',res.D]].forEach(([n,s])=>L.push(`${n}: verloren ${tr(s.lost)} → verwundet ${tr(s.wounded)}, gefallen ${tr(s.dead)} · Kampfkraft ${f(s.pow0)} → ${f(s.powLeft)}`));
 L.push(`XP für Kommandant und jeden Marsch-Offizier: ${res.xp}`);return L.join('\n')}
SOG.zeppelin={
 maxLv:30,                        // Zeppelin-Stufe ≤ Flugplatz-Stufe (Flugplatz ab Kaserne 10)
 base0:250,grow:1.20,             // Grundschaden je Runde: 250 · 1,20^(L−1)  (Ziel: ca. 15–25 % des Marsch-Schadens)
 atk0:40,atkGrow:1.12,            // Bomben-Wucht für die Panzerungs-Formel: 40 · 1,12^(L−1)  → Schaden · W/(W + DEF_Ziel·(1−Durchschlag))
 salvo:{unlockLv:5,mul:1.5},      // „Bombenteppich“ in Runde 0 ab Stufe 5: 1,5 × Runden-Schaden
 eiserner:{share:1.0},            // Duo-Synergie: Ist „Eiserner Himmel“ aktiv, fliegt der Zeppelin mit → + 1,0 × Runden-Schaden in Runde 0
 // Ausbau: Kosten und Zeit je Stufe L (Zeit in Minuten, im Prototyp wie Forschung beschleunigt)
 lvCost:L=>({steel:Math.round(3000*Math.pow(1.15,L-1)),fuel:Math.round(3000*Math.pow(1.15,L-1)),ammo:Math.round(1500*Math.pow(1.15,L-1))}),
 lvParts:L=>10*L,lvMin:L=>Math.round(15*Math.pow(1.22,L-1)),
 // Module: 4 Plätze, Stufe 0…20 und höchstens Zeppelin-Stufe
 modMax:20,
 mods:{
  bomb:{n:'Bombenschacht', d:'Zeppelin-Schaden',        per:{zepDmg:.03}},          // +3 % je Stufe → max. +60 %
  aim: {n:'Zielsystem',    d:'Durchschlag (ignoriert DEF)',per:{pierce:.02}},        // 2 % je Stufe → max. 40 %
  hull:{n:'Panzerhülle',   d:'Unterstützung: DEF & Leben aller Truppen',per:{all_def:.01,all_hp:.01}},
  eng: {n:'Triebwerke',    d:'Marschtempo & Aufklärung',per:{marchSpeed:.01,scout:.02}}},
 modCost:m=>({steel:Math.round(1000*Math.pow(1.13,m-1)),fuel:Math.round(800*Math.pow(1.13,m-1))}),modParts:m=>3*m,modMin:m=>Math.round(8*Math.pow(1.18,m-1))
};
const ZEP=SOG.zeppelin;
const zepBase=L=>ZEP.base0*Math.pow(ZEP.grow,L-1),zepAtk=L=>ZEP.atk0*Math.pow(ZEP.atkGrow,L-1);
function zepStats(z,offPct){const L=Math.max(1,Math.min(ZEP.maxLv,z.lv||1)),m=z.mods||{},lv=k=>Math.min(ZEP.modMax,L,m[k]||0);
 const modPct=ZEP.mods.bomb.per.zepDmg*lv('bomb'),pct=(offPct||0)+modPct,base=zepBase(L),dmg=base*(1+pct);
 return{L,base,offPct:offPct||0,modPct,pct,dmg,atk:zepAtk(L),pierce:ZEP.mods.aim.per.pierce*lv('aim'),salvo:L>=ZEP.salvo.unlockLv?dmg*ZEP.salvo.mul:0,
  sup:{all_def:ZEP.mods.hull.per.all_def*lv('hull'),all_hp:ZEP.mods.hull.per.all_hp*lv('hull')},marchSpeed:ZEP.mods.eng.per.marchSpeed*lv('eng'),scout:ZEP.mods.eng.per.scout*lv('eng')}}
SOG.world={
 size:512,center:{x:256,y:256},   // Königreich 512 × 512 Felder, Koordinaten 0…511
 sector:32,                       // 16 × 16 Sektoren à 32 × 32 Felder (Laden/Abo nach sichtbarem Ausschnitt)
 // Zonen als Ringe um das Zentrale Oberkommando (Abstand = Luftlinie zur Mitte)
 zones:[
  {id:1,n:'Grenzland',  rMin:192,danger:1,rebel:[1,6],  field:[1,3],dens:{rebel:10,field:9,city:1},spawn:true},
  {id:2,n:'Hinterland', rMin:128,danger:2,rebel:[5,12], field:[2,4],dens:{rebel:10,field:8,city:1},spawn:false},  // seit Grenzland-Regel kein Start mehr hier
  {id:3,n:'Frontgebiet',rMin:72, danger:3,rebel:[10,18],field:[3,5],dens:{rebel:9, field:6,city:1}},
  {id:4,n:'Kernzone',   rMin:24, danger:4,rebel:[16,24],field:[4,6],dens:{rebel:8, field:5,city:0}},
  {id:5,n:'Oberkommando',rMin:0, danger:5,rebel:[22,30],field:[6,6],dens:{rebel:4, field:3,city:0}}],
 march:{secPerTile:12,cap:.50},   // Grundtempo 12 s je Feld bei Tempo 1,0; Tempo-Boni gesamt höchstens +50 %
 gather:{rate:2.0,fieldAmt:L=>6000*L},  // 2 Rohstoffe/s (+8 % je Abbautechnik); Sammelpunkt Stufe L hat 6.000·L
 respawn:{rebelMin:30,fieldMin:60},     // besiegte Lager / leere Felder kommen nach 30 / 60 Min. in derselben Zone neu
 cityGap:3                              // Mindestabstand zwischen Städten
};
const WD=SOG.world;
const wDist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function zoneAt(x,y){const r=Math.hypot(x-WD.center.x,y-WD.center.y);return WD.zones.find(z=>r>=z.rMin)}
function wRng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const wSeed=(seed,sx,sy,k)=>(seed*73856093)^(sx*19349663)^(sy*83492791)^(k*2654435761);
function genSector(seed,sx,sy){const S0=WD.sector,cx=sx*S0+S0/2,cy=sy*S0+S0/2,z=zoneAt(cx,cy),rng=wRng(wSeed(seed,sx,sy,1)),out=[],used=new Set();
 const free=(gap)=>{for(let k=0;k<60;k++){const x=sx*S0+Math.floor(rng()*S0),y=sy*S0+Math.floor(rng()*S0);let ok=true;for(let dy=-gap;dy<=gap&&ok;dy++)for(let dx=-gap;dx<=gap;dx++)if(used.has((x+dx)+','+(y+dy))){ok=false;break}
  if(ok&&Math.hypot(x-WD.center.x,y-WD.center.y)>3){used.add(x+','+y);return{x,y}}}return null};
 const lvIn=([a,b])=>a+Math.floor(rng()*(b-a+1));
 for(let i=0;i<z.dens.city;i++){const p=free(WD.cityGap);if(p){const zz=zoneAt(p.x,p.y);out.push({id:`city:${p.x}:${p.y}`,k:'city',...p,L:Math.min(25,2+zz.danger*3+Math.floor(rng()*4)),zone:zz.id,npc:true})}}
 for(let i=0;i<z.dens.rebel;i++){const p=free(1);if(p){const zz=zoneAt(p.x,p.y),L=lvIn(zz.rebel),nr=npcRebel(L);out.push({id:`rebel:${p.x}:${p.y}`,k:'rebel',...p,L,zone:zz.id,troops:nr.troops,tier:nr.tier})}}
 for(let i=0;i<z.dens.field;i++){const p=free(1);if(p){const zz=zoneAt(p.x,p.y),L=lvIn(zz.field);out.push({id:`field:${p.x}:${p.y}`,k:'field',...p,L,zone:zz.id,r:RES[Math.floor(rng()*4)],amt:WD.gather.fieldAmt(L)})}}
 if(sx===WD.size/S0/2&&sy===WD.size/S0/2)out.push({id:'hq:256:256',k:'command',x:WD.center.x,y:WD.center.y,L:30,zone:5});   // Zentrales Oberkommando (Modul 9)
 return out}
function genKingdom(seed){const n=WD.size/WD.sector,all=[];for(let sy=0;sy<n;sy++)for(let sx=0;sx<n;sx++)all.push(...genSector(seed,sx,sy));return all}
function spawnCityPos(seed,taken,salt=0){const rng=wRng(wSeed(seed,salt,7,3)),r0=WD.zones[0].rMin+4,rr=WD.size/2-3-r0;for(let k=0;k<4000;k++){const a=rng()*Math.PI*2,r=r0+rng()*rr*1.38,x=Math.round(WD.center.x+Math.cos(a)*r),y=Math.round(WD.center.y+Math.sin(a)*r);
  if(x<2||y<2||x>WD.size-3||y>WD.size-3)continue;const z=zoneAt(x,y);if(!z.spawn)continue;if(taken.some(t=>Math.abs(t.x-x)<=WD.cityGap&&Math.abs(t.y-y)<=WD.cityGap))continue;return{x,y,zone:z.id}}return null}
function marchSpeedInfo(o){const tr=o.troops||{},us=UK.filter(u=>(tr[u]||0)>0),unit=us.length?Math.min(...us.map(u=>SOG.troops[u].spd)):1;
 const logist=1+.05*(o.logist??TL('logist')),off=(marchOffBonus(o.off||[]).marchSpeed||0),vip=vipB('marchSpeed',o.vip),
  zep=o.zeppelin?(zepStats(o.zeppelin,0).marchSpeed+.03*(o.aeroS??TL('aeroS'))):0,bld=(o.bld??hangarMarch(tr))+(o.gear??gearB('marchSpeed')),sum=off+vip+zep+bld,share=Math.min(WD.march.cap,sum);
 return{unit,slow:us.find(u=>SOG.troops[u].spd===unit),logist,off,vip,zep,bld,sum,share,capped:sum>WD.march.cap,mul:unit*logist*(1+share)}}
function marchTime(from,to,o){const d=wDist(from,to),sp=marchSpeedInfo(o);return{d,...sp,sec:d*WD.march.secPerTile/sp.mul}}
function carryCap(tr,o){return UK.reduce((a,u)=>a+(tr[u]||0)*SOG.troops[u].load,0)*(1+.06*(o.carryT??TL('carryT')))*(1+(marchOffBonus(o.off||[]).load||0))}
function simMarch(o){const ev=[],t0=o.t0||0,go=marchTime(o.from,o.to,o);let t=t0+go.sec,tr={...o.troops},loot=null,res=null;
 ev.push({t:t0,e:`Abmarsch von (${o.from.x}|${o.from.y}) nach (${o.to.x}|${o.to.y}) · ${go.d.toFixed(1).replace('.',',')} Felder · Tempo ×${go.mul.toFixed(2).replace('.',',')}`});
 ev.push({t,e:`Ankunft (${o.to.k==='rebel'?'Rebellenlager St. '+o.to.L:o.to.k==='field'?'Sammelpunkt '+RN[o.to.r]+' St. '+o.to.L:o.to.k})`});
 if(o.to.k==='rebel'){res=simBattle(cSide({name:'Marsch',troops:tr,tier:o.tier,off:o.off,research:o.research,extra:o.extra,zeppelin:o.zeppelin,hospFree:o.hospFree??Infinity}),cSide({name:'Lager',troops:o.to.troops,tier:o.to.tier,ctx:'npc'}));
  const win=res.win==='A';tr=res.A.left;const rr=res.rounds.filter(x=>x.r>0).length;
  if(win){loot={};RES.forEach(r=>loot[r]=Math.round(o.to.L*o.to.L*60));loot.gold=o.to.L*3}
  ev.push({t,e:`Kampf: ${win?"SIEG":"NIEDERLAGE"} nach ${rr} ${rr===1?"Runde":"Runden"} · Verluste ${fmtN(usum(res.A.lost))} (verwundet ${fmtN(usum(res.A.wounded))}, gefallen ${fmtN(usum(res.A.dead))}) · XP ${fmtN(res.xp)}${win?` · Lager verschwindet, neues in ${WD.respawn.rebelMin} Min. in der Zone`:''}`})}
 else if(o.to.k==='field'){const cap=carryCap(tr,o),amt=Math.min(cap,o.to.amt),rate=WD.gather.rate*(1+.08*(o.gather??TL('gather'))),gs=amt/rate;loot={[o.to.r]:Math.floor(amt)};
  ev.push({t,e:`Sammeln beginnt: Traglast ${fmtN(cap)}, Vorrat ${fmtN(o.to.amt)} → ${fmtN(amt)} ${RN[o.to.r]} mit ${rate.toFixed(2).replace('.',',')}/s`});t+=gs;ev.push({t,e:`Sammeln fertig nach ${fmtT(gs)}`})}
 const back=marchTime(o.to,o.from,{...o,troops:tr});if(usum(tr)>0){t+=back.sec;ev.push({t,e:`Rückkehr in die Stadt (${fmtN(usum(tr))} Truppen${loot?' · Beute '+Object.entries(loot).map(([k,v])=>fmtN(v)+' '+(k==='gold'?'Gold':RN[k])).join(', '):''})${back.unit!==go.unit?` · Rückweg mit Tempo ×${back.mul.toFixed(2).replace('.',',')}, weil die langsamste Gattung gefallen ist`:''}`})}
 else ev.push({t,e:'Keine Überlebenden – kein Rückmarsch'});
 return{go,back,ev,res,loot,total:t-t0}}
const zepOf=()=>S.air?{lv:S.air.lv,mods:S.air.mods}:null;
const zepResPct=()=>.05*TL('bombT');
function zepNow(off){if(!S.air)return null;return zepStats(zepOf(),(marchOffBonus(off||[]).zepDmg||0)+zepResPct())}
SOG.vip={
 maxLv:12,
 // VIP-Punkte (gesamt), ab denen eine Stufe erreicht ist (Index = Stufe). VIP 1 hat jeder.
 need:[0,0,200,1000,3000,7500,15000,30000,60000,120000,250000,500000,1000000],
 permanent:true,                  // Stufe und Boni gelten dauerhaft – keine Aktivierungszeit, keine Punkte verfallen
 daily:{base:100,perDay:20,max:300},  // Login: min(300, 100 + 20·(Serie−1)) Punkte; ein verpasster Tag setzt die Serie auf 1
 items:{vp100:100,vp500:500,vp1000:1000,vp5000:5000},   // VIP-Punkte als Gegenstand (Events, Shop)
 // Boni je Stufe (Index 1…12). Anteile, z. B. .10 = 10 %
 bon:{
  buildTime:   [0,0,.03,.05,.08,.10,.12,.14,.16,.18,.20,.22,.25],   // Bautempo
  researchTime:[0,0,0,.03,.05,.07,.09,.11,.13,.15,.17,.19,.20],     // Forschungstempo
  trainTime:   [0,0,0,0,.05,.05,.08,.10,.12,.15,.15,.18,.20],       // Ausbildung + Tier-Beförderung
  healTime:    [0,0,0,.05,.05,.08,.10,.12,.15,.15,.18,.20,.25],     // Heilung im Lazarett
  resProd:     [0,0,.05,.05,.08,.10,.12,.15,.18,.20,.22,.25,.30],   // Rohstoff-Produktion
  marchSpeed:  [0,0,0,0,0,.05,.05,.08,.10,.10,.12,.15,.15],         // Marschtempo
  marchFlat:   [0,0,0,0,0,0,50,100,150,200,250,300,400],            // flache Marschgröße (geht in die Grundgröße aus Schritt 1)
  hospCap:     [0,0,0,.05,.05,.10,.10,.15,.15,.20,.20,.25,.30],     // Lazarett-Kapazität
  xp:          [0,0,0,0,0,0,0,.05,.05,.10,.10,.15,.20],             // Kampf-XP für Kommandant und Offiziere
  all_atk:     [0,0,0,0,0,0,0,0,.02,.03,.04,.05,.06],               // Angriff aller Truppen
  all_def:     [0,0,0,0,0,0,0,0,0,.02,.03,.04,.05],                 // Verteidigung aller Truppen
  freeSec:     [0,10,30,60,90,120,180,240,300,420,600,900,1200]}    // Bau gratis beenden, wenn Restzeit ≤ so viele Sekunden
};
SOG.limits={buildTime:.50,researchTime:.50,trainTime:.50,healTime:.50,resProd:.60,marchSpeed:.50};
SOG.speedups={
 dur:{'1m':60,'5m':300,'15m':900,'60m':3600,'3h':10800,'8h':28800},
 types:{univ:'Universal',build:'Bau',research:'Forschung',train:'Ausbildung',heal:'Lazarett'},
 fit:{g:['build','univ'],z:['build','univ'],b:['build','univ'],r:['research','univ'],t:['train','univ'],p:['train','univ'],h:['heal','univ']},  // zweckgebunden zuerst, dann universal
 start:{univ_5m:5,univ_60m:1,build_15m:3,research_15m:2,train_15m:2,heal_5m:3}
};
const VIP=SOG.vip,SPD=SOG.speedups;
function vipLv(p){p=p??((S&&S.vip)?S.vip.pts:0);let L=1;for(let i=2;i<=VIP.maxLv;i++)if(p>=VIP.need[i])L=i;return L}
const vipB=(k,L)=>{const a=VIP.bon[k];return a?(a[L??vipLv()]||0):0};
function speedShare(k,off){const o=off??((S&&S.off)?(baseOffBonus()[k]||0):0),v=vipB(k),g=k==='resProd'?gearB('resProd'):0,lim=SOG.limits[k]??1;return{off:o,vip:v,gear:g,sum:o+v+g,total:Math.min(lim,o+v+g),capped:o+v+g>lim}}
const vipXP=x=>Math.round(x*(1+vipB('xp')));
const vipCombat=()=>{const a=vipB('all_atk'),d=vipB('all_def');return a||d?[{n:`VIP ${vipLv()}`,v:{all_atk:a,all_def:d}}]:[]};
function rebelDrop(L){const d={},r=Math.random;if(r()<.6)d.univ_1m=1+Math.floor(L/2);if(r()<.3)d[['build','research','train','heal'][Math.floor(r()*4)]+'_5m']=1;if(r()<.15+.03*L)d.vp100=1;return d}
function airRep(bk,res){const z=zepNow([]),r=(res&&res.rounds)||[];return{zep:1,lv:S.air.lv,mods:{...S.air.mods},kills:0,bon:airBon(),dmg:Math.round(r.reduce((s,x)=>s+(x.zDmg||0),0)),r0:Math.round((r[0]&&r[0].r===0&&r[0].zDmg)||0),perRound:Math.round(res&&res.A?0:0),share:(()=>{const t=r.reduce((s,x)=>s+x.aDmg,0);return t?r.reduce((s,x)=>s+(x.zDmg||0),0)/t:0})()}}
const airBon=()=>{if(!S.air||!S.air.zep)return{atk:0,def:0,hp:0,spd:0,bomb:0};const z=zepStats(zepOf(),0);return{atk:0,def:z.sup.all_def+.02*TL('aeroD'),hp:z.sup.all_hp,spd:z.marchSpeed+.03*TL('aeroS'),bomb:0}};
function armyPow(o,tm){return Math.round(UK.reduce((s,u)=>s+(o[u]||0)*PWU[u]*(tm?tm(u):1),0))}
const hospFree=()=>Math.max(0,hospCap()-UK.reduce((s,u)=>s+S.wounded[u],0));
function myResearch(){const v={};UK.forEach(u=>{v[u+'_atk']=atkBonus()+.04*TL(u+'A');v[u+'_def']=defBonus()+.04*TL(u+'D');v[u+'_hp']=hpBonus()+.04*TL(u+'H')});return v}
function playerAtkSide(off,troops,air,tgt){const z=air&&S.air&&S.air.zep,ad=z&&TL('aeroD')?[{n:'Flugabwehr-Schutz',v:{all_def:.02*TL('aeroD')}}]:[];
 return cSide({name:MYN(),troops,tier:{...S.tier},off:off||[],research:myResearch(),extra:[...vipCombat(),...ad,...bldCombat(tgt||'camp'),...gearCombat()],zeppelin:z?zepOf():null,zepExtra:z?zepResPct():0,hospFree:hospFree(),ctx:'attack'})}
function repPack(res){const R=o=>{const x={};UK.forEach(u=>{const v=Math.round(o[u]||0);if(v)x[u]=v});return x};
 return{rounds:res.rounds.map(r=>({r:r.r,ad:Math.round(r.aDmg),dd:Math.round(r.dDmg),ak:R(r.aKill),dk:R(r.dKill),la:R(r.left[0]),ld:R(r.left[1])})),end:res.end,
  parts:res.aParts.map(p=>({n:p.n,v:p.v})),dparts:res.dParts.map(p=>({n:p.n,v:p.v})),flags:res.flags,pow:[res.A.pow0,res.A.powLeft,res.D.pow0,res.D.powLeft]}}
function hospInfo(side,ctx,free){const sh=CB.wounded[ctx]||0,want=UK.reduce((s,u)=>s+Math.floor((side.lost[u]||0)*sh),0),got=usum(side.wounded);return{free,cap:hospCap(),got,over:Math.max(0,want-got)}}
const MYN=()=>(S&&S.myName)||'Major Brandt';
return {SOG,playerAtkSide,hospFree,MYN,simBattle,cSide,cText,repPack,hospInfo,marchTime,marchSpeedInfo,simMarch,carryCap,genSector,genKingdom,spawnCityPos,zoneAt,wDist,npcRebel,marchCap,zepStats,zepNow,vipB,vipLv,myResearch,MULT,wallFactor,usum,offStats,normOff,duoTogether,pairLv,marchOffBonus,hospCap,vipXP,vipCombat,rebelDrop,armyPow,UK,RES,RN,U,WD,ZEP,CB,OFF,PWU,TMAXT,NAMES,fmtN,fmtT,zepResPct,airRep,atkBonus,defBonus,hpBonus,tf,siegeWall,get S(){return S}};
}
