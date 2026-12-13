// Baut supabase/functions/sog-world/model.js aus game/prototype.html:
// nimmt genau die Top-Level-Definitionen, die Kampf, Weltkarte, Offiziere, VIP und Zeppelin brauchen (Abhängigkeiten automatisch),
// damit Server und App mit identischen Formeln rechnen.
const fs=require('fs'),acorn=require('acorn');
const html=fs.readFileSync(__dirname+'/game/prototype.html','utf8');
const a=html.indexOf('<script>')+8,b=html.indexOf('</script>',a),src=html.slice(a,b);
const ast=acorn.parse(src,{ecmaVersion:2022,sourceType:'script'});
const ROOTS=['SOG','playerAtkSide','hospFree','MYN','simBattle','cSide','cText','repPack','hospInfo','marchTime','marchSpeedInfo','simMarch','carryCap','genSector','genKingdom','spawnCityPos','zoneAt','wDist','npcRebel','marchCap',
 'zepStats','zepNow','vipB','vipLv','myResearch','MULT','wallFactor','usum','offStats','normOff','duoTogether','pairLv','marchOffBonus','hospCap','vipXP','vipCombat','rebelDrop','armyPow','UK','RES','RN','U','WD','ZEP','CB','OFF','PWU','TMAXT','NAMES','fmtN','fmtT','zepResPct','airRep','atkBonus','defBonus','hpBonus','tf','siegeWall'];
const FORBID=new Set(['document','window','localStorage','ctx','cv','navigator','requestAnimationFrame','$','$$','sogPost','SFX','toast','refresh','renderSheet','gogRender','showReward']);
const GLOBALS=new Set(['Math','Object','JSON','Array','String','Number','Date','Set','Map','Infinity','NaN','undefined','console','parseInt','parseFloat','isNaN','isFinite','Boolean','Symbol','Error','S','RegExp','Promise','setTimeout']);
// generischer AST-Lauf
function walk(n,cb,parent,key){if(!n||typeof n.type!=='string')return;cb(n,parent,key);for(const k in n){const v=n[k];if(k==='type'||k==='start'||k==='end')continue;if(Array.isArray(v))v.forEach(c=>c&&typeof c.type==='string'&&walk(c,cb,n,k));else if(v&&typeof v.type==='string')walk(v,cb,n,k)}}
function patNames(p,out){if(!p)return;if(p.type==='Identifier')out.add(p.name);else if(p.type==='ObjectPattern')p.properties.forEach(q=>patNames(q.type==='RestElement'?q.argument:q.value,out));else if(p.type==='ArrayPattern')p.elements.forEach(e=>patNames(e,out));else if(p.type==='AssignmentPattern')patNames(p.left,out);else if(p.type==='RestElement')patNames(p.argument,out)}
function info(st){const decl=new Set(),local=new Set(),refs=new Set();
 if(st.type==='FunctionDeclaration')decl.add(st.id.name);if(st.type==='VariableDeclaration')st.declarations.forEach(d=>patNames(d.id,decl));
 walk(st,(n,p,k)=>{if((n.type==='FunctionDeclaration'||n.type==='FunctionExpression'||n.type==='ArrowFunctionExpression')){n.params.forEach(q=>patNames(q,local));if(n.id&&n!==st)local.add(n.id.name)}
  if(n.type==='VariableDeclarator'&&st.type!=='VariableDeclaration')patNames(n.id,local);if(n.type==='VariableDeclarator'&&st.type==='VariableDeclaration'&&!st.declarations.includes(n))patNames(n.id,local);if(n.type==='CatchClause'&&n.param)patNames(n.param,local);
  if(n.type==='Identifier'){if(p&&p.type==='MemberExpression'&&k==='property'&&!p.computed)return;if(p&&p.type==='Property'&&k==='key'&&!p.computed)return;if(p&&(p.type==='MethodDefinition'||p.type==='PropertyDefinition')&&k==='key')return;if(p&&p.type==='LabeledStatement')return;refs.add(n.name)}});
 for(const d of decl)local.delete(d);const free=new Set([...refs].filter(r=>!local.has(r)&&!decl.has(r)));return{decl,free}}
const TOP=(ast.body.length===1&&ast.body[0].type==='BlockStatement')?ast.body[0].body:ast.body;
const stmts=TOP.map(st=>({st,...info(st),code:src.slice(st.start,st.end)}));
const byName=new Map();stmts.forEach((s,i)=>s.decl.forEach(n=>{if(!byName.has(n))byName.set(n,i)}));
const need=new Set(),inc=new Set(),q=[...ROOTS];
const addName=n=>{if(need.has(n)||GLOBALS.has(n))return;need.add(n);const i=byName.get(n);if(i==null){if(!FORBID.has(n))console.warn('nicht gefunden:',n);return}if(!inc.has(i)){inc.add(i);stmts[i].free.forEach(f=>q.push(f))}};
let changed=true;while(changed){changed=false;while(q.length)addName(q.shift());
 stmts.forEach((s,i)=>{if(inc.has(i)||s.st.type!=='ExpressionStatement')return;const fr=[...s.free];if(fr.some(f=>FORBID.has(f)))return;if(!fr.some(f=>need.has(f)))return;
  if(fr.every(f=>GLOBALS.has(f)||byName.has(f))){inc.add(i);fr.forEach(f=>q.push(f));changed=true}})}
const bad=[...inc].filter(i=>[...stmts[i].free].some(f=>FORBID.has(f))&&stmts[i].st.type!=='FunctionDeclaration');
const body=[...inc].sort((x,y)=>x-y).map(i=>stmts[i].code).join('\n');
const out=`// AUTOMATISCH ERZEUGT von scripts-build-server.js aus game/prototype.html – nicht von Hand ändern.
// ${inc.size} Top-Level-Definitionen. Gleiche Formeln wie in der App.
/* eslint-disable */
export function makeModel(S){
${body}
return {${ROOTS.filter(r=>need.has(r)).join(',')},get S(){return S}};
}
`;
fs.mkdirSync(__dirname+'/supabase/functions/sog-world',{recursive:true});
fs.writeFileSync(__dirname+'/supabase/functions/sog-world/model.js',out);
console.log('model.js:',inc.size,'Definitionen,',Math.round(out.length/1024),'KB',bad.length?'· Warnung: '+bad.map(i=>[...stmts[i].decl].join(',')).join(' | '):'');
