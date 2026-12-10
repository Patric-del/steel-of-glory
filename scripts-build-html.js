// Erzeugt game/prototypeHtml.ts aus game/prototype.html (Spiel-Prototyp als String für die WebView)
const fs = require('fs');
const html = fs.readFileSync(__dirname + '/game/prototype.html', 'utf8');
fs.writeFileSync(__dirname + '/game/prototypeHtml.ts',
  '// AUTOMATISCH ERZEUGT aus game/prototype.html – nicht von Hand bearbeiten\nexport const PROTOTYPE_HTML: string = ' + JSON.stringify(html) + ';\n');
