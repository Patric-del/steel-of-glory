import React, { useState } from 'react';
import { StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { PROTOTYPE_HTML } from './game/prototypeHtml';
import OnlineApp from './OnlineApp';

// Steel of Glory
// "Spiel": das komplette Spiel (Stadt, Truppen, Forschung, Flugplatz, Kampfberichte) in einer WebView.
//   Fester baseUrl = feste Herkunft, damit der Spielstand (localStorage) erhalten bleibt.
// "Online": Konto, Server-Stadt, Rangliste und Team-Funktionen (Supabase).
export default function App() {
  const [mode, setMode] = useState<'game' | 'online'>('game');
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
        <View style={styles.root}>
          {/* Die WebView bleibt immer geladen, damit der Spielstand beim Wechseln nicht neu startet */}
          <View style={[styles.root, mode !== 'game' && styles.hidden]}>
            <WebView
              originWhitelist={['*']}
              source={{ html: PROTOTYPE_HTML, baseUrl: 'https://game.steelofglory.app/' }}
              style={styles.web}
              javaScriptEnabled
              domStorageEnabled
              scrollEnabled={false}
              bounces={false}
              overScrollMode="never"
              setSupportMultipleWindows={false}
              allowsInlineMediaPlayback
              hideKeyboardAccessoryView
            />
          </View>
          {mode === 'online' && (
            <View style={styles.root}>
              <OnlineApp />
            </View>
          )}
        </View>
        <View style={styles.bar}>
          <TouchableOpacity style={[styles.tab, mode === 'game' && styles.tabOn]} onPress={() => setMode('game')}>
            <Text style={[styles.tabTxt, mode === 'game' && styles.tabTxtOn]}>⚔️ Spiel</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.tab, mode === 'online' && styles.tabOn]} onPress={() => setMode('online')}>
            <Text style={[styles.tabTxt, mode === 'online' && styles.tabTxtOn]}>🌐 Online · Konto</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0b0e0f' },
  hidden: { display: 'none' },
  web: { flex: 1, backgroundColor: '#0b0e0f' },
  bar: { flexDirection: 'row', backgroundColor: '#14191b', borderTopWidth: 1, borderTopColor: '#2a3236' },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center' },
  tabOn: { borderTopWidth: 2, borderTopColor: '#d4a73a' },
  tabTxt: { color: '#8a9599', fontSize: 14, fontWeight: '600' },
  tabTxtOn: { color: '#f0d27a' },
});
