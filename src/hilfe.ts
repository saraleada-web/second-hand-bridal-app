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
    antwort: 'Nichts. Das Einstellen deiner Artikel ist kostenlos. Wenn du möchtest, kannst du einen Artikel boosten: Er steht dann 7 Tage lang weiter oben und bekommt das Etikett „🚀 Boost“. Der Preis richtet sich nach deinem Verkaufspreis: bis 200 € kostet ein Boost 2,99 €, bis 800 € 4,99 € und darüber 7,99 €. Beim Einstellen siehst du direkt den Preis, der für deinen Artikel gilt.',
  },
  {
    frage: 'Was kostet das Stöbern und Kaufen?',
    antwort: 'Stöbern ist kostenlos. Mit dem kostenlosen Basis-Paket kannst du pro Woche zwei Verkäuferinnen anschreiben, so viele Nachrichten du möchtest, auch zu mehreren ihrer Artikel. Du kannst ihnen auch einen Preis vorschlagen oder eine Reservierung anfragen. Möchtest du in derselben Woche weitere Verkäuferinnen anschreiben, holst du dir Premium oder Gold.',
  },
  {
    frage: 'Was sind Premium und Gold?',
    antwort: 'Beides zahlst du nur einmal, ohne Abo. Damit schreibst du so viele Verkäuferinnen an, wie du möchtest, und bekommst Anproben für die virtuelle Anprobe dazu: Du probierst Brautkleider, Schuhe und Schmuck auf einem Foto von dir an. Premium kostet 2,99 € und enthält 10 Anproben, Gold kostet 4,99 € und enthält 20 Anproben. Sind deine Anproben aufgebraucht, holst du dir einfach ein Paket: 10 Anproben für 1,99 €, 20 für 3,49 €, 50 für 7,99 € oder 100 für 14,99 €.',
  },
  {
    frage: 'Wie funktioniert die virtuelle Anprobe?',
    antwort: 'Lade ein Foto von dir hoch, am besten von vorne bei gutem Licht und ganz normal angezogen. Dann wählst du ein Brautkleid, Schuhe oder Schmuck aus und tippst auf „Anprobieren“. Nach etwa einer halben bis ganzen Minute siehst du ein KI-Bild von dir mit dem Artikel. Jede Anprobe verbraucht eine aus deinem Guthaben. Klappt sie nicht, bekommst du sie zurück. Dein Foto wird nicht gespeichert und nirgends gezeigt. Unterwäsche und Lingerie kann man nicht anprobieren. Erlaubt sind nur Fotos von dir selbst oder von Erwachsenen, die zugestimmt haben, und keine Nackt- oder Unterwäschefotos.',
  },
  {
    frage: 'Wie funktioniert die Fotosuche?',
    antwort: 'Damit suchst du mit einem Foto statt mit Wörtern. Tippe auf der Startseite auf „Fotosuche“ und wähle ein Foto von einem Kleid, Schuhen, einem Schleier oder Schmuck, wie du es dir vorstellst. Du siehst dann Artikel in deinem Umkreis, die ähnlich aussehen. Das ist kostenlos, und dein Foto bleibt auf deinem Handy.',
  },
  {
    frage: 'Wie funktioniert die engere Auswahl?',
    antwort: 'Lege deine Lieblingskleider in die Mappe „Engere Auswahl“ und teile den Link mit deinen Brautjungfern, deiner Familie und deinen Freunden. Sie können abstimmen, auch ohne die App.',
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
