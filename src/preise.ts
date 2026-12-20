// Preise und Freemium-Regeln an EINER Stelle. Hier ändern, dann gilt es überall in der App.
// Stand: Sara, 20.12.2026

// ── Verkäuferinnen ──
// Verkaufen (Einstellen) ist grundsätzlich kostenlos.

/** Booster: gleicher Preis für jeden Artikel (Brautkleid, Schuhe, Schleier ...) */
export const BOOSTER_EURO = 2.99;
/** Booster: so viele Tage steht der Artikel weiter oben */
export const BOOSTER_TAGE = 7;
export function boosterPreis(_kategorie?: string): number {
  return BOOSTER_EURO;
}

// ── Käuferinnen ──
// Stöbern ist kostenlos.

/** Ohne Premium: zu so vielen verschiedenen Artikeln pro Woche eine Verkäuferin anschreiben */
export const GRATIS_ARTIKEL_PRO_WOCHE = 1;
/** Premium: einmalige Gebühr (kein Abo). Schaltet unbegrenzt Nachrichten und die virtuelle Anprobe frei. */
export const PREMIUM_EURO = 2.99;

/** 2.99 → "2,99 €" */
export function euro(betrag: number): string {
  return betrag.toFixed(2).replace('.', ',') + ' €';
}
