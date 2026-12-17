// Größen-Umrechnung für Damen-Konfektionsgrößen (Brautkleider).
//
// Idee: Wir speichern jede Größe intern als deutsche Größe (DE).
// Alle anderen Systeme ergeben sich durch einen festen Abstand:
//   FR = DE + 2, IT = DE + 4, UK = DE - 28, US = DE - 30
// Beispiel: DE 38 = FR 40 = IT 42 = UK 10 = US 8

export const GROESSENSYSTEME = ['DE', 'FR', 'IT', 'UK', 'US'] as const;
export type Groessensystem = (typeof GROESSENSYSTEME)[number];

const ABSTAND_ZU_DE: Record<Groessensystem, number> = {
  DE: 0,
  FR: 2,
  IT: 4,
  UK: -28,
  US: -30,
};

// Alle deutschen Größen, die wir in der App anbieten.
export const DE_GROESSEN = [32, 34, 36, 38, 40, 42, 44, 46, 48];

/** Rechnet eine Größe aus einem beliebigen System in die deutsche Größe um. */
export function zuDE(groesse: number, system: Groessensystem): number {
  return groesse - ABSTAND_ZU_DE[system];
}

/** Rechnet eine deutsche Größe in ein anderes System um. */
export function vonDE(deGroesse: number, ziel: Groessensystem): number {
  return deGroesse + ABSTAND_ZU_DE[ziel];
}

/** Gibt eine Größe in allen Systemen zurück, z. B. für die Artikel-Detailseite. */
export function inAllenSystemen(groesse: number, system: Groessensystem) {
  const de = zuDE(groesse, system);
  return GROESSENSYSTEME.map((s) => ({ system: s, groesse: vonDE(de, s) }));
}
