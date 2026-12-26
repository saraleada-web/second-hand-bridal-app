// Rechtliche Texte: Impressum, Nutzungsbedingungen (AGB) und Datenschutz.
// ENTWURF: Vor dem Start bitte von einer Juristin / einem Juristen prüfen lassen
// (z. B. über die WKO oder einen Online-Rechtstext-Dienst). Alles in [eckigen Klammern] ausfüllen.
import { SUPPORT_EMAIL } from './hilfe';
import { ANPROBE_BUNDLES, BOOSTER_STUFEN, BOOSTER_TAGE, euro, GRATIS_VERKAEUFERINNEN_PRO_WOCHE, PAKETE } from './preise';

/** Angaben zur Betreiberin (Sara, 21.12.2026). Einzelunternehmen mit Sitz in Deutschland. */
export const BETREIBERIN = {
  name: 'Sara Dalea',
  adresse: 'Münchener Straße 25B, 83395 Freilassing, Deutschland',
  email: SUPPORT_EMAIL,
  website: 'www.happily-reloved.com',
  ustId: 'DE452061428',
};

export type Abschnitt = { titel: string; text: string };

/** Stand von AGB und Datenschutzerklärung. Bei jeder wesentlichen Änderung erhöhen, dann fragt die App erneut nach Zustimmung. */
export const RECHTSTEXTE_FASSUNG = '2026-12-26';

export const IMPRESSUM: Abschnitt[] = [
  {
    titel: 'Angaben gemäß § 5 DDG',
    text: `${BETREIBERIN.name}\nMünchener Straße 25B\n83395 Freilassing\nDeutschland`,
  },
  { titel: 'Kontakt', text: `E-Mail: ${BETREIBERIN.email}` },
  { titel: 'Umsatzsteuer-Identifikationsnummer', text: `gemäß § 27a Umsatzsteuergesetz: ${BETREIBERIN.ustId}` },
  { titel: 'Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV', text: `Sara Dalea, ${BETREIBERIN.adresse}` },
  {
    titel: 'Verbraucherstreitbeilegung',
    text: 'Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.',
  },
  {
    titel: 'Inhalte von Nutzerinnen',
    text: `Anzeigen, Fotos und Nachrichten stammen von den Nutzerinnen selbst. Für deren Richtigkeit sind die jeweiligen Nutzerinnen verantwortlich. Wenn dir ein rechtswidriger Inhalt auffällt, melde ihn bitte direkt in der App („Anzeige melden“) oder per E-Mail an ${BETREIBERIN.email}.`,
  },
  {
    titel: 'Dienstleister unter „Tipps“',
    text: `Die Einträge stammen aus öffentlich zugänglichen Quellen wie Hochzeitsportalen und Branchenverzeichnissen. Für ihre Richtigkeit, Vollständigkeit und Aktualität übernehmen wir keine Gewähr; für Angebot, Preise und Leistungen ist der jeweilige Betrieb verantwortlich. Wenn du als Betrieb nicht aufgeführt werden möchtest oder etwas ändern willst, schreib uns, wir entfernen oder korrigieren den Eintrag umgehend. Zusätzlich besteht die Möglichkeit, den Eintrag über unsere Webseite selbst zu pflegen oder zu löschen. Besuche hierfür unsere Webseite: ${BETREIBERIN.website} oder schreibe uns eine Nachricht an: ${BETREIBERIN.email}`,
  },
];

export const AGB: Abschnitt[] = [
  { titel: '1. Worum es geht', text: `Happily Reloved ist ein Marktplatz, auf dem Privatpersonen gebrauchte Brautmode (Brautkleider, Brautschuhe, Schleier, Schmuck und Accessoires) anbieten und finden. Betreiberin ist ${BETREIBERIN.name}. Diese Bedingungen gelten für die Nutzung der App, die sich an Nutzerinnen in Deutschland, Österreich und der Schweiz richtet.` },
  { titel: '2. Wir vermitteln nur', text: 'Kaufverträge kommen ausschließlich zwischen Verkäuferin und Käuferin zustande. Wir sind nicht Vertragspartei, prüfen Artikel nicht auf Echtheit, Zustand oder Größe und wickeln derzeit keine Zahlungen zwischen Nutzerinnen ab. Absprachen im Chat, Treffen zur Anprobe oder Übergabe, Bezahlung und Versand vereinbart ihr selbst und in eigener Verantwortung. Wir nehmen daran nicht teil und lesen eure Chats nicht mit; gemeldete Inhalte prüfen wir. Wir prüfen auch nicht die Identität der Nutzerinnen und können nicht garantieren, dass Angaben im Profil, in Anzeigen oder im Chat stimmen. Für Treffen empfehlen wir einen öffentlichen oder neutralen Ort.' },
  { titel: '3. Dein Konto', text: 'Für Herzen, Nachrichten, Reservierungen und das Verkaufen brauchst du ein kostenloses Konto. Du musst mindestens 18 Jahre alt sein, richtige Angaben machen und dein Passwort geheim halten. Du kannst dein Konto jederzeit im Profil löschen.' },
  { titel: '4. Regeln für Anzeigen', text: 'Erlaubt ist nur gebrauchte Brautmode oder ungetragene Ware aus privatem Besitz, keine gewerbliche Neuware. Verboten sind Fälschungen, falsche Angaben, fremde Fotos ohne Erlaubnis sowie beleidigende, diskriminierende oder anstößige Inhalte. Nackte oder freizügige Fotos sind nicht erlaubt, auch nicht bei Unterwäsche und Lingerie. Solche Anzeigen und Fotos entfernen wir. Du bist für deine Anzeigen verantwortlich und versicherst, dass du den Artikel verkaufen darfst.' },
  { titel: '5. Miteinander', text: 'Bitte bleib freundlich und ehrlich. Belästigung, Spam und Betrugsversuche sind verboten. Über „Melden“ und „Blockieren“ kannst du Anzeigen und Personen melden bzw. blockieren. Melden mehrere Personen dieselbe Anzeige, wird sie automatisch ausgeblendet, bis wir sie geprüft haben. Wir können Inhalte entfernen und Konten sperren, wenn gegen diese Regeln verstoßen wird.' },
  {
    titel: '6. Preise',
    text: `Stöbern und Einstellen sind kostenlos. Im kostenlosen Basis-Paket kannst du pro Woche ${GRATIS_VERKAEUFERINNEN_PRO_WOCHE} Verkäuferinnen anschreiben. Premium kostet einmalig ${euro(PAKETE.premium.euro)} und enthält unbegrenzt viele Verkäuferinnen sowie ${PAKETE.premium.anproben} virtuelle Anproben. Gold kostet einmalig ${euro(PAKETE.gold.euro)} und enthält unbegrenzt viele Verkäuferinnen sowie ${PAKETE.gold.anproben} virtuelle Anproben. Beides ist kein Abo. Weitere Anproben gibt es als Pakete: ${ANPROBE_BUNDLES.map((b) => `${b.anzahl} für ${euro(b.euro)}`).join(', ')}. Ein Boost gilt ${BOOSTER_TAGE} Tage und kostet je nach Verkaufspreis des Artikels ${euro(BOOSTER_STUFEN[0].euro)} (bis ${BOOSTER_STUFEN[0].bisEuro} €), ${euro(BOOSTER_STUFEN[1].euro)} (bis ${BOOSTER_STUFEN[1].bisEuro} €) oder ${euro(BOOSTER_STUFEN[2].euro)} (darüber). Bezahlt wird über den App Store bzw. Google Play. Wir können unsere Preise jederzeit ändern. Für dich gilt immer der Preis, der dir beim Kauf angezeigt wird. Bereits gekaufte Pakete und Anproben behältst du.`,
  },
  { titel: '7. Rücktrittsrecht bei digitalen Leistungen', text: 'Premium, Gold, Anprobe-Pakete und Boost werden sofort nach dem Kauf freigeschaltet. Mit dem Kauf stimmst du ausdrücklich zu, dass wir vor Ablauf der Rücktrittsfrist beginnen, und nimmst zur Kenntnis, dass dein Rücktrittsrecht damit erlischt. Erstattungen richten sich nach den Regeln von Apple bzw. Google.' },
  { titel: '8. Haftung', text: 'Bilder der virtuellen Anprobe sind KI-generiert und zeigen nur ungefähr, wie ein Artikel aussehen könnte; Farben, Passform und Länge können abweichen. Für die virtuelle Anprobe darfst du nur Fotos von dir selbst hochladen oder Fotos anderer Personen, die ausdrücklich eingewilligt haben. Die Personen auf den Fotos müssen mindestens 18 Jahre alt und normal angezogen sein. Nackt- und Unterwäschefotos sowie freizügige Fotos sind verboten. Wir bemühen uns um einen zuverlässigen Betrieb, können aber keine ständige Verfügbarkeit garantieren. Für Inhalte von Nutzerinnen, Nachrichten im Chat, Treffen (zum Beispiel zur Anprobe oder Übergabe) und Geschäfte zwischen Nutzerinnen haften wir nicht, soweit gesetzlich zulässig. Das gilt insbesondere für das Verhalten anderer Nutzerinnen, etwa falsche Angaben oder Adressen, falsche Identitäten (Fake-Profile), nicht eingehaltene Termine oder Vorfälle bei Treffen. Die Einträge unter „Tipps“ stammen aus öffentlich zugänglichen Quellen wie Hochzeitsportalen und Branchenverzeichnissen. Für ihre Richtigkeit, Vollständigkeit und Aktualität übernehmen wir keine Gewähr. Für Angebot, Preise und Leistungen ist der jeweilige Betrieb selbst verantwortlich. Gemeldete Fehler korrigieren wir umgehend. Die Haftung für Vorsatz und grobe Fahrlässigkeit, für Schäden aus der Verletzung von Leben, Körper oder Gesundheit sowie nach zwingenden gesetzlichen Vorschriften bleibt unberührt.' },
  { titel: '9. Partnerbereich für Dienstleister', text: 'Dienstleister können ihren Eintrag unter „Tipps“ auf unserer Webseite kostenlos selbst pflegen. Wer das tut, versichert, für den Betrieb handeln zu dürfen, und ist für die eigenen Texte und Fotos verantwortlich. Der Betrieb braucht die Rechte an den Fotos und die Zustimmung erkennbarer Personen und erlaubt uns, die Inhalte kostenlos in der App und auf unserer Webseite zu zeigen, solange der Eintrag besteht. Wir prüfen neue Inhalte, bevor sie erscheinen, und können sie ablehnen oder entfernen. Einen Anspruch auf einen Eintrag oder einen bestimmten Platz gibt es nicht. Der Betrieb kann den Eintrag jederzeit selbst entfernen.' },
  { titel: '10. Fotosuche', text: 'Die Treffer der Fotosuche sind automatisch berechnete Vorschläge. Wir garantieren nicht, dass sie deinem Foto ähnlich sehen oder dass alle passenden Artikel erscheinen. Bitte nutze nur Fotos, die du verwenden darfst.' },
  { titel: '11. Änderungen und Recht', text: 'Wir können diese Bedingungen mit Ankündigung in der App ändern. Es gilt deutsches Recht.' },
  { titel: '12. Kontakt', text: `Fragen und Beschwerden: ${BETREIBERIN.email}` },
];

export const DATENSCHUTZ: Abschnitt[] = [
  { titel: 'Wer ist verantwortlich?', text: `${BETREIBERIN.name}\nMünchener Straße 25B\n83395 Freilassing\nDeutschland\nE-Mail: ${BETREIBERIN.email}` },
  { titel: 'Konto', text: 'Name und E-Mail-Adresse brauchen wir, um dein Konto zu führen (Vertragserfüllung, Art. 6 Abs. 1 lit. b DSGVO). Dein Passwort wird nur verschlüsselt gespeichert. Meldest du dich mit Apple an, bestätigt Apple deine Identität und gibt uns eine Kennung, deinen Vornamen (nur beim ersten Mal) und deine E-Mail-Adresse oder, wenn du das wählst, eine anonyme Weiterleitungsadresse von Apple. Ein Passwort speichern wir dann nicht.' },
  { titel: 'Profilbild', text: 'Ein Profilbild ist freiwillig. Wählst du eines, speichern wir es bei Supabase in Frankfurt, und andere Nutzerinnen sehen es neben deinem Namen, zum Beispiel bei deinen Anzeigen und im Chat (Einwilligung, Art. 6 Abs. 1 lit. a DSGVO). Auf deine Fotos greift die App nur zu, wenn du das einmal erlaubt hast, und nur auf das Foto, das du auswählst. Du kannst das Bild jederzeit im Profil ändern oder entfernen; dann löschen wir es.' },
  { titel: 'Anzeigen und Fotos', text: 'Anzeigen mit Fotos, Beschreibung, Preis und Stadt sind für alle Nutzerinnen sichtbar, auch ohne Konto. Bitte zeig auf Fotos keine Gesichter oder persönlichen Daten, die du nicht teilen möchtest.' },
  { titel: 'Herzen und Nachrichten', text: 'Wenn du einen Artikel favorisierst, sieht die Verkäuferin deinen Vornamen. Nachrichten, Preisvorschläge und Reservierungen sehen nur die beiden Beteiligten.' },
  { titel: 'Standort', text: 'Deinen Standort fragen wir nur mit deiner Zustimmung ab (Art. 6 Abs. 1 lit. a DSGVO). Er bleibt auf deinem Handy und wird nur benutzt, um Entfernungen zu berechnen. Wir speichern ihn nicht. Alternativ kannst du deine Stadt selbst wählen.' },
  { titel: 'Melden und Blockieren', text: 'Meldungen speichern wir, um Missbrauch zu prüfen und die Plattform sicher zu halten (berechtigtes Interesse, Art. 6 Abs. 1 lit. f DSGVO). Die gemeldete Person erfährt nicht, wer gemeldet hat.' },
  {
    titel: 'Virtuelle Anprobe',
    text: 'Wenn du die virtuelle Anprobe nutzt, verarbeiten wir dein Foto und das Foto des gewählten Artikels, um ein Bild zu erzeugen, das dich mit dem Artikel zeigt (Vertragserfüllung, Art. 6 Abs. 1 lit. b DSGVO). Dafür schicken wir beide Fotos an unseren Dienstleister FASHN LTD., London, Vereinigtes Königreich, der das Bild mit KI erzeugt. Für das Vereinigte Königreich gibt es einen Angemessenheitsbeschluss der EU-Kommission. FASHN setzt eigene Unterauftragnehmer ein, darunter Anbieter in den USA und in Asien. Die Übermittlung ist über den Vertrag zur Auftragsverarbeitung mit FASHN und die EU-Standardvertragsklauseln abgesichert. Dein Foto wird weder bei uns gespeichert noch veröffentlicht. FASHN löscht es nach der Anfrage, das fertige Bild spätestens nach 60 Minuten, und nutzt die Fotos nicht zum Trainieren der KI. Wir speichern nur, wann du eine Anprobe gemacht hast und welchen Artikel, um dein Guthaben zu führen.',
  },
  { titel: 'Partnerbereich für Dienstleister', text: 'Pflegt ein Betrieb seinen Eintrag selbst, speichern wir die E-Mail-Adresse des Kontos, die Verbindung zum Eintrag, eingereichte Texte und Fotos, den Zeitpunkt der bestätigten Bildrechte und Anfragen an uns (Vertragserfüllung, Art. 6 Abs. 1 lit. b DSGVO). Freigegebene Texte und Fotos sind in der App öffentlich sichtbar. Beim Hochladen verkleinern wir Fotos und entfernen dabei versteckte Angaben wie den Aufnahmeort. Entfernt der Betrieb seinen Eintrag oder löscht er sein Konto, löschen wir seine Fotos und Texte.' },
  { titel: 'Fotosuche', text: 'Wenn du in der Fotosuche ein Foto auswählst oder aufnimmst, wird es nur auf deinem Handy ausgewertet, um ähnliche Anzeigen zu finden. Wir laden es nicht hoch, speichern es nicht und geben es an niemanden weiter. Auf deine Fotos und die Kamera greift die App nur mit deiner Erlaubnis zu. Damit andere deine Anzeigen über die Fotosuche finden, berechnet dein Handy aus den ersten drei Fotos jeder Anzeige eine kurze Zahlenreihe, die Form, Farbe und Stil beschreibt. Sie wird mit der Anzeige gespeichert und mit ihr gelöscht (Vertragserfüllung, Art. 6 Abs. 1 lit. b DSGVO). Gesichter werden dabei nicht erkannt oder zugeordnet.' },
  { titel: 'Dienstleister, die uns helfen', text: 'Unsere Datenbank, Anmeldung und Foto-Speicher laufen bei Supabase auf Servern in Frankfurt (EU). Käufe wickeln Apple bzw. Google ab. Die virtuelle Anprobe erzeugt FASHN (siehe oben). Die Karte nutzt den Kartendienst deines Handys. Mit allen bestehen die nötigen Verträge zur Auftragsverarbeitung.' },
  { titel: 'Wie lange wir Daten speichern', text: 'Solange dein Konto besteht. Löschst du dein Konto, entfernen wir Profil, Profilbild, Anzeigen mit Fotos, Herzen und Nachrichten, außer wir müssen etwas gesetzlich aufbewahren (z. B. Rechnungen).' },
  { titel: 'Deine Rechte', text: `Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung, Datenübertragbarkeit und Widerspruch sowie auf Widerruf einer Einwilligung. Schreib uns an ${BETREIBERIN.email}. Du kannst dich außerdem bei einer Datenschutz-Aufsichtsbehörde beschweren.` },
];

// Lizenzhinweise: Schriften, Symbole, Bilder und verwendete Software-Pakete
export const LIZENZEN: Abschnitt[] = [
  {
    titel: 'Schriften',
    text: 'Cormorant Garamond (Christian Thalmann, Catharsis Fonts) und Inter (Rasmus Andersson) stehen unter der SIL Open Font License 1.1 (OFL). Sie dürfen frei genutzt, auch in Apps eingebettet und weitergegeben werden. Eingebunden über die Pakete @expo-google-fonts (MIT-Lizenz). Lizenztext: openfontlicense.org',
  },
  {
    titel: 'Logo, Symbole und Zeichnungen',
    text: 'Das Logo, das App-Symbol, die Strich-Symbole und die Artikel-Zeichnungen wurden eigens für Happily Reloved gestaltet.',
  },
  {
    titel: 'Bilder',
    text: 'Die Bilder im Erklär-Clip zur virtuellen Anprobe sind KI-generiert und zeigen keine echte Person. Fotos in Anzeigen stammen von den jeweiligen Nutzerinnen.',
  },
  {
    titel: 'Karten',
    text: 'Karten zeigt der Kartendienst deines Handys (Apple Karten bzw. Google Maps) mit den Hinweisen des jeweiligen Anbieters direkt in der Karte.',
  },
  {
    titel: 'Fotosuche',
    text: 'Die Fotosuche nutzt das KI-Modell TinyCLIP (ViT-40M-32, Microsoft), das auf deinem Handy läuft. Wir haben es für die App verkleinert. Lizenz:\n\nMIT License Copyright (c) Microsoft Corporation.\n\nPermission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE\n\n======================================================================================= MIT license ======================================================================================= - [CLIP](https://github.com/openai/CLIP) - [CoFi](https://github.com/princeton-nlp/CoFiPruning) - [OpenCLIP](https://github.com/mlfoundations/open_clip)\n\n======================================================================================= BSD-style license ======================================================================================= - [PyTorch](https://github.com/pytorch/pytorch)',
  },
  {
    titel: 'Software',
    text: 'Die App nutzt freie Software, unter anderem React und React Native (Meta Platforms, MIT), Expo mit Expo Router und weiteren Expo-Modulen (650 Industries, MIT), Supabase JS (Supabase, MIT), react-native-maps, react-native-svg, react-native-screens, react-native-safe-area-context, react-native-view-shot, react-native-webview, react-native-url-polyfill und AsyncStorage (jeweils MIT). Weitere kleine Hilfspakete stehen unter MIT-, BSD-, ISC- oder Apache-2.0-Lizenz.\n\nMIT-Lizenz (Kurzfassung): Die Software darf kostenlos genutzt, verändert und weitergegeben werden, solange der Urheberrechtshinweis und der Lizenztext erhalten bleiben. Sie wird ohne Gewähr bereitgestellt. Die vollständigen Lizenztexte findest du in den Quellen der jeweiligen Projekte, zum Beispiel auf github.com oder npmjs.com.',
  },
];
