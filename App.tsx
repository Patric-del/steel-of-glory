import React from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { PROTOTYPE_HTML } from './game/prototypeHtml';

// Steel of Glory – das komplette Spiel (Stadt, Truppen, Forschung, Flugplatz, Kampfberichte)
// läuft in einer WebView. Fester baseUrl = feste Herkunft, damit der Spielstand (localStorage) erhalten bleibt.
export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
        <View style={styles.root}>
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
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0b0e0f' },
  web: { flex: 1, backgroundColor: '#0b0e0f' },
});
