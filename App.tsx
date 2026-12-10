import 'react-native-url-polyfill/auto';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator, Alert, FlatList, KeyboardAvoidingView, Platform, Pressable,
  RefreshControl, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TextInput, View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, Session } from '@supabase/supabase-js';

// ---------- Server ----------
const SUPABASE_URL = 'https://fpewxnxrnbyiqhhfugsz.supabase.co';
const SUPABASE_KEY = 'sb_publishable_Qa248F8lziwL9Y_e0HhVoA_qVaBx_Zh';
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
});

// ---------- Texte & Farben ----------
const C = { bg: '#14181a', panel: '#1f2629', panel2: '#283236', line: '#3f4b50', text: '#eef1ee', muted: '#a3afac', accent: '#e0a83e', gold: '#ffd36a', good: '#8bc873', bad: '#e5735f' };
const RES = ['food', 'steel', 'fuel', 'money'] as const;
const RN: Record<string, string> = { food: 'Nahrung', steel: 'Stahl', fuel: 'Treibstoff', money: 'Geld' };
const RI: Record<string, string> = { food: '🌾', steel: '⚙️', fuel: '🛢️', money: '💵' };
const TN: Record<string, string> = { hq: 'Hauptquartier', farm: 'Farm', steel: 'Stahlwerk', fuel: 'Raffinerie', bank: 'Bank', depot: 'Lagerhaus', barracks: 'Kaserne', lab: 'Forschungszentrum', hosp: 'Lazarett', wall: 'Stadtmauer', airfield: 'Flugplatz' };
const PLOT_ORDER = ['hq', 'barracks', 'wall', 'depot', 'lab', 'hosp', 'airfield', 'farm1', 'farm2', 'farm3', 'farm4', 'steel1', 'steel2', 'steel3', 'fuel1', 'fuel2', 'bank1', 'bank2'];

const fmt = (n: number) => Math.floor(n).toLocaleString('de-DE');
const fmtT = (s: number) => { s = Math.max(0, Math.ceil(s)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; const p = (v: number) => String(v).padStart(2, '0'); return h ? `${h}:${p(m)}:${p(x)}` : `${m}:${p(x)}`; };
const errText = (e: any) => (e?.message || String(e)).replace(/^.*?:\s*/, '');

type Rules = any;
type State = { registered: boolean; player?: any; city?: any; serverTime?: string };

// ---------- Hilfsrechnungen (nur Anzeige – der Server entscheidet) ----------
function capOf(r: Rules, levels: any) { return r.capBase * Math.pow(r.capGrowth, Math.max(0, (levels.depot || 1) - 1)); }
function ratesOf(r: Rules, levels: any) {
  const o: Record<string, number> = {};
  Object.entries(r.plots).forEach(([plot, typ]: any) => { const t = r.types[typ]; if (t.prod) o[t.prod] = (o[t.prod] || 0) + t.rate * (levels[plot] || 0); });
  return o;
}
function costOf(r: Rules, typ: string, lvl: number) {
  const o: Record<string, number> = {}; const t = r.types[typ];
  Object.entries(t.cost).forEach(([k, v]: any) => (o[k] = Math.round(v * Math.pow(r.costGrowth, lvl - 1))));
  return o;
}
const timeOf = (r: Rules, typ: string, lvl: number) => Math.max(1, Math.round(r.types[typ].t * Math.pow(r.timeGrowth, lvl - 1) * r.timeScale));

// ---------- App ----------
export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [booting, setBooting] = useState(true);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setBooting(false); });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);
  return (
    <SafeAreaView style={st.root}>
      <StatusBar barStyle="light-content" />
      {booting ? <Center><ActivityIndicator color={C.accent} /></Center> : session ? <Game /> : <Login />}
    </SafeAreaView>
  );
}

function Center({ children }: { children: React.ReactNode }) { return <View style={st.center}>{children}</View>; }

function Btn({ title, onPress, kind = 'gold', disabled, small }: { title: string; onPress: () => void; kind?: 'gold' | 'sec' | 'green'; disabled?: boolean; small?: boolean }) {
  const bg = disabled ? '#364043' : kind === 'sec' ? '#33403f' : kind === 'green' ? '#4fa83c' : C.accent;
  return (
    <Pressable onPress={disabled ? undefined : onPress} style={({ pressed }) => [st.btn, small && st.btnSm, { backgroundColor: bg, opacity: pressed ? 0.8 : 1 }]}>
      <Text style={[st.btnT, small && { fontSize: 13 }, { color: disabled ? '#7d8a87' : kind === 'gold' ? '#2a1d05' : '#fff' }]}>{title}</Text>
    </Pressable>
  );
}

// ---------- Anmeldung ----------
function Login() {
  const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [busy, setBusy] = useState(false); const [info, setInfo] = useState('');
  const go = async (signup: boolean) => {
    if (!email.includes('@') || pw.length < 6) return setInfo('Bitte E-Mail und ein Passwort mit mindestens 6 Zeichen eingeben.');
    setBusy(true); setInfo('');
    const { data, error } = signup ? await supabase.auth.signUp({ email: email.trim(), password: pw }) : await supabase.auth.signInWithPassword({ email: email.trim(), password: pw });
    setBusy(false);
    if (error) return setInfo(errText(error));
    if (signup && !data.session) setInfo('Fast geschafft: Wir haben dir eine E-Mail geschickt. Tippe auf den Link darin und melde dich danach hier an.');
  };
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={st.loginWrap} keyboardShouldPersistTaps="handled">
        <Text style={st.logoSmall}>STEEL OF GLORY</Text>
        <Text style={st.h1}>Willkommen, Kommandant</Text>
        <Text style={st.muted}>Melde dich an oder erstelle ein neues Konto.</Text>
        <TextInput style={st.input} placeholder="E-Mail" placeholderTextColor={C.muted} autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
        <TextInput style={st.input} placeholder="Passwort" placeholderTextColor={C.muted} secureTextEntry value={pw} onChangeText={setPw} />
        {!!info && <Text style={st.info}>{info}</Text>}
        {busy ? <ActivityIndicator color={C.accent} style={{ marginTop: 16 }} /> : (
          <>
            <Btn title="Anmelden" onPress={() => go(false)} />
            <Btn title="Neues Konto erstellen" kind="sec" onPress={() => go(true)} />
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ---------- Spiel ----------
function Game() {
  const [rules, setRules] = useState<Rules | null>(null);
  const [state, setState] = useState<State | null>(null);
  const [tab, setTab] = useState<'city' | 'rank' | 'me'>('city');
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(Date.now());
  const offset = useRef(0); // Server-Uhr minus Handy-Uhr

  const apply = (s: State) => { if (s.serverTime) offset.current = new Date(s.serverTime).getTime() - Date.now(); setState(s); };
  const load = useCallback(async () => {
    const [{ data: cfg }, { data: s, error }] = await Promise.all([
      supabase.from('game_config').select('value').eq('key', 'rules').single(),
      supabase.rpc('sog_state'),
    ]);
    if (cfg) setRules(cfg.value);
    if (error) Alert.alert('Fehler', errText(error)); else apply(s as State);
  }, []);
  const call = async (fn: string, args?: any) => {
    setBusy(true);
    const { data, error } = await supabase.rpc(fn, args);
    setBusy(false);
    if (error) { Alert.alert('Nicht möglich', errText(error)); return; }
    apply(data as State);
  };

  useEffect(() => { load(); const a = setInterval(() => setNow(Date.now()), 1000); const b = setInterval(load, 30000); return () => { clearInterval(a); clearInterval(b); }; }, [load]);

  // Fertige Bauten automatisch vom Server abholen
  const city = state?.city;
  useEffect(() => {
    if (!city) return;
    const srv = now + offset.current;
    if ((city.build_queue || []).some((q: any) => new Date(q.end).getTime() <= srv)) load();
  }, [now, city, load]);

  if (!state || !rules) return <Center><ActivityIndicator color={C.accent} /><Text style={[st.muted, { marginTop: 10 }]}>Verbinde mit dem Server …</Text></Center>;
  if (!state.registered) return <Register onDone={apply} />;

  const p = state.player, c = state.city;
  const srvNow = now + offset.current;
  const secs = Math.max(0, (srvNow - new Date(c.res_at).getTime()) / 1000);
  const cap = capOf(rules, c.levels), rates = ratesOf(rules, c.levels);
  const res: Record<string, number> = {};
  RES.forEach((k) => { const v = c.res[k] || 0; res[k] = v >= cap ? v : Math.min(cap, v + (rates[k] || 0) * secs); });

  return (
    <View style={{ flex: 1 }}>
      {/* HUD */}
      <View style={st.hud}>
        <View style={st.hudTop}>
          <View style={st.avatar}><Text style={{ fontSize: 26 }}>🎖️</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={st.name}>{p.name}{p.badge ? <Text style={st.badge}>  [{p.badge}]</Text> : null}</Text>
            <Text style={st.power}>⚔ {fmt(p.power)}</Text>
          </View>
          <View style={st.goldPill}><Text style={st.goldT}>🪙 {fmt(c.gold)}</Text></View>
        </View>
        <View style={st.resRow}>
          {RES.map((k) => (
            <View key={k} style={st.res}>
              <Text style={{ fontSize: 14 }}>{RI[k]}</Text>
              <View>
                <Text style={[st.resV, res[k] >= cap && { color: C.bad }]}>{fmt(res[k])}</Text>
                <Text style={st.resR}>{res[k] >= cap ? 'Lager voll' : `+${fmt((rates[k] || 0) * 60)}/Min`}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      {tab === 'city' && <City rules={rules} c={c} res={res} srvNow={srvNow} busy={busy} onBuild={(plot: string) => call('sog_build', { p_plot: plot })} onSpeed={(plot) => call('sog_speedup', { p_plot: plot })} onRefresh={load} />}
      {tab === 'rank' && <Ranking me={p.name} />}
      {tab === 'me' && <Me p={p} c={c} busy={busy} onDev={() => call('sog_dev_grant', { p_gold: 10000, p_fill_res: true, p_finish_builds: true })} />}

      <View style={st.bar}>
        {([['city', '🏰', 'Stadt'], ['rank', '🏆', 'Rangliste'], ['me', '🎖️', 'Profil']] as const).map(([k, i, t]) => (
          <Pressable key={k} style={st.barBtn} onPress={() => setTab(k)}>
            <Text style={{ fontSize: 20 }}>{i}</Text>
            <Text style={[st.barT, tab === k && { color: C.accent }]}>{t}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function Register({ onDone }: { onDone: (s: State) => void }) {
  const [name, setName] = useState(''); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const go = async () => {
    setBusy(true); setErr('');
    const { data, error } = await supabase.rpc('sog_register', { p_name: name });
    setBusy(false);
    if (error) setErr(errText(error)); else onDone(data as State);
  };
  return (
    <View style={st.loginWrap}>
      <Text style={st.logoSmall}>STEEL OF GLORY</Text>
      <Text style={st.h1}>Wie heißt du, Kommandant?</Text>
      <Text style={st.muted}>Dein Name ist auf der Weltkarte und in der Rangliste sichtbar (3–20 Zeichen).</Text>
      <TextInput style={st.input} placeholder="Kommandantenname" placeholderTextColor={C.muted} value={name} onChangeText={setName} maxLength={20} />
      {!!err && <Text style={st.info}>{err}</Text>}
      {busy ? <ActivityIndicator color={C.accent} style={{ marginTop: 16 }} /> : <Btn title="Stadt gründen" onPress={go} disabled={name.trim().length < 3} />}
      <Btn title="Abmelden" kind="sec" onPress={() => supabase.auth.signOut()} />
    </View>
  );
}

function City({ rules, c, res, srvNow, busy, onBuild, onSpeed, onRefresh }: any) {
  const [open, setOpen] = useState<string | null>(null);
  const queue: any[] = c.build_queue || [];
  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 12, paddingBottom: 30 }} refreshControl={<RefreshControl refreshing={false} onRefresh={onRefresh} tintColor={C.accent} />}>
      <Text style={st.h3}>BAUTRUPPS ({queue.length}/{c.builders})</Text>
      {queue.length === 0 && <Text style={st.muted}>Alle Bautrupps sind frei – tippe auf ein Gebäude.</Text>}
      {queue.map((q) => {
        const rem = (new Date(q.end).getTime() - srvNow) / 1000, tot = (new Date(q.end).getTime() - new Date(q.start).getTime()) / 1000;
        const g = rem <= 10 ? 0 : Math.ceil(rem / 15);
        return (
          <View key={q.plot} style={st.card}>
            <View style={st.row}><Text style={st.cardT}>{TN[rules.plots[q.plot]]} → Stufe {q.level}</Text><Text style={st.cd}>{fmtT(rem)}</Text></View>
            <View style={st.pb}><View style={[st.pbf, { width: `${Math.min(100, Math.max(0, (1 - rem / tot) * 100))}%` }]} /></View>
            <Btn small title={g ? `Beschleunigen · ${g} Gold` : 'Gratis beenden'} onPress={() => onSpeed(q.plot)} disabled={busy || c.gold < g} />
          </View>
        );
      })}
      <Text style={st.h3}>GEBÄUDE</Text>
      {PLOT_ORDER.filter((pl) => rules.plots[pl]).map((pl) => {
        const typ = rules.plots[pl], L = c.levels[pl] || 0, nl = L + 1, inQ = queue.some((q) => q.plot === pl);
        const max = nl > rules.maxLevel, hqBlock = pl !== 'hq' && nl > (c.levels.hq || 1);
        const req = rules.types[typ].req || {}, reqMiss = Object.entries(req).find(([k, v]: any) => (c.levels[k] || 0) < v);
        const cost = max ? {} : costOf(rules, typ, nl), afford = Object.entries(cost).every(([k, v]: any) => res[k] >= v);
        const full = queue.length >= c.builders, isOpen = open === pl;
        return (
          <Pressable key={pl} onPress={() => setOpen(isOpen ? null : pl)} style={[st.card, isOpen && { borderColor: C.accent }]}>
            <View style={st.row}>
              <Text style={st.cardT}>{TN[typ]}</Text>
              <Text style={[st.lvl, !L && { color: C.muted }]}>{L ? `Stufe ${L}` : 'Bauplatz'}</Text>
            </View>
            {isOpen && (
              <View style={{ marginTop: 8 }}>
                {max ? <Text style={{ color: C.good }}>Höchste Stufe erreicht.</Text> : (
                  <>
                    <Text style={st.muted}>{L ? `Ausbau auf Stufe ${nl}` : 'Bauen'} · Bauzeit {fmtT(timeOf(rules, typ, nl))}</Text>
                    <View style={st.costRow}>
                      {Object.entries(cost).map(([k, v]: any) => <Text key={k} style={[st.cost, res[k] < v && { color: C.bad }]}>{RI[k]} {fmt(v)}</Text>)}
                    </View>
                    {inQ ? <Text style={st.muted}>Wird gerade gebaut.</Text>
                      : reqMiss ? <Text style={st.warn}>Braucht {TN[reqMiss[0]] || reqMiss[0]} Stufe {String(reqMiss[1])}.</Text>
                      : hqBlock ? <Text style={st.warn}>Zuerst das Hauptquartier auf Stufe {nl} ausbauen.</Text>
                      : full ? <Text style={st.warn}>Alle Bautrupps sind beschäftigt.</Text>
                      : <Btn title={L ? 'Ausbauen' : 'Bauen'} onPress={() => onBuild(pl)} disabled={busy || !afford} />}
                  </>
                )}
              </View>
            )}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

function Ranking({ me }: { me: string }) {
  const [rows, setRows] = useState<any[] | null>(null);
  const load = useCallback(async () => { const { data } = await supabase.rpc('sog_leaderboard', { p_limit: 100 }); setRows(data || []); }, []);
  useEffect(() => { load(); }, [load]);
  if (!rows) return <Center><ActivityIndicator color={C.accent} /></Center>;
  return (
    <FlatList style={{ flex: 1 }} contentContainerStyle={{ padding: 12 }} data={rows} keyExtractor={(r) => r.name}
      refreshControl={<RefreshControl refreshing={false} onRefresh={load} tintColor={C.accent} />}
      ListHeaderComponent={<Text style={st.h3}>RANGLISTE NACH MACHT</Text>}
      ListEmptyComponent={<Text style={st.muted}>Noch keine Spieler in der Rangliste.</Text>}
      renderItem={({ item }) => (
        <View style={[st.rank, item.name === me && { borderColor: C.accent, backgroundColor: '#3a3220' }]}>
          <Text style={[st.rankN, item.rank <= 3 && { color: C.gold }]}>{item.rank}</Text>
          <Text style={{ flex: 1, color: C.text, fontWeight: '600' }}>{item.name}{item.badge ? `  [${item.badge}]` : ''}</Text>
          <Text style={{ color: C.text, fontWeight: '700' }}>{fmt(item.power)}</Text>
        </View>
      )} />
  );
}

function Me({ p, c, busy, onDev }: any) {
  const lv = useMemo(() => Object.values(c.levels).reduce((s: number, v: any) => s + v, 0), [c.levels]);
  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 12 }}>
      <Text style={st.h3}>PROFIL</Text>
      <View style={st.card}>
        <Row k="Name" v={p.name + (p.badge ? ` [${p.badge}]` : '')} />
        <Row k="Macht" v={fmt(p.power)} />
        <Row k="Position" v={`X ${p.x} · Y ${p.y}`} />
        <Row k="Gebäudestufen gesamt" v={String(lv)} />
        <Row k="Truppen" v={`${fmt(c.troops.inf)} Infanterie`} />
      </View>
      {p.is_dev && (
        <>
          <Text style={st.h3}>ENTWICKLER</Text>
          <View style={st.card}>
            <Text style={st.muted}>+10.000 Gold, alle Lager voll, alle Bauten sofort fertig.</Text>
            <Btn title="Entwickler-Paket holen" kind="green" onPress={onDev} disabled={busy} />
          </View>
        </>
      )}
      <Text style={st.h3}>DEMNÄCHST</Text>
      <View style={st.card}><Text style={st.muted}>Truppen, Forschung, Weltkarte, Kämpfe gegen echte Spieler und Allianzen ziehen als Nächstes auf den Server.</Text></View>
      <Btn title="Abmelden" kind="sec" onPress={() => supabase.auth.signOut()} />
    </ScrollView>
  );
}
function Row({ k, v }: { k: string; v: string }) { return <View style={[st.row, { paddingVertical: 4 }]}><Text style={st.muted}>{k}</Text><Text style={{ color: C.text, fontWeight: '700' }}>{v}</Text></View>; }

// ---------- Styles ----------
const st = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loginWrap: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  logoSmall: { color: C.accent, fontWeight: '800', letterSpacing: 3, fontSize: 13 },
  h1: { color: C.text, fontSize: 26, fontWeight: '800', marginTop: 6, marginBottom: 6 },
  h3: { color: C.muted, fontSize: 13, fontWeight: '800', letterSpacing: 1, marginTop: 16, marginBottom: 8 },
  muted: { color: C.muted, fontSize: 14 },
  info: { color: C.gold, marginTop: 12, fontSize: 14 },
  warn: { color: C.bad, marginTop: 8, fontSize: 14 },
  input: { backgroundColor: C.panel2, borderColor: C.line, borderWidth: 1, borderRadius: 10, color: C.text, fontSize: 16, padding: 14, marginTop: 12 },
  btn: { borderRadius: 10, paddingVertical: 13, alignItems: 'center', marginTop: 12 },
  btnSm: { paddingVertical: 8, marginTop: 8 },
  btnT: { fontWeight: '800', fontSize: 15 },
  hud: { backgroundColor: '#1a2023', borderBottomColor: C.line, borderBottomWidth: 1, padding: 10 },
  hudTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: { width: 50, height: 50, borderRadius: 25, borderWidth: 2, borderColor: C.accent, alignItems: 'center', justifyContent: 'center', backgroundColor: '#2c3a22' },
  name: { color: C.text, fontWeight: '800', fontSize: 16 },
  badge: { color: C.accent, fontWeight: '800', fontSize: 13 },
  power: { color: '#ffe7b0', fontWeight: '700', marginTop: 2 },
  goldPill: { backgroundColor: '#3a2f17', borderColor: '#7a5f22', borderWidth: 1, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 6 },
  goldT: { color: C.gold, fontWeight: '800' },
  resRow: { flexDirection: 'row', gap: 4, marginTop: 8 },
  res: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#101517', borderColor: C.line, borderWidth: 1, borderRadius: 8, padding: 4 },
  resV: { color: C.text, fontWeight: '800', fontSize: 12 },
  resR: { color: C.muted, fontSize: 9 },
  card: { backgroundColor: C.panel2, borderColor: C.line, borderWidth: 1, borderRadius: 10, padding: 12, marginBottom: 8 },
  cardT: { color: C.text, fontWeight: '800', fontSize: 15 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  lvl: { color: C.gold, fontWeight: '800' },
  cd: { color: C.accent, fontWeight: '800' },
  pb: { height: 5, backgroundColor: '#0a0d0e', borderRadius: 3, marginTop: 8, overflow: 'hidden' },
  pbf: { height: '100%', backgroundColor: C.accent },
  costRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  cost: { backgroundColor: '#141a1c', color: C.text, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, overflow: 'hidden', fontWeight: '600' },
  bar: { flexDirection: 'row', backgroundColor: '#141a1c', borderTopColor: '#5a4a24', borderTopWidth: 2 },
  barBtn: { flex: 1, alignItems: 'center', paddingVertical: 8 },
  barT: { color: '#d7dcd8', fontSize: 11, fontWeight: '700', marginTop: 2 },
  rank: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.panel2, borderColor: C.line, borderWidth: 1, borderRadius: 8, padding: 10, marginBottom: 6 },
  rankN: { width: 28, color: C.muted, fontWeight: '800', fontSize: 15 },
});
