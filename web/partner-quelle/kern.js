// Gemeinsamer Teil von partner.html und partner-freigabe.html: Verbindung zu Supabase und kleine Helfer.
// Adresse und Schlüssel sind öffentlich gedacht (wie in der App). Was jemand darf, prüft die Datenbank (06_partnerbereich.sql).
const SUPABASE = 'https://pqelsnhecnnvzuzyfzho.supabase.co';
const SCHLUESSEL = 'sb_publishable_O0LxHYd4odfNHx9yPILZNQ_d1Pe-5hF';
const SEITE = 'https://www.happily-reloved.com/partner.html';
const BUCKET = 'partner-fotos';

/** Baut ein HTML-Element. Texte landen immer als reiner Text auf der Seite, nie als HTML. */
function h(name, werte = {}, ...kinder) {
  const e = document.createElement(name);
  for (const [k, w] of Object.entries(werte)) {
    if (w === undefined || w === null || w === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), w);
    else if (k in e && k !== 'list') e[k] = w;
    else e.setAttribute(k, w);
  }
  e.append(...kinder.flat().filter((k) => k !== null && k !== undefined && k !== false));
  return e;
}
const $ = (id) => document.getElementById(id);
const zeigen = (...inhalt) => { $('inhalt').replaceChildren(...inhalt.flat().filter(Boolean)); window.scrollTo(0, 0); };

const FEHLER = {
  'invalid login credentials': 'E-Mail oder Passwort stimmt nicht.',
  'email not confirmed': 'Bitte bestätige zuerst deine E-Mail-Adresse. Den Link findest du in unserer Mail.',
  'already registered': 'Mit dieser E-Mail gibt es schon ein Konto. Bitte melde dich an.',
  'password should': 'Das Passwort ist zu einfach. Bitte nimm mindestens 8 Zeichen.',
  'weak': 'Das Passwort ist zu einfach. Bitte nimm mindestens 8 Zeichen.',
  'should be different': 'Bitte wähle ein anderes Passwort als bisher.',
  'rate limit': 'Gerade gab es zu viele Versuche. Bitte probiere es später noch einmal.',
  'security purposes': 'Bitte warte eine Minute und probiere es dann noch einmal.',
  'sending confirmation': 'Die Bestätigungs-Mail konnte nicht verschickt werden. Bitte schreib uns an info@happily-reloved.com.',
  'not authorized': 'Die Mail konnte nicht verschickt werden. Bitte schreib uns an info@happily-reloved.com.',
  'validate email': 'Bitte prüfe deine E-Mail-Adresse.',
  text_laenge: 'Die Beschreibung braucht 10 bis 600 Zeichen.',
  preis_laenge: 'Die Preisinfo darf höchstens 80 Zeichen haben.',
  website_falsch: 'Bitte prüfe die Website-Adresse, zum Beispiel www.dein-betrieb.at.',
  rechte_fehlen: 'Bitte bestätige noch die Rechte an Fotos und Texten.',
  foto_fehlt: 'Ein Foto ist nicht angekommen. Bitte schicke das Formular noch einmal ab.',
  zu_viele_anfragen: 'Du hast schon drei offene Anfragen. Wir melden uns bald.',
  betrieb_fehlt: 'Bitte gib den Namen deines Betriebs an.',
  angaben_fehlen: 'Bitte gib Kategorie und Ort an.',
  schon_vergeben: 'Dieser Eintrag gehört schon zu einem anderen Konto.',
  nicht_mehr_offen: 'Das wurde inzwischen geändert oder schon entschieden. Bitte lade die Seite neu.',
  kein_zugriff: 'Dieses Konto hat dafür keine Berechtigung.',
  'failed to fetch': 'Keine Verbindung. Bitte prüfe dein Internet.',
  'load failed': 'Keine Verbindung. Bitte prüfe dein Internet.',
};
function aufDeutsch(meldung) {
  const m = String(meldung ?? '').toLowerCase();
  for (const [teil, text] of Object.entries(FEHLER)) if (m.includes(teil)) return text;
  return 'Das hat leider nicht geklappt. Bitte probiere es noch einmal oder schreib uns an info@happily-reloved.com.';
}

// --- Anmeldung ---
let sitzung = JSON.parse(localStorage.getItem('hr_sitzung') ?? 'null');
function sitzungMerken(s) {
  sitzung = s ? { access_token: s.access_token, refresh_token: s.refresh_token, bis: Date.now() + (Number(s.expires_in) || 3600) * 1000 } : null;
  if (sitzung) localStorage.setItem('hr_sitzung', JSON.stringify(sitzung));
  else localStorage.removeItem('hr_sitzung');
}
/** Wer ist angemeldet? Steht im Zugangs-Token. */
function ich() {
  if (!sitzung) return null;
  const teil = sitzung.access_token.split('.')[1].replaceAll('-', '+').replaceAll('_', '/');
  const daten = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(teil), (c) => c.charCodeAt(0))));
  return { id: daten.sub, email: daten.email };
}

async function anfrage(pfad, { methode = 'GET', daten, kopf = {}, ohneKonto = false } = {}) {
  if (!ohneKonto && sitzung && sitzung.bis < Date.now() + 60000) await erneuern();
  const antwort = await fetch(SUPABASE + pfad, {
    method: methode,
    headers: {
      apikey: SCHLUESSEL,
      ...(sitzung && !ohneKonto ? { Authorization: `Bearer ${sitzung.access_token}` } : {}),
      ...(daten !== undefined && !(daten instanceof Blob) ? { 'Content-Type': 'application/json' } : {}),
      ...kopf,
    },
    body: daten === undefined ? undefined : daten instanceof Blob ? daten : JSON.stringify(daten),
  });
  const text = await antwort.text();
  let inhalt = null;
  try { inhalt = text ? JSON.parse(text) : null; } catch { /* keine JSON-Antwort */ }
  if (!antwort.ok) throw new Error(inhalt?.msg ?? inhalt?.message ?? inhalt?.error_description ?? `Fehler ${antwort.status}`);
  return inhalt;
}
let erneuerung = null;
function erneuern() {
  erneuerung ??= anfrage('/auth/v1/token?grant_type=refresh_token', { methode: 'POST', daten: { refresh_token: sitzung.refresh_token }, ohneKonto: true })
    .then(sitzungMerken, () => { sitzungMerken(null); location.reload(); return new Promise(() => {}); })
    .finally(() => { erneuerung = null; });
  return erneuerung;
}
const anmelden = async (email, password) => sitzungMerken(await anfrage('/auth/v1/token?grant_type=password', { methode: 'POST', daten: { email, password }, ohneKonto: true }));
const abmelden = async () => { await anfrage('/auth/v1/logout?scope=local', { methode: 'POST' }).catch(() => {}); sitzungMerken(null); location.reload(); };

// --- Datenbank und Fotos ---
const lesen = (tabelle, suche, kopf) => anfrage(`/rest/v1/${tabelle}?${suche}`, { kopf });
const rufen = (funktion, daten = {}) => anfrage(`/rest/v1/rpc/${funktion}`, { methode: 'POST', daten });
/** Supabase gibt höchstens 1000 Zeilen auf einmal zurück, darum in Portionen holen */
async function alleLesen(tabelle, suche) {
  const alle = [];
  for (let ab = 0; ; ab += 1000) {
    const teil = await lesen(tabelle, `${suche}&offset=${ab}&limit=1000`);
    alle.push(...teil);
    if (teil.length < 1000) return alle;
  }
}
const fotoAdresse = (pfad) => `${SUPABASE}/storage/v1/object/public/${BUCKET}/${pfad.split('/').map(encodeURIComponent).join('/')}`;
/** Alte Fotos eines Eintrags löschen. Was gezeigt wird oder auf Freigabe wartet, schützt die Datenbank. */
async function aufraeumen(id) {
  const dateien = await anfrage(`/storage/v1/object/list/${BUCKET}`, { methode: 'POST', daten: { prefix: `${id}/`, limit: 1000 } });
  if (dateien.length) await anfrage(`/storage/v1/object/${BUCKET}`, { methode: 'DELETE', daten: { prefixes: dateien.map((d) => `${id}/${d.name}`) } });
}

// --- Bausteine ---
const meldung = (text, art = 'fehler') => h('p', { className: `meldung ${art}`, role: art === 'fehler' ? 'alert' : 'status' }, text);
const feld = (beschriftung, eingabe, hinweis) => h('label', { className: 'feld' }, h('span', {}, beschriftung), eingabe, hinweis && h('small', {}, hinweis));
/** Formular mit Knopf: sperrt beim Senden und zeigt Fehler direkt über dem Knopf */
function formular(knopfText, senden, ...inhalt) {
  const platz = h('div');
  const knopf = h('button', { className: 'knopf', type: 'submit' }, knopfText);
  return h('form', {
    className: 'formular',
    onsubmit: async (e) => {
      e.preventDefault();
      platz.replaceChildren();
      knopf.disabled = true;
      knopf.textContent = 'Einen Moment …';
      try {
        const m = await senden();
        if (m) platz.replaceChildren(m);
      } catch (f) {
        platz.replaceChildren(meldung(aufDeutsch(f.message)));
      }
      knopf.disabled = false;
      knopf.textContent = knopfText;
    },
  }, inhalt, platz, knopf);
}
function anmeldeFormular(danach) {
  const email = h('input', { type: 'email', required: true, autocomplete: 'email' });
  const passwort = h('input', { type: 'password', required: true, autocomplete: 'current-password' });
  return [
    formular('Anmelden', async () => { await anmelden(email.value.trim(), passwort.value); await danach(); }, feld('E-Mail', email), feld('Passwort', passwort)),
    h('button', {
      className: 'textknopf', type: 'button',
      onclick: async (e) => {
        if (!email.reportValidity()) return;
        const knopf = e.currentTarget;
        try {
          await anfrage(`/auth/v1/recover?redirect_to=${encodeURIComponent(SEITE)}`, { methode: 'POST', daten: { email: email.value.trim() }, ohneKonto: true });
          knopf.replaceWith(meldung('Wenn es zu dieser E-Mail ein Konto gibt, ist jetzt eine Mail mit einem Link unterwegs.', 'gut'));
        } catch (f) { knopf.after(meldung(aufDeutsch(f.message))); }
      },
    }, 'Passwort vergessen? E-Mail oben eintragen und hier tippen'),
  ];
}
