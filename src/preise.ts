// Preise und Freemium-Regeln an EINER Stelle. Hier ändern, dann gilt es überall in der App.

/** So viele Tage ist das Einstellen kostenlos */
export const GRATIS_TAGE = 7;
/** Danach: Gebühr pro Jahr in Euro */
export const JAHRESGEBUEHR_EURO = 2.99;
/** Wofür gilt die Jahresgebühr? (noch mit Sara zu klären, Annahme: pro Konto) */
export const GEBUEHR_GILT_PRO: 'Konto' | 'Artikel' = 'Konto';

/** Booster: Preis in Euro, egal wie teuer der Artikel ist */
export const BOOSTER_EURO = 4.99;
/** Booster: so viele Tage steht der Artikel weiter oben */
export const BOOSTER_TAGE = 10;

/** 2.99 → "2,99 €" */
export function euro(betrag: number): string {
  return betrag.toFixed(2).replace('.', ',') + ' €';
}
