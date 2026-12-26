// Freigabe-Seite für Sara: neue Fotos und Texte prüfen, Anfragen beantworten, Codes drucken.
let daten = null; // Einträge mit Code und Partner
let adressen = null; // aus der Adress-Datei, bleibt nur in diesem Browserfenster
const filter = { text: '', land: '', art: '', nur: 'frei' };

async function start(bereich = 'freigaben') {
  $('konto').replaceChildren(...(sitzung ? [h('button', { className: 'textknopf', type: 'button', onclick: abmelden }, 'Abmelden')] : []));
  if (!sitzung) return zeigen(h('h1', {}, 'Freigabe'), h('section', { className: 'karte' }, h('p', {}, 'Melde dich mit deinem Happily-Reloved-Konto an.'), anmeldeFormular(start)));
  if (!(await rufen('ist_verwaltung'))) {
    return zeigen(h('h1', {}, 'Kein Zugriff'), meldung(`Das Konto ${ich().email} ist nicht als Verwaltung eingetragen.`));
  }
  const [aenderungen, anfragen] = await Promise.all([
    lesen('dienstleister_aenderungen', 'select=*,dienstleister(*)&status=eq.offen&order=erstellt_am'),
    lesen('partner_anfragen', 'select=*,dienstleister(*)&status=eq.offen&order=erstellt_am'),
  ]);
  const offen = aenderungen.length + anfragen.length;
  const reiter = h('div', { className: 'reiter' },
    h('button', { type: 'button', 'aria-pressed': String(bereich === 'freigaben'), onclick: () => laden('freigaben') }, `Freigaben (${offen})`),
    h('button', { type: 'button', 'aria-pressed': String(bereich === 'codes'), onclick: () => laden('codes') }, 'Einträge und Codes'));
  if (bereich === 'codes') return codesSeite(reiter);
  zeigen(h('h1', {}, offen ? 'Bitte prüfen' : 'Alles erledigt'), reiter,
    !offen && h('p', { className: 'grau' }, 'Gerade wartet nichts auf dich. Neue Fotos, Texte und Anfragen erscheinen hier.'),
    anfragen.map(anfrageKarte), aenderungen.map(aenderungKarte));
}
const laden = (b) => start(b).catch((f) => zeigen(h('h1', {}, 'Freigabe'), meldung(aufDeutsch(f.message)), h('button', { className: 'knopf hell', type: 'button', onclick: () => location.reload() }, 'Neu laden')));

const websiteLink = (w) => (w ? h('a', { href: `https://${w}`, target: '_blank', rel: 'noopener noreferrer' }, w) : 'keine');
const datum = (d) => new Date(d).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' });

/** Zwei Knöpfe: freigeben oder mit Grund ablehnen */
function entscheiden(ja, nein) {
  const platz = h('div');
  const grund = h('input', { maxLength: 300, placeholder: 'z. B. Das Titelbild ist unscharf.' });
  const tun = async (knopf, wie) => {
    knopf.disabled = true;
    try { await wie(); await start(); } catch (f) {
      knopf.disabled = false;
      platz.replaceChildren(meldung(f.message === 'lage_fehlt' ? 'Diesen Ort kennt die App noch nicht. Bitte trag unten die Lage ein.' : aufDeutsch(f.message)));
    }
  };
  return h('div', { className: 'formular' }, platz,
    h('div', { className: 'reihe' },
      h('button', { className: 'knopf', type: 'button', onclick: (e) => tun(e.currentTarget, ja) }, 'Freigeben'),
      h('button', { className: 'knopf hell', type: 'button', onclick: (e) => tun(e.currentTarget, () => nein(grund.value)) }, 'Ablehnen')),
    feld('Grund, falls du ablehnst (sieht der Betrieb)', grund));
}

function aenderungKarte(a) {
  const d = a.dienstleister;
  const seite = (titel, x) => h('div', {}, h('b', {}, titel),
    [x.titelbild, ...x.bilder].filter(Boolean).map((p, i) => h('div', { className: 'foto' }, h('img', { src: fotoAdresse(p), alt: i === 0 && x.titelbild ? 'Titelbild' : `Foto ${i + 1}` }))),
    !x.titelbild && h('p', { className: 'grau' }, 'Ohne Titelbild'),
    h('p', {}, x.text), h('p', {}, 'Website: ', websiteLink(x.website)), h('p', {}, `Preisinfo: ${x.preis_info ?? 'keine'}`));
  return h('section', { className: 'karte' },
    h('div', {}, h('h2', {}, d.name), h('p', { className: 'grau' }, `${d.unterart ?? d.art} · ${d.ort} · eingereicht ${datum(a.erstellt_am)}`)),
    h('div', { className: 'vergleich' }, seite('Neu', a), seite('Jetzt in der App', d)),
    h('p', { className: 'grau' }, `Rechte an Fotos und Texten bestätigt am ${datum(a.rechte_bestaetigt_am)}.`),
    entscheiden(
      async () => { await rufen('verwaltung_aenderung_entscheiden', { p_id: a.id, p_ja: true }); await aufraeumen(d.id).catch(() => {}); },
      async (grund) => { await rufen('verwaltung_aenderung_entscheiden', { p_id: a.id, p_ja: false, p_grund: grund }); await aufraeumen(d.id).catch(() => {}); }));
}

function anfrageKarte(a) {
  const d = a.dienstleister;
  const lage = h('input', { placeholder: '47.8095, 13.0550' });
  const zahlen = () => {
    const m = lage.value.match(/(-?\d+[.,]\d+)\s*[,; ]\s*(-?\d+[.,]\d+)/);
    return m ? { p_breite: Number(m[1].replace(',', '.')), p_laenge: Number(m[2].replace(',', '.')) } : {};
  };
  return h('section', { className: 'karte rosa' },
    h('div', {}, h('p', { className: 'grau' }, `Anfrage ohne Code · ${datum(a.erstellt_am)}`), h('h2', {}, a.betrieb)),
    h('p', {}, 'E-Mail: ', h('b', {}, a.email ?? 'unbekannt')),
    d ? h('p', {}, `Möchte diesen Eintrag übernehmen: ${d.name}, ${d.ort}. Website: `, websiteLink(d.website))
      : h('p', {}, `Neuer Betrieb: ${a.art}, ${a.ort} (${a.land}). Website: `, websiteLink(a.website)),
    a.nachricht && h('p', {}, `„${a.nachricht}“`),
    h('p', { className: 'grau' }, 'Tipp: Passt die E-Mail-Adresse zur Website des Betriebs? Wenn nicht, ruf kurz dort an, bevor du freigibst.'),
    !d && feld('Lage (nur nötig, wenn wir den Ort noch nicht kennen)', lage, 'In Google Maps rechts auf den Ort klicken, dann oben auf die Zahlen klicken. Sie sind damit kopiert.'),
    entscheiden(
      () => rufen('verwaltung_anfrage_entscheiden', { p_id: a.id, p_ja: true, ...zahlen() }),
      (grund) => rufen('verwaltung_anfrage_entscheiden', { p_id: a.id, p_ja: false, p_grund: grund })));
}

// --- Einträge und Codes ---
async function codesSeite(reiter) {
  const [liste, codes, partner] = await Promise.all([
    alleLesen('dienstleister', 'select=*&order=id'), alleLesen('dienstleister_codes', 'select=*&order=dienstleister_id'), alleLesen('dienstleister_partner', 'select=*&order=dienstleister_id'),
  ]);
  const code = new Map(codes.map((c) => [c.dienstleister_id, c.code]));
  const wer = new Map(partner.map((p) => [p.dienstleister_id, p]));
  daten = liste.map((d) => ({ ...d, code: code.get(d.id), partner: wer.get(d.id) })).sort((a, b) => a.name.localeCompare(b.name, 'de'));

  const auswahl = (k, werte) => h('select', { onchange: (e) => { filter[k] = e.target.value; malen(); } }, werte.map(([w, t]) => h('option', { value: w, selected: filter[k] === w }, t)));
  const text = h('input', { type: 'search', value: filter.text, placeholder: 'Name oder Ort', oninput: (e) => { filter.text = e.target.value; malen(); } });
  const zahl = h('p', { role: 'status' });
  const tabelle = h('div', { className: 'liste' });
  const adressStand = h('p', { className: 'grau' });
  const adressText = () => { adressStand.textContent = adressen ? `${adressen.size} Adressen geladen.` : 'Für Briefe: Lade zuerst die Datei „adressen-fuer-briefe.csv“. Sie bleibt auf deinem Mac und wird nirgends hochgeladen.'; };

  function malen() {
    const l = gefiltert();
    zahl.textContent = `${l.length} von ${daten.length} Einträgen ausgewählt${l.length > 50 ? ', die ersten 50 siehst du hier' : ''}.`;
    tabelle.replaceChildren(h('table', {}, h('thead', {}, h('tr', {}, ['Betrieb', 'Code', 'Konto', 'Status'].map((t) => h('th', {}, t)))),
      h('tbody', {}, l.slice(0, 50).map((d) => h('tr', {},
        h('td', {}, h('b', {}, d.name), h('br'), h('span', { className: 'grau' }, `${d.unterart ?? d.art} · ${d.ort}`)),
        h('td', { className: 'mono' }, d.partner ? 'eingelöst' : d.code),
        h('td', {}, d.partner ? [d.partner.email ?? 'verbunden', h('br'), knopf('Zugang entziehen', `Zugang von ${d.partner.email} entziehen? Fotos und Texte des Betriebs verschwinden, der Eintrag wird ausgeblendet und bekommt einen neuen Code.`, async () => { await rufen('verwaltung_zugang_entziehen', { p_id: d.id }); await aufraeumen(d.id).catch(() => {}); })] : 'noch niemand'),
        h('td', {}, { sichtbar: 'sichtbar', versteckt: 'ausgeblendet', entfernt: 'vom Betrieb entfernt' }[d.status], h('br'),
          d.status === 'sichtbar' ? knopf('Ausblenden', `„${d.name}“ in der App ausblenden?`, () => rufen('verwaltung_status', { p_id: d.id, p_status: 'versteckt' }))
            : knopf('Einblenden', d.status === 'entfernt' ? 'Der Betrieb wollte nicht mehr in der App stehen. Wirklich wieder einblenden?' : `„${d.name}“ wieder zeigen?`, () => rufen('verwaltung_status', { p_id: d.id, p_status: 'sichtbar' }))))))));
  }
  // Fragt direkt am Knopf nach, bevor etwas passiert
  const knopf = (beschriftung, frage, tun) => {
    const platz = h('span');
    const zu = () => platz.replaceChildren(h('button', { className: 'textknopf', type: 'button', onclick: auf }, beschriftung));
    const auf = () => platz.replaceChildren(h('span', { className: 'grau' }, frage, ' '),
      h('button', { className: 'knopf klein', type: 'button', onclick: async () => { try { await tun(); await start('codes'); } catch (f) { platz.replaceChildren(meldung(aufDeutsch(f.message))); } } }, 'Ja'), ' ',
      h('button', { className: 'knopf hell klein', type: 'button', onclick: zu }, 'Nein'));
    zu();
    return platz;
  };

  const hinweis = h('div');
  const drucken = (bauen, max) => () => {
    // Karten und Briefe nur für Betriebe, deren Code noch frei ist
    const l = gefiltert().filter((d) => !d.partner && d.status !== 'entfernt');
    hinweis.replaceChildren();
    if (!l.length) return hinweis.replaceChildren(meldung('In dieser Auswahl gibt es keinen freien Code.'));
    if (l.length > max) return hinweis.replaceChildren(meldung(`Das sind ${l.length} Betriebe. Bitte grenze die Auswahl oben auf höchstens ${max} ein, zum Beispiel nach Ort.`));
    const r = bauen(l);
    if (r) return hinweis.replaceChildren(meldung(r));
    window.print();
  };

  zeigen(h('h1', {}, 'Einträge und Codes'), reiter,
    h('section', { className: 'karte' },
      h('div', { className: 'filter' },
        feld('Suche', text),
        feld('Land', auswahl('land', [['', 'Alle'], ...['Österreich', 'Deutschland', 'Schweiz'].map((l) => [l, l])])),
        feld('Kategorie', auswahl('art', [['', 'Alle'], ...[...new Set(daten.map((d) => d.art))].sort().map((a) => [a, a])])),
        feld('Zeigen', auswahl('nur', [['frei', 'Code noch frei'], ['partner', 'Mit Konto'], ['weg', 'Ausgeblendet oder entfernt'], ['', 'Alle']]))),
      zahl,
      h('div', { className: 'reihe' },
        h('button', { className: 'knopf klein', type: 'button', onclick: drucken(kartenBauen, 500) }, 'Messekarten drucken'),
        h('button', { className: 'knopf klein', type: 'button', onclick: drucken(briefeBauen, 200) }, 'Briefe drucken'),
        h('button', { className: 'knopf hell klein', type: 'button', onclick: listeLaden }, 'Liste als Datei (Excel)'),
        h('label', { className: 'knopf hell klein' }, 'Adressen laden', h('input', { type: 'file', accept: '.csv', hidden: true, onchange: async (e) => { adressen = adressenLesen(await e.target.files[0].text()); adressText(); } }))),
      adressStand, hinweis),
    h('section', { className: 'karte' }, tabelle));
  adressText();
  malen();
}

function gefiltert() {
  const t = filter.text.trim().toLowerCase();
  return daten.filter((d) => (!t || `${d.name} ${d.ort}`.toLowerCase().includes(t)) && (!filter.land || d.land === filter.land) && (!filter.art || d.art === filter.art)
    && (filter.nur === '' || (filter.nur === 'frei' ? !d.partner && d.status === 'sichtbar' : filter.nur === 'partner' ? !!d.partner : d.status !== 'sichtbar')));
}
const zugangsLink = (d) => `${SEITE}#code=${d.code}`;

function adressenLesen(text) {
  const map = new Map();
  for (const zeile of text.replace(/^\uFEFF/, '').split(/\r?\n/).slice(1)) {
    const [id, , strasse, plz, ort] = [...zeile.matchAll(/(?:^|;)(?:"((?:[^"]|"")*)"|([^;]*))/g)].map((m) => (m[1] ?? m[2] ?? '').replaceAll('""', '"'));
    if (id && strasse && plz) map.set(id, { strasse, plz, ort });
  }
  return map;
}

function listeLaden() {
  // Ein ' vor =, +, - und @ verhindert, dass Excel einen Namen als Formel ausführt
  const zelle = (w) => `"${String(w ?? '').replace(/^([=+\-@])/, "'$1").replaceAll('"', '""')}"`;
  const zeilen = gefiltert().map((d) => { const a = adressen?.get(d.id); return [d.name, d.unterart ?? d.art, a?.strasse, a?.plz, a?.ort ?? d.ort, d.land, d.website, d.partner ? 'eingelöst' : d.code, d.partner ? '' : zugangsLink(d)]; });
  const csv = '\uFEFF' + [['Betrieb', 'Kategorie', 'Straße', 'PLZ', 'Ort', 'Land', 'Website', 'Zugangscode', 'Link für QR-Code'], ...zeilen].map((z) => z.map(zelle).join(';')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  h('a', { href: url, download: 'happily-reloved-zugangscodes.csv' }).click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

function qrBild(text) {
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  const n = qr.getModuleCount();
  let weg = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) weg += `M${x} ${y}h1v1h-1z`;
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', `-2 -2 ${n + 4} ${n + 4}`);
  svg.setAttribute('class', 'qr');
  const p = document.createElementNS(ns, 'path');
  p.setAttribute('d', weg);
  svg.append(p);
  return svg;
}

function kartenBauen(liste) {
  const blaetter = [];
  for (let i = 0; i < liste.length; i += 10) {
    blaetter.push(h('div', { className: 'blatt kartenblatt' }, liste.slice(i, i + 10).map((d) => h('div', { className: 'visitenkarte' },
      h('div', {}, h('span', { className: 'marke' }, 'HAPPILY RELOVED'), h('b', {}, d.name), h('p', {}, 'Bräute finden dich schon in unserer App. Ergänze kostenlos deine Fotos: QR-Code scannen oder Code eingeben auf ', h('span', { className: 'ganz' }, 'happily-reloved.com/partner.html'))),
      h('div', {}, qrBild(zugangsLink(d)), h('div', { className: 'druckcode' }, d.code))))));
  }
  $('druck').replaceChildren(...blaetter);
}

function briefeBauen(liste) {
  if (!adressen) return 'Bitte lade zuerst die Adressen.';
  const mit = liste.filter((d) => adressen.has(d.id));
  if (!mit.length) return 'Für diese Auswahl haben wir keine Postadressen.';
  const heute = new Date().toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
  $('druck').replaceChildren(...mit.map((d) => {
    const a = adressen.get(d.id);
    return h('div', { className: 'blatt brief' },
      h('div', { className: 'marke' }, 'HAPPILY RELOVED'),
      h('div', { className: 'absender' }, 'Sara Dalea · Münchener Straße 25B · 83395 Freilassing'),
      h('div', { className: 'adresse' }, [d.name, a.strasse, `${a.plz} ${a.ort}`, d.land === 'Deutschland' ? '' : d.land.toUpperCase()].filter(Boolean).join('\n')),
      h('div', { className: 'datum' }, `Freilassing, ${heute}`),
      h('div', { className: 'brieftext' },
        h('h2', {}, 'Ihr kostenloser Eintrag bei Happily Reloved'),
        h('p', {}, 'Guten Tag,'),
        h('p', {}, `Happily Reloved ist eine App für Second-Hand-Brautmode. Bräute finden dort auch Dienstleister in der Nähe ihres Hochzeitsorts. Ihr Betrieb „${d.name}“ ist mit Name, Ort${d.website ? ', Website' : ''} und einem kurzen Text aufgeführt. Die Angaben stammen aus öffentlich zugänglichen Quellen.`),
        h('p', {}, 'Mit eigenen Fotos und einer eigenen Beschreibung machen Sie mehr aus Ihrem Eintrag. Das ist kostenlos und dauert nur ein paar Minuten:'),
        h('div', { className: 'zugang' }, qrBild(zugangsLink(d)), h('div', {}, h('p', {}, 'QR-Code scannen oder happily-reloved.com/partner.html öffnen und diesen Code eingeben:'), h('div', { className: 'druckcode' }, d.code))),
        h('p', {}, 'Der Code gilt nur für Ihren Betrieb. Bitte geben Sie ihn nicht weiter.'),
        h('p', {}, 'Sie möchten nicht in der App stehen? Dann genügt eine kurze Nachricht an ', h('span', { className: 'ganz' }, 'info@happily-reloved.com'), ', und wir entfernen den Eintrag.'),
        h('p', {}, 'Herzliche Grüße'), h('p', {}, 'Sara Dalea')),
      h('div', { className: 'fuss' }, 'Sara Dalea · Münchener Straße 25B · 83395 Freilassing · info@happily-reloved.com · www.happily-reloved.com · USt-IdNr. DE452061428'));
  }));
  return null;
}

laden();
