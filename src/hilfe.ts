// Hilfe & Konto: Support-Adresse und FAQ. Hier einfach Fragen und Antworten ergänzen oder ändern.

/** Hierhin gehen Support-Anfragen. PLATZHALTER (Sara 19.12.): durch die echte E-Mail ersetzen, sobald es sie gibt. */
export const SUPPORT_EMAIL = 'info@happily-reloved.com';

export const SUPPORT_THEMEN = ['Frage zu einem Artikel', 'Problem beim Verkaufen', 'Zahlung & Premium', 'Konto & Anmeldung', 'Etwas melden', 'Sonstiges'] as const;

export const FAQ: { frage: string; antwort: string }[] = [
  {
    frage: 'Was ist Happily Reloved?',
    antwort: 'Ein Marktplatz nur für Second-Hand-Brautmode: Brautkleider, Schuhe, Schleier, Schmuck und Accessoires, die schon einmal getragen oder nie getragen wurden.',
  },
  {
    frage: 'Was kostet das Verkaufen?',
    antwort: 'Nichts. Das Einstellen deiner Artikel ist kostenlos. Wenn du möchtest, kannst du einen Artikel boosten: Er steht dann 7 Tage lang weiter oben und bekommt das Etikett „🚀 Boost“. Ein Boost kostet 2,99 € pro Artikel, egal ob Brautkleid, Schuhe oder Accessoire.',
  },
  {
    frage: 'Was kostet das Stöbern und Kaufen?',
    antwort: 'Stöbern ist kostenlos. Pro Woche kannst du eine Verkäuferin kostenlos anschreiben, so viele Nachrichten du möchtest, auch zu mehreren ihrer Artikel. Du kannst ihr auch einen Preis vorschlagen oder eine Reservierung anfragen. Wenn du in derselben Woche weitere Verkäuferinnen anschreiben möchtest, schaltest du Premium frei.',
  },
  {
    frage: 'Was ist Premium?',
    antwort: 'Premium kostet einmalig 1,99 €, ohne Abo. Damit schreibst du so viele Verkäuferinnen an, wie du möchtest, und kannst die virtuelle Anprobe nutzen: Du probierst Brautkleider, Schuhe, Schleier und Schmuck auf einem Foto von dir an, bis zu 10 Anproben pro Tag.',
  },
  {
    frage: 'Wie funktioniert die engere Auswahl?',
    antwort: 'Lege deine Lieblingskleider in die Mappe „Engere Auswahl“ und teile den Link mit deinen Bridesmaids, deiner Familie und deinen Freunden. Sie können abstimmen, auch ohne die App.',
  },
  {
    frage: 'Kann ich einen Preis vorschlagen?',
    antwort: 'Ja. Tippe bei einem Artikel auf „Preis vorschlagen“. Die Verkäuferin kann dein Angebot im Chat annehmen oder ablehnen.',
  },
  {
    frage: 'Wie lösche ich mein Konto?',
    antwort: 'Im Profil ganz unten unter „Konto löschen“. Dabei werden deine Anzeigen, Mappen und Nachrichten entfernt.',
  },
];
