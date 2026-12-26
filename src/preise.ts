// Preise und Freemium-Regeln an EINER Stelle. Hier ändern, dann gilt es überall in der App.
// Achtung: Boost-Stufen, Anproben je Paket und die Wochenregel stehen auch auf dem Server (supabase/08_absicherung.sql).
// Stand: Sara, 26.12.2026 (neue Preise für Premium, Gold und Anprobe-Pakete; Boost nach Artikelpreis gestaffelt, unverändert)

// ── Verkäuferinnen ──
// Verkaufen (Einstellen) ist grundsätzlich kostenlos.

/** Booster: so viele Tage steht der Artikel weiter oben */
export const BOOSTER_TAGE = 7;
/** Booster-Preis nach Verkaufspreis des Artikels: bis 200 €, bis 800 €, darüber */
export const BOOSTER_STUFEN: { bisEuro: number; euro: number }[] = [
  { bisEuro: 200, euro: 2.99 },
  { bisEuro: 800, euro: 4.99 },
  { bisEuro: Infinity, euro: 7.99 },
];
/** Boost-Preis, der für diesen Artikelpreis gilt */
export function boosterPreis(artikelPreis: number): number {
  return (BOOSTER_STUFEN.find((s) => artikelPreis <= s.bisEuro) ?? BOOSTER_STUFEN[BOOSTER_STUFEN.length - 1]).euro;
}

/** Name dieser Boost-Stufe auf dem Server (supabase/08_absicherung.sql) */
export function boosterProdukt(artikelPreis: number): 'boost_200' | 'boost_800' | 'boost_max' {
  return artikelPreis <= 200 ? 'boost_200' : artikelPreis <= 800 ? 'boost_800' : 'boost_max';
}

// ── Käuferinnen ──
// Stöbern ist kostenlos.

/** Basis (gratis): so viele verschiedene Verkäuferinnen pro Woche anschreiben.
 *  Mit ihnen darf man dann beliebig viele Nachrichten schreiben. */
export const GRATIS_VERKAEUFERINNEN_PRO_WOCHE = 2;

export type Plan = 'basis' | 'premium' | 'gold';
/** Einmalige Pakete (kein Abo): unbegrenzt Nachrichten + Anproben als Startguthaben */
export const PAKETE: Record<Exclude<Plan, 'basis'>, { name: string; zeichen: string; euro: number; anproben: number }> = {
  premium: { name: 'Premium', zeichen: '✨', euro: 2.99, anproben: 10 },
  gold: { name: 'Gold', zeichen: '👑', euro: 4.99, anproben: 20 },
};
/** Weitere Anproben, wenn das Guthaben aufgebraucht ist */
export const ANPROBE_BUNDLES: { anzahl: number; euro: number }[] = [
  { anzahl: 10, euro: 1.99 },
  { anzahl: 20, euro: 3.49 },
  { anzahl: 50, euro: 7.99 },
  { anzahl: 100, euro: 14.99 },
];

/** 2.99 → "2,99 €" */
export function euro(betrag: number): string {
  return betrag.toFixed(2).replace('.', ',') + ' €';
}
