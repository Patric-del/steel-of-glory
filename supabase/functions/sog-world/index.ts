// @ts-nocheck
// Steel of Glory – Server-Weltkarte (Schritt 4b). Der Server entscheidet verbindlich über Abmarsch, Ankunft,
// Kampf, Sammeln, Beute und Rückkehr. Formeln kommen aus model.js (automatisch aus dem Spiel erzeugt).
import { createClient } from 'npm:@supabase/supabase-js@2';
import { makeModel } from './model.js';

const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const KID = 1;
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Content-Type': 'application/json' };
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: CORS });
const iso = (ms) => new Date(ms).toISOString();
const ms = (t) => (t ? new Date(t).getTime() : 0);

let KD = null, KMAP = null, BASE = null;
async function kingdom() {
  if (KD) return KD;
  const { data, error } = await db.from('kingdoms').select('*').eq('id', KID).single();
  if (error) throw error;
  KD = data; BASE = makeModel({ tech: {}, heroes: {}, off: { owned: {}, posts: {} }, vip: { pts: 0 }, lv: {}, wounded: {} });
  KMAP = new Map(BASE.genKingdom(KD.seed).map((e) => [e.id, e]));
  return KD;
}
const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const rnd = (seed) => { let a = seed | 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

async function loadState(uid) {
  const { data } = await db.from('cities').select('proto').eq('player_id', uid).single();
  const { data: p } = await db.from('players').select('is_dev,name').eq('id', uid).single();
  const S = data?.proto; if (!S) throw new Error('Kein Spielstand gespeichert');
  S.off = S.off || { owned: {}, posts: {} }; S.vip = S.vip || { pts: 0 }; S.tech = S.tech || {}; S.wounded = S.wounded || {}; S.heroes = S.heroes || {};
  if (!p?.is_dev) S.fast = false;            // Sofort-Modus nur für Team-Konten
  S.myName = p?.name || S.myName;
  return S;
}
async function wsGet(id) { const { data } = await db.from('world_state').select('*').eq('kingdom_id', KID).eq('id', id).maybeSingle(); return data; }
const wsLive = (w) => w && (!w.respawn_at || ms(w.respawn_at) > Date.now());
async function wsSet(e, state, data, respawnMs) {
  await db.from('world_state').upsert({ kingdom_id: KID, id: e.id, x: e.x, y: e.y, state, data, respawn_at: respawnMs ? iso(respawnMs) : null, updated_at: iso(Date.now()) });
}
/* NPC-Stadt: Armee und Vorräte deterministisch aus der ID, Erholung 3 %/Min. (Armee) bzw. 2 %/Min. (Rohstoffe) */
function npcCity(M, e, w) {
  const r = rnd(hash(e.id)), L = e.L, tot = 25 * L * L, wts = M.UK.map(() => r() + .4), ws = wts.reduce((a, b) => a + b, 0), max = {};
  M.UK.forEach((u, i) => max[u] = Math.round(tot * wts[i] / ws));
  const rmax = 1500 * L, d = w && wsLive(w) ? w.data : null, mins = d ? (Date.now() - ms(w.updated_at)) / 60000 : 0, army = {}, res = {};
  M.UK.forEach((u) => army[u] = d ? Math.min(max[u], Math.round(d.army[u] + max[u] * .03 * mins)) : max[u]);
  M.RES.forEach((k) => res[k] = d ? Math.min(rmax, Math.round(d.res[k] + rmax * .02 * mins)) : rmax);
  const names = M.NAMES || ['Stadt'];
  return { name: names[hash(e.id) % names.length], army, res, tier: Math.min(5, 1 + Math.floor(L / 2)), wall: L, rmax, burn: d?.burn || 0, power: Math.round(M.armyPow(army, () => Math.pow(1.35, Math.min(5, 1 + Math.floor(L / 2)) - 1)) + L * 1500) };
}
function zepOf(S, on) { return on && S.air && S.air.zep ? { lv: S.air.lv, mods: S.air.mods } : null; }

/* ---------- Aktionen ---------- */
async function join(uid) {
  const k = await kingdom();
  let { data: c } = await db.from('world_cities').select('*').eq('kingdom_id', KID).eq('user_id', uid).maybeSingle();
  if (!c) {
    const { data: all } = await db.from('world_cities').select('x,y').eq('kingdom_id', KID);
    const taken = [...(all || []), ...[...KMAP.values()].filter((e) => e.k === 'city' || e.k === 'command')];
    for (let salt = 0; salt < 8 && !c; salt++) {
      const p = BASE.spawnCityPos(k.seed, taken, hash(uid) + salt);
      if (!p) continue;
      const { data: ins, error } = await db.from('world_cities').insert({ kingdom_id: KID, user_id: uid, x: p.x, y: p.y, zone: p.zone }).select().single();
      if (!error) c = ins; else taken.push(p);
    }
    if (!c) throw new Error('Kein Startplatz gefunden');
  }
  return { kingdom: { id: k.id, seed: k.seed, size: k.size, name: k.name }, city: { x: c.x, y: c.y, zone: c.zone } };
}
async function area(uid, b) {
  await kingdom();
  const x0 = Math.max(0, b.x0 | 0), y0 = Math.max(0, b.y0 | 0), x1 = Math.min(KD.size - 1, b.x1 | 0), y1 = Math.min(KD.size - 1, b.y1 | 0);
  const { data: states } = await db.from('world_state').select('id,x,y,state,data,respawn_at').eq('kingdom_id', KID).gte('x', x0).lte('x', x1).gte('y', y0).lte('y', y1);
  const { data: cities } = await db.rpc('sog_world_cities', { p_kingdom: KID });
  const { data: marches } = await db.from('marches').select('*').eq('user_id', uid).eq('claimed', false);
  const now = Date.now();
  return { states: (states || []).filter((s) => !s.respawn_at || ms(s.respawn_at) > now), cities: (cities || []).filter((c) => c.user_id !== uid), marches: marches || [] };
}
async function march(uid, b) {
  await kingdom();
  const S = await loadState(uid), M = makeModel(S), now = Date.now();
  const { data: city } = await db.from('world_cities').select('*').eq('kingdom_id', KID).eq('user_id', uid).single();
  const e = KMAP.get(b.target); if (!e) throw new Error('Ziel unbekannt');
  const kind = b.kind;
  if ((kind === 'attack' && e.k !== 'rebel') || (kind === 'gather' && e.k !== 'field') || ((kind === 'city' || kind === 'scout') && e.k !== 'city')) throw new Error('Falsche Marschart für dieses Ziel');
  const w = await wsGet(e.id);
  if (w && wsLive(w) && (w.state === 'defeated' || w.state === 'depleted')) throw new Error('Ziel ist gerade nicht verfügbar');
  if (kind === 'gather' && w && wsLive(w) && w.state === 'occupied' && w.data?.by !== uid && ms(w.data?.until) > now) throw new Error('Sammelpunkt ist besetzt');
  const { data: act } = await db.from('marches').select('*').eq('user_id', uid).eq('claimed', false);
  const active = (act || []).filter((m) => m.phase !== 'done');
  if (active.length >= 3 + (S.tech.march || 0)) throw new Error('Alle Marsch-Plätze sind belegt');
  if (active.some((m) => m.target_id === e.id)) throw new Error('Du marschierst schon zu diesem Ziel');
  const troops = {}; let tot = 0;
  M.UK.forEach((u) => { const n = Math.max(0, Math.floor(Number(b.troops?.[u]) || 0)); if (n > (S.troops?.[u] || 0)) throw new Error('Nicht genug Truppen'); troops[u] = n; tot += n; });
  if (kind !== 'scout' && tot <= 0) throw new Error('Keine Truppen ausgewählt');
  const busyOff = new Set(active.flatMap((m) => m.officers)), posted = new Set(M.normOff(Object.values(S.off.posts || {}).filter(Boolean)));
  const off = M.normOff(b.off || []).filter((id) => S.off.owned[id] && !busyOff.has(id) && !posted.has(id)).slice(0, 2);
  if (kind !== 'scout' && tot > M.marchCap(S.lv.hq || 1, off).cap) throw new Error('Marschgröße überschritten');
  const zep = !!b.zep && kind !== 'gather' && kind !== 'scout' && !!(S.air && S.air.zep) && !active.some((m) => m.zeppelin);
  const tfv = M.tf();
  const mt = M.marchTime(city, e, { troops: kind === 'scout' ? { tank: 1 } : troops, off, zeppelin: zepOf(S, zep) });
  const sec = Math.max(1, mt.sec * tfv * (kind === 'scout' ? .6 : 1));
  const row = { kingdom_id: KID, user_id: uid, kind, target_id: e.id, from_x: city.x, from_y: city.y, to_x: e.x, to_y: e.y, troops, tier: S.tier || {}, officers: off, zeppelin: zep, speed_mul: mt.mul, departs_at: iso(now), arrives_at: iso(now + sec * 1000) };
  const { data, error } = await db.from('marches').insert(row).select().single();
  if (error) throw error;
  return { march: data };
}
/* Ankunft auflösen (verbindlich) */
async function arrive(m) {
  const S = await loadState(m.user_id), M = makeModel(S), now = Date.now(), e = KMAP.get(m.target_id), tfv = M.tf();
  const { data: city } = await db.from('world_cities').select('*').eq('kingdom_id', KID).eq('user_id', m.user_id).single();
  const home = city || { x: m.from_x, y: m.from_y }, w = e ? await wsGet(e.id) : null, arr = ms(m.arrives_at);
  const back = (troops) => M.marchTime(e || { x: m.to_x, y: m.to_y }, home, { troops: m.kind === 'scout' ? { tank: 1 } : troops, off: m.officers, zeppelin: zepOf(S, m.zeppelin) }).sec * tfv * (m.kind === 'scout' ? .6 : 1);
  const where = `X ${m.to_x} · Y ${m.to_y}`, oxp = (xp) => Object.fromEntries(M.normOff(m.officers).filter((id) => S.off.owned[id]).map((id) => [id, xp]));
  let result, phase = 'back', returns = null, gatherEnd = null;
  if (!e || (w && wsLive(w) && (w.state === 'defeated' || w.state === 'depleted'))) {
    result = { kind: 'gone', survivors: m.troops, text: 'Ziel war verschwunden' };
    returns = arr + (arr - ms(m.departs_at));
  } else if (m.kind === 'attack') {
    const free = M.hospFree(), A = M.playerAtkSide(m.officers, m.troops, m.zeppelin, 'camp'), D = M.cSide({ name: `Rebellenlager Stufe ${e.L}`, troops: e.troops, tier: e.tier, ctx: 'npc' });
    const res = M.simBattle(A, D), win = res.win === 'A', L = e.L, xp = M.vipXP(res.xp);
    let loot = null, drop = null;
    if (win) {
      const r = rnd(hash(m.id + ':' + L)); loot = {}; M.RES.forEach((k) => loot[k] = Math.round(L * L * 60 * (.6 + r() * .8))); loot.gold = L * 3; drop = M.rebelDrop(L);
      await wsSet(e, 'defeated', { by: m.user_id }, now + M.WD.respawn.rebelMin * 60000);
    }
    const dLost = {}; M.UK.forEach((u) => dLost[u] = win ? (e.troops[u] || 0) : (res.D.lost[u] || 0));
    const report = { kind: 'atk', win, title: win ? `Sieg gegen Rebellenlager Stufe ${L}` : `Niederlage gegen Rebellenlager Stufe ${L}`, where, ecmd: [{ n: 'Rebellenführer', lv: L, hue: 20 }],
      att: { name: M.MYN(), troops: m.troops, dead: res.A.dead, wounded: res.A.wounded, tier: m.tier }, def: { name: `Rebellenlager Stufe ${L}`, troops: e.troops, dead: dLost, wounded: {}, tier: null },
      air: m.zeppelin && S.air ? M.airRep(null, res) : null, sa: res.A.pow0, sd: res.D.pow0, bon: { atk: M.atkBonus(), hp: M.hpBonus(), def: M.defBonus() }, dbon: { atk: 0, hp: 0 }, loot, drop, xp, oxp: oxp(xp), cb: M.repPack(res), hosp: M.hospInfo(res.A, 'attack', free), srv: 1 };
    result = { kind: 'atk', win, survivors: res.A.left, wounded: res.A.wounded, dead: res.A.dead, loot, drop, xp, oxp: oxp(xp), parts: win ? L * 2 : 0, kills: M.usum(dLost), L, report };
    returns = M.usum(res.A.left) > 0 ? arr + back(res.A.left) * 1000 : arr;
  } else if (m.kind === 'gather') {
    const remain = w && wsLive(w) && w.data?.amt != null ? w.data.amt : e.amt, cap = Math.floor(M.carryCap(m.troops, { off: m.officers })), amt = Math.max(0, Math.min(cap, remain));
    const rate = M.WD.gather.rate * (1 + .08 * (S.tech.gather || 0)), gs = Math.max(8, amt / rate) * tfv;
    gatherEnd = arr + gs * 1000; phase = 'gather';
    await wsSet(e, 'occupied', { by: m.user_id, until: iso(gatherEnd), amt: remain, take: amt }, null);
    result = { kind: 'gat', survivors: m.troops, loot: { [e.r]: amt }, r: e.r, amt };
  } else if (m.kind === 'city' || m.kind === 'scout') {
    const c = npcCity(M, e, w);
    if (m.kind === 'scout') {
      result = { kind: 'scout', survivors: {}, sc: { t: now, army: c.army, res: c.res, wall: c.wall, tier: c.tier, power: c.power }, name: c.name, L: e.L, report: { kind: 'scout', win: true, title: `Spähbericht: ${c.name}`, where, sc: { t: now, army: c.army, res: c.res, wall: c.wall, tier: c.tier, power: c.power }, name: c.name, L: e.L, srv: 1 } };
      returns = arr + back({}) * 1000;
    } else {
      const free = M.hospFree(), wv = M.SOG.wallPerLv.npc * c.wall * M.siegeWall(m.troops);
      const res = M.simBattle(M.playerAtkSide(m.officers, m.troops, m.zeppelin, 'city'), M.cSide({ name: `${c.name} (Stufe ${e.L})`, troops: c.army, tier: c.tier, wall: { lv: c.wall, v: wv }, ctx: 'defendCity' })), win = res.win === 'A', xp = M.vipXP(res.xp);
      const army = {}; M.UK.forEach((u) => army[u] = Math.max(0, c.army[u] - (res.D.lost[u] || 0)));
      let loot = null; const resLeft = { ...c.res };
      if (win) { const cap = M.carryCap(res.A.left, { off: m.officers }), avail = M.RES.reduce((s, k) => s + c.res[k] * .6, 0), k = avail ? Math.min(1, cap / avail) : 0; loot = {}; M.RES.forEach((r) => { loot[r] = Math.floor(c.res[r] * .6 * k); resLeft[r] -= loot[r]; }); }
      await wsSet(e, 'changed', { army, res: resLeft, burn: win ? now + 180000 : c.burn }, null);
      const report = { kind: 'city', win, title: win ? `${c.name} geplündert` : `Angriff auf ${c.name} gescheitert`, where, ecmd: [{ n: 'General von ' + c.name, lv: Math.min(10, Math.ceil(e.L * 1.1)), hue: hash(e.id) % 360 }],
        att: { name: M.MYN(), troops: m.troops, dead: res.A.dead, wounded: res.A.wounded, tier: m.tier }, def: { name: `${c.name} (Stufe ${e.L})`, troops: c.army, dead: res.D.dead, wounded: res.D.wounded, tierAll: c.tier, wall: c.wall },
        air: m.zeppelin && S.air ? M.airRep(null, res) : null, sa: res.A.pow0, sd: res.D.pow0, bon: { atk: M.atkBonus(), hp: M.hpBonus(), def: M.defBonus() }, dbon: { atk: wv, hp: wv, def: wv }, loot, xp, oxp: oxp(xp), cb: M.repPack(res), hosp: M.hospInfo(res.A, 'attack', free), srv: 1 };
      result = { kind: 'city', win, survivors: res.A.left, wounded: res.A.wounded, dead: res.A.dead, loot, xp, oxp: oxp(xp), parts: win ? e.L * 5 : 0, kills: M.usum(res.D.dead), L: e.L, report };
      returns = M.usum(res.A.left) > 0 ? arr + back(res.A.left) * 1000 : arr;
    }
  }
  if (phase === 'back' && returns <= arr && M.usum(result.survivors || {}) === 0 && m.kind !== 'scout') phase = 'done';
  const upd = { phase, result, gather_end: gatherEnd ? iso(gatherEnd) : null, returns_at: returns ? iso(returns) : null };
  const { data } = await db.from('marches').update(upd).eq('id', m.id).eq('phase', 'go').select().maybeSingle();
  return data;
}
async function gatherDone(m) {
  const S = await loadState(m.user_id), M = makeModel(S), e = KMAP.get(m.target_id), w = await wsGet(m.target_id), ge = ms(m.gather_end);
  const take = m.result?.amt || 0, remain = Math.max(0, (w?.data?.amt ?? e.amt) - take);
  if (remain <= 0) await wsSet(e, 'depleted', { amt: 0 }, Date.now() + M.WD.respawn.fieldMin * 60000); else await wsSet(e, 'changed', { amt: remain }, null);
  const { data: city } = await db.from('world_cities').select('*').eq('kingdom_id', KID).eq('user_id', m.user_id).single();
  const sec = M.marchTime(e, city, { troops: m.troops, off: m.officers }).sec * M.tf();
  const { data } = await db.from('marches').update({ phase: 'back', returns_at: iso(ge + sec * 1000) }).eq('id', m.id).eq('phase', 'gather').select().maybeSingle();
  return data;
}
async function tick(uid) {
  await kingdom();
  const now = iso(Date.now()), out = [];
  const q = (ph, col) => db.from('marches').select('*').eq('phase', ph).lte(col, now).order(col).limit(25);
  for (const m of (await q('go', 'arrives_at')).data || []) { try { out.push(await arrive(m)); } catch (err) { console.error('arrive', m.id, err); } }
  for (const m of (await q('gather', 'gather_end')).data || []) { try { out.push(await gatherDone(m)); } catch (err) { console.error('gather', m.id, err); } }
  await db.from('marches').update({ phase: 'done' }).eq('phase', 'back').lte('returns_at', now);
  const { data: mine } = await db.from('marches').select('*').eq('user_id', uid).eq('claimed', false);
  return { marches: mine || [] };
}
async function claim(uid, id) {
  const { data } = await db.from('marches').update({ claimed: true }).eq('id', id).eq('user_id', uid).eq('phase', 'done').eq('claimed', false).select().maybeSingle();
  return { march: data };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  try {
    const jwt = (req.headers.get('Authorization') || '').replace('Bearer ', '');
    const { data: { user } } = await db.auth.getUser(jwt);
    if (!user) return json({ error: 'Nicht angemeldet' }, 401);
    const b = await req.json().catch(() => ({}));
    const uid = user.id;
    let r;
    if (b.a === 'join') r = await join(uid);
    else if (b.a === 'area') r = await area(uid, b);
    else if (b.a === 'march') r = await march(uid, b);
    else if (b.a === 'tick') r = await tick(uid);
    else if (b.a === 'claim') r = await claim(uid, b.id);
    else return json({ error: 'Unbekannte Aktion' }, 400);
    return json({ ok: true, now: Date.now(), ...r });
  } catch (err) {
    return json({ ok: false, error: String(err?.message || err) }, 200);
  }
});
