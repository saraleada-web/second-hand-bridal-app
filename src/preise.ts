// Preise und Freemium-Regeln an EINER Stelle. Hier ändern, dann gilt es überall in der App.

/** So viele Tage ist das Einstellen kostenlos */
export const GRATIS_TAGE = 7;
/** Danach: Gebühr pro Jahr in Euro */
export const JAHRESGEBUEHR_EURO = 2.99;
/** Die Jahresgebühr gilt pro Konto (Sara, 18.12.), egal wie viele Artikel */
export const GEBUEHR_GILT_PRO: 'Konto' | 'Artikel' = 'Konto';

/** Start-Aktion: in diesen Städten stellen die ersten Verkäuferinnen eine Zeit lang gratis ein */
export const START_AKTION = {
  staedte: ['Wien', 'Graz', 'Linz', 'Salzburg', 'Innsbruck'],
  /** so viele Verkäuferinnen je Stadt */
  plaetzeJeStadt: 70,
  /** so viele Monate gratis */
  monate: 3,
  /** Codes, die man vor dem Bezahlen eingeben kann (einer je Stadt, Groß-/Kleinschreibung egal).
   *  Ob noch einer der 70 Plätze frei ist, prüft später der Server. */
  codes: { WIEN70: 'Wien', GRAZ70: 'Graz', LINZ70: 'Linz', SALZBURG70: 'Salzburg', INNSBRUCK70: 'Innsbruck' } as Record<string, string>,
};

/** Prüft einen Aktionscode. Gibt die Stadt zurück oder null, wenn der Code nicht gilt. */
export function aktionscodePruefen(code: string): string | null {
  return START_AKTION.codes[code.trim().toUpperCase()] ?? null;
}

/** Booster: Preis in Euro pro Artikel, je Kategorie (egal wie teuer der Artikel ist) */
export const BOOSTER_EURO_BRAUTKLEID = 4.99;
export const BOOSTER_EURO_SONST = 2.99;
export function boosterPreis(kategorie: string): number {
  return kategorie === 'Brautkleid' ? BOOSTER_EURO_BRAUTKLEID : BOOSTER_EURO_SONST;
}
/** Booster: so viele Tage steht der Artikel weiter oben */
export const BOOSTER_TAGE = 10;

/** 2.99 → "2,99 €" */
export function euro(betrag: number): string {
  return betrag.toFixed(2).replace('.', ',') + ' €';
}

/** Booster für Dienstleister-Anzeigen (Tipps): gleiche Wirkung wie bei Artikeln (oben + „🚀 Boost“).
 *  Preis und Dauer legt Sara noch fest; Buchen kommt mit dem Dienstleister-Konto. */
export const BOOSTER_DIENSTLEISTER: { euro: number | null; tage: number | null } = { euro: null, tage: null };
