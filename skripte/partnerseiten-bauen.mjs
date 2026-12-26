// Setzt web/partner.html (für die Webseite) und web/partner-freigabe.html (nur für Sara) aus web/partner-quelle zusammen.
// Aufruf im Projektordner: node skripte/partnerseiten-bauen.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const lies = (n) => readFileSync(`web/partner-quelle/${n}`, 'utf8').trim();
const kern = lies('kern.js');
const teile = {
  SUPABASE: kern.match(/const SUPABASE = '([^']+)'/)[1],
  STIL: lies('stil.css'),
  DRUCK: lies('druck.css'),
  LOGO: lies('logo.svg'),
  QR: lies('qrcode.js'),
  KERN: kern,
};
for (const seite of ['partner', 'partner-freigabe']) {
  const fertig = lies(`${seite}.html`).replace(/\{\{([A-Z]+)\}\}/g, (_, name) => (name === 'SEITE' ? lies(`${seite}.js`) : teile[name]));
  writeFileSync(`web/${seite}.html`, fertig + '\n');
  console.log(`web/${seite}.html`, Math.round(fertig.length / 1024), 'KB');
}
