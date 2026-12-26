// Seite für die Betriebe: Code eingeben, Konto anlegen, Eintrag pflegen.
const ARTEN = ['Locations', 'Trauung', 'Brautstyling', 'Schneiderei', 'Foto & Video', 'Juweliere', 'Hochzeitsplanung', 'Floristik', 'Dekoration', 'Catering', 'Hochzeitstorte', 'Musik/DJ/Band', 'Diverses'];
const MAX_FOTOS = 9;

const suche = new URLSearchParams(location.search);
const anker = new URLSearchParams(location.hash.slice(1));
// Den Code aus dem QR-Code merken, bis er eingelöst ist (auch über die Bestätigungs-Mail hinweg)
if (anker.get('code')) localStorage.setItem('hr_code', anker.get('code').slice(0, 20));
if (suche.get('id')) localStorage.setItem('hr_eintrag', suche.get('id').slice(0, 60));
const gemerkterCode = () => localStorage.getItem('hr_code') ?? '';

function kopfzeile() {
  $('konto').replaceChildren(...(sitzung ? [h('button', { className: 'textknopf', type: 'button', onclick: abmelden }, 'Abmelden')] : []));
}

// --- Ohne Anmeldung ---
function codeFeld() {
  return h('input', { className: 'code', value: gemerkterCode(), placeholder: 'XXXXX-XXXXX', maxLength: 14, autocomplete: 'off', autocapitalize: 'characters', spellcheck: false });
}
async function startSeite(modus = 'neu') {
  const code = gemerkterCode();
  const betrieb = code ? await rufen('partner_code_ansehen', { p_code: code }).catch(() => null) : null;
  const reiter = (m, text) => h('button', { type: 'button', 'aria-pressed': String(modus === m), onclick: () => startSeite(m) }, text);

  const eingabe = codeFeld();
  const codeKarte = betrieb
    ? h('section', { className: 'karte rosa' },
        h('p', { className: 'grau' }, 'Dein Eintrag'),
        h('h2', {}, betrieb.name),
        h('p', {}, `${betrieb.art} · ${betrieb.ort}`),
        betrieb.vergeben && meldung('Dieser Code wurde schon eingelöst. Melde dich mit dem Konto an, das du damals angelegt hast. Du warst das nicht? Schreib uns bitte an info@happily-reloved.com.', 'info'),
        h('button', { className: 'textknopf', type: 'button', onclick: () => { localStorage.removeItem('hr_code'); startSeite(modus); } }, 'Das ist nicht mein Betrieb'))
    : h('section', { className: 'karte' },
        h('h2', {}, 'Hast du einen Zugangscode?'),
        h('p', { className: 'grau' }, 'Er steht in unserem Brief oder auf der Karte, die du bekommen hast.'),
        formular('Code prüfen', async () => {
          const b = await rufen('partner_code_ansehen', { p_code: eingabe.value });
          if (!b) return meldung('Diesen Code kennen wir nicht. Bitte prüfe, ob du dich vertippt hast.');
          localStorage.setItem('hr_code', eingabe.value.trim());
          await startSeite(modus);
        }, feld('Zugangscode', eingabe)),
        h('p', { className: 'grau' }, 'Kein Code? Leg unten ein Konto an und schick uns eine kurze Anfrage.'));

  zeigen(
    h('h1', {}, 'Zeig Bräuten, was du kannst.'),
    h('p', {}, 'In der App Happily Reloved finden Bräute Dienstleister in der Nähe ihres Hochzeitsorts. Hier pflegst du deinen Eintrag selbst, mit eigenen Fotos und eigenem Text. Der Eintrag ist kostenlos.'),
    codeKarte,
    h('section', { className: 'karte' },
      h('div', { className: 'reiter' }, reiter('neu', 'Konto anlegen'), reiter('alt', 'Anmelden')),
      modus === 'neu' ? registrieren(betrieb) : anmeldeFormular(start)),
  );
}
function registrieren(betrieb) {
  const email = h('input', { type: 'email', required: true, autocomplete: 'email' });
  const passwort = h('input', { type: 'password', required: true, minLength: 8, autocomplete: 'new-password' });
  const agb = h('input', { type: 'checkbox', required: true });
  return formular('Konto anlegen', async () => {
    const adresse = email.value.trim();
    const r = await anfrage(`/auth/v1/signup?redirect_to=${encodeURIComponent(SEITE)}`, {
      methode: 'POST', ohneKonto: true, daten: { email: adresse, password: passwort.value, data: { name: betrieb?.name ?? 'Dienstleister' } },
    });
    if (r.access_token) { sitzungMerken(r); return start(); }
    zeigen(h('h1', {}, 'Fast geschafft'), h('section', { className: 'karte' },
      h('p', {}, `Wir haben eine Mail an ${adresse} geschickt. Tippe dort auf den Link, dann geht es hier weiter.`),
      h('p', { className: 'grau' }, 'Nichts da? Schau bitte auch im Spam-Ordner nach. Falls es mit dieser E-Mail schon ein Konto gibt, melde dich einfach an.'),
      h('button', { className: 'knopf hell', type: 'button', onclick: () => startSeite('alt') }, 'Zur Anmeldung')));
  },
    feld('E-Mail', email), feld('Passwort', passwort, 'Mindestens 8 Zeichen'),
    h('label', { className: 'haken' }, agb, h('span', {}, 'Ich handle für den Betrieb und bin mit den ', h('a', { href: '/agb', target: '_blank' }, 'Nutzungsbedingungen'), ' einverstanden. Wie wir Daten verarbeiten, steht im ', h('a', { href: '/datenschutz', target: '_blank' }, 'Datenschutz'), '.')));
}

function neuesPasswort() {
  const passwort = h('input', { type: 'password', required: true, minLength: 8, autocomplete: 'new-password' });
  zeigen(h('h1', {}, 'Neues Passwort'), h('section', { className: 'karte' },
    formular('Speichern', async () => {
      await anfrage('/auth/v1/user', { methode: 'PUT', daten: { password: passwort.value } });
      await start();
    }, feld('Neues Passwort', passwort, 'Mindestens 8 Zeichen'))));
}

// --- Angemeldet ---
const GRUENDE = {
  falsch: 'Diesen Code kennen wir nicht. Bitte prüfe, ob du dich vertippt hast.',
  vergeben: 'Dieser Code wurde schon eingelöst. Du warst das nicht? Schreib uns bitte an info@happily-reloved.com.',
  zu_viele: 'Zu viele falsche Codes. Bitte probiere es in einer Stunde noch einmal.',
};
async function einloesen(code) {
  const r = await rufen('partner_code_einloesen', { p_code: code });
  if (r.ok || r.grund !== 'zu_viele') localStorage.removeItem('hr_code');
  return r;
}

async function start(auswahl) {
  kopfzeile();
  if (!sitzung) return startSeite();
  let hinweis = null;
  if (gemerkterCode()) {
    const r = await einloesen(gemerkterCode());
    if (r.ok) auswahl = r.id;
    else hinweis = meldung(GRUENDE[r.grund] ?? aufDeutsch());
  }
  const meine = await lesen('dienstleister_partner', `select=dienstleister_id&nutzer_id=eq.${ich().id}`);
  if (!meine.length || auswahl === 'neu') return ohneEintrag(hinweis, meine.length > 0);
  const eintraege = await lesen('dienstleister', `select=*&id=in.(${meine.map((m) => m.dienstleister_id).join(',')})&order=name`);
  const e = eintraege.find((x) => x.id === auswahl) ?? eintraege[0];
  const [letzte] = await lesen('dienstleister_aenderungen', `select=*&dienstleister_id=eq.${e.id}&nutzer_id=eq.${ich().id}&order=erstellt_am.desc&limit=1`);
  eintragSeite(e, letzte, eintraege, hinweis);
}

async function ohneEintrag(hinweis, hatSchon) {
  const anfragen = await lesen('partner_anfragen', `select=*&nutzer_id=eq.${ich().id}&order=erstellt_am.desc`);
  const code = codeFeld();
  const STATUS = { offen: 'wird geprüft', freigegeben: 'freigegeben', abgelehnt: 'abgelehnt' };
  zeigen(
    h('h1', {}, hatSchon ? 'Weiteren Betrieb hinzufügen' : 'Willkommen!'),
    hinweis,
    hatSchon && h('button', { className: 'textknopf', type: 'button', onclick: () => start() }, 'Zurück zu meinem Eintrag'),
    anfragen.length > 0 && h('section', { className: 'karte rosa' }, h('h2', {}, 'Deine Anfragen'),
      anfragen.map((a) => h('p', {}, h('b', {}, a.betrieb), `: ${STATUS[a.status]}${a.grund ? `. ${a.grund}` : ''}`)),
      h('p', { className: 'grau' }, 'Sobald eine Anfrage freigegeben ist, kannst du den Eintrag hier bearbeiten.')),
    h('section', { className: 'karte' }, h('h2', {}, 'Mit Zugangscode'),
      formular('Eintrag übernehmen', async () => {
        const r = await einloesen(code.value);
        if (!r.ok) return meldung(GRUENDE[r.grund] ?? aufDeutsch());
        await start(r.id);
      }, feld('Zugangscode aus dem Brief oder von der Karte', code))),
    await anfrageKarte(),
  );
}

async function anfrageKarte() {
  let gewaehlt = null;
  const name = h('input', { required: true, maxLength: 120, autocomplete: 'organization' });
  const treffer = h('div', { className: 'reihe' });
  const art = h('select', {}, ARTEN.map((a) => h('option', {}, a)));
  const ort = h('input', { required: true, maxLength: 80 });
  const land = h('select', {}, ['Österreich', 'Deutschland', 'Schweiz'].map((l) => h('option', {}, l)));
  const website = h('input', { maxLength: 200, placeholder: 'www.dein-betrieb.at', inputMode: 'url', autocapitalize: 'none' });
  const nachricht = h('textarea', { maxLength: 1000 });
  const nurNeu = h('div', { className: 'formular' }, feld('Kategorie', art), feld('Ort', ort), feld('Land', land), feld('Website (freiwillig)', website));
  const waehlen = (d) => {
    gewaehlt = d;
    nurNeu.hidden = !!d;
    ort.required = !d;
    if (d) name.value = d.name;
    treffer.replaceChildren(...(d ? [meldung(`Ausgewählt: ${d.name}, ${d.ort}`, 'gut'), h('button', { className: 'textknopf', type: 'button', onclick: () => waehlen(null) }, 'Doch nicht mein Eintrag')] : []));
  };
  // Beim Tippen nach vorhandenen Einträgen suchen, damit kein Betrieb doppelt angelegt wird
  let warten;
  name.addEventListener('input', () => {
    if (gewaehlt) waehlen(null);
    clearTimeout(warten);
    warten = setTimeout(async () => {
      const text = name.value.replace(/[^\p{L}\p{N} ]/gu, ' ').trim();
      if (text.length < 3) return treffer.replaceChildren();
      const liste = await lesen('dienstleister', `select=id,name,ort&status=eq.sichtbar&name=ilike.${encodeURIComponent(`*${text.replace(/\s+/g, '*')}*`)}&limit=5`).catch(() => []);
      if (gewaehlt) return;
      treffer.replaceChildren(...(liste.length ? [h('small', {}, 'Ist einer davon dein Betrieb?'), ...liste.map((d) => h('button', { className: 'knopf hell klein', type: 'button', onclick: () => waehlen(d) }, `${d.name}, ${d.ort}`))] : []));
    }, 350);
  });
  // Aus der App kommt man mit ?id=… direkt zu seinem Eintrag
  const vorwahl = localStorage.getItem('hr_eintrag');
  if (vorwahl) {
    const [d] = await lesen('dienstleister', `select=id,name,ort&status=eq.sichtbar&id=eq.${encodeURIComponent(vorwahl)}`).catch(() => []);
    if (d) waehlen(d);
  }
  return h('section', { className: 'karte' }, h('h2', {}, 'Ohne Zugangscode'),
    h('p', { className: 'grau' }, 'Schick uns eine Anfrage. Wir prüfen, ob du zu dem Betrieb gehörst, und schalten dich dann frei.'),
    formular('Anfrage senden', async () => {
      await rufen('partner_anfrage_stellen', {
        p_dienstleister_id: gewaehlt?.id ?? null, p_betrieb: name.value, p_art: gewaehlt ? null : art.value, p_ort: gewaehlt ? null : ort.value,
        p_land: gewaehlt ? null : land.value, p_website: gewaehlt ? null : website.value, p_nachricht: nachricht.value.trim() || null,
      });
      localStorage.removeItem('hr_eintrag');
      await ohneEintrag(meldung('Danke! Deine Anfrage ist da, wir prüfen sie so schnell wie möglich.', 'gut'));
    }, feld('Name deines Betriebs', name), treffer, nurNeu,
      feld('Woran erkennen wir, dass du zum Betrieb gehörst?', nachricht, 'Zum Beispiel deine Funktion. Am schnellsten geht es, wenn du dich mit der E-Mail-Adresse des Betriebs registriert hast.')));
}

/** Foto verkleinern. Dabei fallen auch versteckte Angaben wie der Aufnahmeort weg. */
async function verkleinern(datei) {
  const bild = await createImageBitmap(datei, { imageOrientation: 'from-image' });
  const f = Math.min(1, 1600 / Math.max(bild.width, bild.height));
  const flaeche = h('canvas', { width: Math.round(bild.width * f), height: Math.round(bild.height * f) });
  const stift = flaeche.getContext('2d');
  stift.fillStyle = '#fff'; // durchsichtige PNGs bekommen einen weißen Hintergrund
  stift.fillRect(0, 0, flaeche.width, flaeche.height);
  stift.drawImage(bild, 0, 0, flaeche.width, flaeche.height);
  return new Promise((ok, f2) => flaeche.toBlob((b) => (b ? ok(b) : f2(new Error('foto'))), 'image/jpeg', 0.85));
}

function eintragSeite(e, letzte, eintraege, hinweis) {
  // Wartet eine Änderung oder wurde sie abgelehnt, dort weiterschreiben, sonst mit dem, was in der App steht.
  // Abgelehnte Fotos sind schon gelöscht, darum dann nur die Texte übernehmen.
  const weiter = letzte?.status === 'offen' ? letzte
    : letzte?.status === 'abgelehnt' ? { ...e, text: letzte.text, website: letzte.website, preis_info: letzte.preis_info } : e;
  // Fotos: entweder schon hochgeladen (pfad) oder neu gewählt (blob)
  const alsFoto = (pfad) => ({ pfad, url: fotoAdresse(pfad) });
  let titel = weiter.titelbild ? alsFoto(weiter.titelbild) : null;
  let fotos = weiter.bilder.map(alsFoto);

  const text = h('textarea', { required: true, minLength: 10, maxLength: 600, value: weiter.text });
  const zaehler = h('small');
  const website = h('input', { maxLength: 200, value: weiter.website ?? '', placeholder: 'www.dein-betrieb.at', inputMode: 'url', autocapitalize: 'none' });
  const preis = h('input', { maxLength: 80, value: weiter.preis_info ?? '', placeholder: 'z. B. ab 1.200 €' });
  const rechte = h('input', { type: 'checkbox', required: true });
  const titelPlatz = h('div', { className: 'fotos' });
  const fotoPlatz = h('div', { className: 'fotos' });
  const fotoFehler = h('div');
  const vorschau = h('div', { className: 'vorschau' });

  const waehler = (beschriftung, mehrere, nehmen) => h('label', { className: 'fotowahl' }, beschriftung, h('input', {
    type: 'file', accept: 'image/jpeg,image/png,image/webp,image/heic', multiple: mehrere,
    onchange: async (ev) => {
      fotoFehler.replaceChildren();
      for (const datei of [...ev.target.files]) {
        try {
          const blob = await verkleinern(datei);
          nehmen({ blob, url: URL.createObjectURL(blob) });
        } catch {
          fotoFehler.replaceChildren(meldung(`„${datei.name}“ konnte nicht gelesen werden. Bitte nimm ein JPG- oder PNG-Bild.`));
        }
      }
      malen();
    },
  }));
  const kachel = (f, beschreibung, weg) => h('div', { className: 'foto' }, h('img', { src: f.url, alt: beschreibung }), h('button', { type: 'button', 'aria-label': `${beschreibung} entfernen`, onclick: () => { weg(); malen(); } }, '×'));
  function malen() {
    titelPlatz.replaceChildren(...(titel ? [kachel(titel, 'Titelbild', () => { titel = null; })] : [waehler('Titelbild wählen', false, (f) => { titel = f; })]));
    fotoPlatz.replaceChildren(
      ...fotos.map((f, i) => kachel(f, `Foto ${i + 1}`, () => { fotos = fotos.filter((x) => x !== f); })),
      ...(fotos.length < MAX_FOTOS ? [waehler('Fotos hinzufügen', true, (f) => { if (fotos.length < MAX_FOTOS) fotos.push(f); })] : []));
    vorschauMalen();
  }
  function vorschauMalen() {
    zaehler.textContent = `${text.value.length} von 600 Zeichen`;
    const zusatz = [preis.value.trim(), website.value.trim() && 'Website ›'].filter(Boolean).join(' · ');
    vorschau.replaceChildren(
      h('div', { className: 'bild' }, titel ? h('img', { src: titel.url, alt: '' }) : 'Ohne Titelbild zeigen wir eine Zeichnung'),
      h('div', { className: 'text' }, h('span', { className: 'art' }, e.unterart ?? e.art), h('span', { className: 'name' }, e.name), h('span', { className: 'grau' }, e.ort), h('span', {}, text.value), zusatz && h('span', { className: 'grau' }, zusatz)));
  }
  for (const f of [text, website, preis]) f.addEventListener('input', vorschauMalen);

  async function hochladen(f) {
    if (!f.pfad) {
      const pfad = `${e.id}/${crypto.randomUUID()}.jpg`;
      await anfrage(`/storage/v1/object/${BUCKET}/${pfad}`, { methode: 'POST', daten: f.blob, kopf: { 'Content-Type': 'image/jpeg', 'cache-control': 'max-age=31536000' } });
      f.pfad = pfad;
    }
    return f.pfad;
  }

  const stand = letzte?.status === 'offen' ? meldung('Deine Änderung wird gerade geprüft. Danach erscheint sie automatisch in der App. Du kannst sie bis dahin noch anpassen.', 'info')
    : letzte?.status === 'abgelehnt' ? meldung(`Deine letzte Änderung konnten wir nicht freigeben.${letzte.grund ? ` Grund: ${letzte.grund}` : ''} Bitte passe sie an und schick sie noch einmal.`)
    : e.status === 'entfernt' ? meldung('Dein Eintrag ist nicht mehr in der App. Schickst du eine neue Version und wir geben sie frei, erscheint er wieder.', 'info')
    : e.status === 'versteckt' ? meldung('Dein Eintrag ist gerade ausgeblendet. Fragen? Schreib uns an info@happily-reloved.com.', 'info')
    : e.oeffentlich ? meldung('In der App steht noch unser kurzer Text aus öffentlichen Quellen. Ergänze jetzt deine Fotos und deine Beschreibung.', 'info')
    : meldung('Dein Eintrag ist in der App sichtbar.', 'gut');

  zeigen(
    h('div', {}, h('p', { className: 'grau' }, `${e.unterart ?? e.art} · ${e.ort}`), h('h1', {}, e.name)),
    hinweis,
    h('div', { className: 'reiter' },
      eintraege.length > 1 && eintraege.map((x) => h('button', { type: 'button', 'aria-pressed': String(x.id === e.id), onclick: () => start(x.id) }, x.name)),
      h('button', { className: 'textknopf', type: 'button', style: 'padding:0;border:0;background:none;color:var(--pink)', onclick: () => start('neu') }, 'Weiteren Betrieb hinzufügen')),
    stand,
    h('section', { className: 'karte' }, h('h2', {}, 'Eintrag bearbeiten'),
      formular('Zur Freigabe schicken', async () => {
        const pfadTitel = titel ? await hochladen(titel) : null;
        const pfade = [];
        for (const f of fotos) pfade.push(await hochladen(f));
        await rufen('partner_aenderung_einreichen', {
          p_id: e.id, p_text: text.value, p_website: website.value, p_preis_info: preis.value, p_titelbild: pfadTitel, p_bilder: pfade, p_rechte: rechte.checked,
        });
        await aufraeumen(e.id).catch(() => {});
        await start(e.id);
      },
        h('div', { className: 'feld' }, h('span', { style: 'font-weight:500' }, 'Titelbild'), titelPlatz, h('small', {}, 'Am besten im Querformat. Dieses Bild sehen Bräute zuerst.')),
        h('div', { className: 'feld' }, h('span', { style: 'font-weight:500' }, `Weitere Fotos (bis zu ${MAX_FOTOS})`), fotoPlatz),
        fotoFehler,
        feld('Beschreibung', text, zaehler),
        feld('Website', website),
        feld('Preisinfo (freiwillig)', preis),
        h('label', { className: 'haken' }, rechte, h('span', {}, 'Ich habe die Rechte an diesen Fotos und Texten, und erkennbare Personen sind einverstanden. Happily Reloved darf sie kostenlos in der App und auf der Webseite zeigen, solange mein Eintrag besteht.')))),
    h('section', { className: 'karte' }, h('h2', {}, 'So sieht es in der App aus'), vorschau,
      h('p', { className: 'grau' }, `Name, Kategorie oder Ort stimmt nicht? Schreib uns an info@happily-reloved.com, wir ändern das.`)),
    h('section', { className: 'karte' }, h('h2', {}, 'Eintrag oder Konto löschen'),
      e.status !== 'entfernt' && bestaetigen('Eintrag aus der App entfernen', 'Dein Eintrag verschwindet aus der App, Fotos und Texte werden gelöscht. Dein Konto bleibt bestehen.', async () => {
        await rufen('partner_eintrag_entfernen', { p_id: e.id });
        await aufraeumen(e.id);
        await start(e.id);
      }),
      bestaetigen('Konto löschen', `Dein Konto ${ich().email} wird endgültig gelöscht. ${eintraege.length > 1 ? 'Alle deine Einträge verschwinden' : 'Dein Eintrag verschwindet'} aus der App. Nutzt du dieselbe E-Mail auch als Braut in der App, werden dort ebenfalls Profil, Anzeigen und Chats gelöscht.`, async () => {
        for (const x of eintraege) {
          await rufen('partner_eintrag_entfernen', { p_id: x.id });
          await aufraeumen(x.id);
        }
        await rufen('konto_loeschen');
        sitzungMerken(null);
        kopfzeile();
        zeigen(h('h1', {}, 'Dein Konto ist gelöscht'), h('p', {}, 'Danke, dass du dabei warst.'));
      })),
  );
  malen();
}

/** Knopf, der vor dem Löschen noch einmal nachfragt */
function bestaetigen(beschriftung, warnung, tun) {
  const platz = h('div');
  const zu = () => platz.replaceChildren(h('button', { className: 'textknopf', type: 'button', onclick: auf }, beschriftung));
  const auf = () => platz.replaceChildren(h('div', { className: 'formular' }, h('p', {}, warnung), formular(`Ja, ${beschriftung}`, tun), h('button', { className: 'knopf hell', type: 'button', onclick: zu }, 'Abbrechen')));
  zu();
  return platz;
}

// --- Los geht's ---
(async () => {
  // Zurück aus einer Mail (Bestätigung oder Passwort vergessen): Supabase hängt die Anmeldung hinten an
  const art = anker.get('type');
  if (anker.get('access_token')) sitzungMerken(Object.fromEntries(anker));
  const mailFehler = anker.get('error_description');
  history.replaceState(null, '', location.pathname);
  try {
    if (sitzung && art === 'recovery') { kopfzeile(); return neuesPasswort(); }
    await start();
    if (mailFehler) $('inhalt').prepend(meldung('Der Link aus der Mail ist abgelaufen oder wurde schon benutzt. Bitte melde dich an oder fordere einen neuen an.'));
  } catch (f) {
    zeigen(h('h1', {}, 'Partnerbereich'), meldung(aufDeutsch(f.message)), h('button', { className: 'knopf hell', type: 'button', onclick: () => location.reload() }, 'Noch einmal versuchen'));
  }
})();
