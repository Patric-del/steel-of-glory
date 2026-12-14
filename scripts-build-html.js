// Erzeugt game/prototypeHtml.ts aus game/prototype.html (Spiel als String für die WebView)
// und bettet die Gebäudegrafiken aus game/sprites/*.webp als Daten ein.
const fs = require('fs');
const dir = __dirname + '/game/sprites';
const data = {};
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.webp')).sort()) {
  data[f.replace('.webp', '')] = 'data:image/webp;base64,' + fs.readFileSync(dir + '/' + f).toString('base64');
}
let html = fs.readFileSync(__dirname + '/game/prototype.html', 'utf8');
// Ränder: die App setzt --sa-left/right/top/bottom aus den nativen Safe-Area-Werten (iOS + Android gleich);
// ohne App (Browser) gilt weiter env(safe-area-inset-*).
html = html.replace(/env\(safe-area-inset-(left|right|top|bottom)\)/g, 'var(--sa-$1,env(safe-area-inset-$1))');
// Zentrale Asset-Registry (aus art/v3/manifest.json + art/game-mapping.json, erzeugt von scripts/build_v3_assets.py)
const regPath = __dirname + '/game/assets-registry.json';
const reg = fs.existsSync(regPath) ? fs.readFileSync(regPath, 'utf8') : 'null';
// PixiJS (Zusatzebene für Animationen) lokal einbetten – kein Laden aus dem Netz. In eigener Funktion,
// damit die Hilfsvariablen des Pakets keine globalen Namen des Spiels berühren; nach außen nur window.PIXI.
const pixiPath = __dirname + '/node_modules/pixi.js/dist/pixi.min.js';
const pixi = fs.existsSync(pixiPath)
  ? '<script>(function(){' + fs.readFileSync(pixiPath, 'utf8').replace(/\n\/\/# sourceMappingURL=.*$/m, '') + '\n;window.PIXI=PIXI;})();</script>\n'
  : '';
if (!pixi) console.warn('pixi.js fehlt – Spiel läuft ohne PixiJS-Ebene (Canvas-Rückfall)');
const inject = pixi + '<script>window.SPR_DATA=' + JSON.stringify(data) + ';window.SOG_ASSETS=' + reg + ';</script>\n';
const i = html.indexOf('<script>');
html = html.slice(0, i) + inject + html.slice(i);
fs.writeFileSync(__dirname + '/game/prototypeHtml.ts',
  '// AUTOMATISCH ERZEUGT aus game/prototype.html + game/sprites – nicht von Hand bearbeiten\nexport const PROTOTYPE_HTML: string = ' + JSON.stringify(html) + ';\n');
console.log('sprites', Object.keys(data).length, 'html bytes', html.length);
