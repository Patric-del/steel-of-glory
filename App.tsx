import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, BackHandler, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as ScreenOrientation from 'expo-screen-orientation';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import type { Session } from '@supabase/supabase-js';
import { PROTOTYPE_HTML } from './game/prototypeHtml';
import OnlineApp from './OnlineApp';
import { supabase } from './lib/supabase';

// Steel of Glory
// "Spiel": das komplette Spiel in einer WebView (fester baseUrl = Spielstand bleibt erhalten).
// "Online": Konto, Rangliste, Team-Funktionen.
// Brücke: Spielstand wird mit dem Konto auf dem Server gespeichert, echte Spieler kommen auf die Weltkarte.
// Ränder (Notch, Home-Indikator) als CSS-Variablen ins Spiel geben: --sa-left/right/top/bottom.
// Das Spiel nutzt var(--sa-*, env(safe-area-inset-*)) – so stimmt es auf iOS und Android gleich.
const insetJS = (i: { left: number; right: number; top: number; bottom: number }) =>
  `(function(){var d=document.documentElement.style;d.setProperty('--sa-left','${Math.round(i.left)}px');d.setProperty('--sa-right','${Math.round(i.right)}px');d.setProperty('--sa-top','${Math.round(i.top)}px');d.setProperty('--sa-bottom','${Math.round(i.bottom)}px');window.dispatchEvent(new Event('resize'));})();true;`;

const lockLandscape = () => ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE).catch(() => {});

export default function App() {
  return (
    <SafeAreaProvider>
      <Game />
    </SafeAreaProvider>
  );
}

function Game() {
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<'game' | 'online'>('game');
  const [session, setSession] = useState<Session | null>(null);
  const web = useRef<any>(null);
  const ready = useRef(false);
  const lastSave = useRef(0);
  const firstInsets = useRef(insetJS(insets)).current; // nur beim ersten Laden; spätere Änderungen gehen per injectJavaScript

  // Festes Querformat wie bei GoG: beim Start und nach jeder Rückkehr aus dem Hintergrund erneut sperren
  useEffect(() => {
    lockLandscape();
    const sub = AppState.addEventListener('change', (st) => { if (st === 'active') lockLandscape(); });
    return () => sub.remove();
  }, []);
  // Android-Zurück: schließt im Spiel immer nur die oberste Ebene (Dialog → Menü → Auswahl), statt die App zu verlassen
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (mode !== 'game') { setMode('game'); return true; }
      web.current?.injectJavaScript('window.sogBack && window.sogBack(); true;');
      return true;
    });
    return () => sub.remove();
  }, [mode]);
  // Ränder an das Spiel geben (auch wenn sie sich ändern, z. B. beim Drehen von links nach rechts)
  useEffect(() => { web.current?.injectJavaScript(insetJS(insets)); }, [insets.left, insets.right, insets.top, insets.bottom]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  const send = useCallback((msg: object) => {
    const js = `window.sogRecv && window.sogRecv(${JSON.stringify(msg)}); true;`;
    web.current?.injectJavaScript(js);
  }, []);

  const pushPlayers = useCallback(async () => {
    if (!session || !ready.current) return;
    const { data, error } = await supabase.rpc('sog_world_players', { p_limit: 60 });
    if (!error && data) send({ t: 'players', list: data });
  }, [session, send]);

  // Konto + Spielstand vom Server in das Spiel geben
  const linkAccount = useCallback(async () => {
    if (!ready.current) return;
    if (!session) { send({ t: 'me', online: false }); return; }
    const { data, error } = await supabase.rpc('sog_proto_load');
    if (error || !data) { send({ t: 'me', online: false, needsRegister: true }); return; }
    send({ t: 'cloud', me: { id: session.user.id, name: data.name, badge: data.badge, dev: data.is_dev === true }, state: data.state ?? null });
    pushPlayers();
    // Königreich beitreten: Server vergibt den Stadtplatz, danach kommt die Karte vom Server
    const { data: w } = await supabase.functions.invoke('sog-world', { body: { a: 'join' } });
    if (w?.ok) send({ t: 'world', kingdom: w.kingdom, city: w.city });
  }, [session, send, pushPlayers]);

  useEffect(() => { linkAccount(); }, [linkAccount]);
  // Live-Änderungen der Weltkarte (besiegte Lager, Sammelpunkte, neue Städte) an das Spiel weitergeben
  useEffect(() => {
    if (!session) return;
    const ch = supabase.channel('sog-world')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'world_state', filter: 'kingdom_id=eq.1' }, (p) => send({ t: 'wpush', table: 'world_state', row: p.new }))
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'world_cities', filter: 'kingdom_id=eq.1' }, (p) => send({ t: 'wpush', table: 'world_cities', row: p.new }))
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [session, send]);
  useEffect(() => {
    const iv = setInterval(pushPlayers, 60000);
    return () => clearInterval(iv);
  }, [pushPlayers]);
  // Beim Zurückwechseln vom Online-Tab (z. B. nach Login/Registrierung) neu verknüpfen
  useEffect(() => { if (mode === 'game') linkAccount(); }, [mode]); // eslint-disable-line react-hooks/exhaustive-deps

  const onMessage = useCallback(async (ev: WebViewMessageEvent) => {
    let m: any;
    try { m = JSON.parse(ev.nativeEvent.data); } catch { return; }
    if (m.t === 'ready') { ready.current = true; linkAccount(); return; }
    if (m.t === 'save' && session) {
      const n = Date.now();
      if (n - lastSave.current < 15000 && !m.force) return;
      lastSave.current = n;
      const { error } = await supabase.rpc('sog_proto_save', { p_state: m.state, p_power: Math.round(m.power || 0) });
      send({ t: 'saved', ok: !error });
      return;
    }
    if (m.t === 'w' && session) {
      // Weltkarte: Anfragen an die Server-Funktion. Vor einem Marsch wird der aktuelle Spielstand gespeichert (Server prüft daran Truppen & Boni).
      const { t, rid, state, power, ...body } = m;
      if (state) await supabase.rpc('sog_proto_save', { p_state: state, p_power: Math.round(power || 0) });
      const { data, error } = await supabase.functions.invoke('sog-world', { body });
      send({ t: 'wr', rid, res: error ? { ok: false, error: 'Server nicht erreichbar' } : data });
      return;
    }
    if (m.t === 'openOnline') setMode('online');
  }, [session, linkAccount, send]);

  return (
    <View style={styles.root}>
      <StatusBar hidden />
        <View style={styles.root}>
          {/* WebView bleibt geladen, damit das Spiel beim Wechseln nicht neu startet */}
          <View style={[styles.root, mode !== 'game' && styles.hidden]}>
            <WebView
              ref={web}
              originWhitelist={['*']}
              source={{ html: PROTOTYPE_HTML, baseUrl: 'https://game.steelofglory.app/' }}
              style={styles.web}
              javaScriptEnabled
              domStorageEnabled
              onMessage={onMessage}
              onLoadStart={() => { ready.current = false; }}
              onLoadEnd={() => web.current?.injectJavaScript(insetJS(insets))}
              injectedJavaScriptBeforeContentLoaded={firstInsets}
              contentInsetAdjustmentBehavior="never"
              automaticallyAdjustContentInsets={false}
              scrollEnabled={false}
              bounces={false}
              overScrollMode="never"
              setSupportMultipleWindows={false}
              allowsInlineMediaPlayback
              hideKeyboardAccessoryView
            />
          </View>
          {mode === 'online' && (
            <SafeAreaView style={styles.root} mode="margin" edges={['left', 'right', 'bottom']}>
              <OnlineApp />
              <TouchableOpacity style={styles.back} onPress={() => setMode('game')}>
                <Text style={styles.backTxt}>⚔️ Zurück zum Spiel</Text>
              </TouchableOpacity>
            </SafeAreaView>
          )}
        </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0b0e0f' },
  hidden: { display: 'none' },
  web: { flex: 1, backgroundColor: '#0b0e0f' },
  back: { position: 'absolute', right: 14, top: 10, backgroundColor: '#d4a73a', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 8 },
  backTxt: { color: '#111', fontWeight: '800', fontSize: 14 },
  bar: { flexDirection: 'row', backgroundColor: '#14191b', borderTopWidth: 1, borderTopColor: '#2a3236' },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center' },
  tabOn: { borderTopWidth: 2, borderTopColor: '#d4a73a' },
  tabTxt: { color: '#8a9599', fontSize: 14, fontWeight: '600' },
  tabTxtOn: { color: '#f0d27a' },
});
