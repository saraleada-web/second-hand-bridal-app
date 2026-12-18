// Name der App. Nur hier ändern.
export const APP_NAME = 'Happily Reloved';

// Farben und Abstände der App an einer Stelle.
// Wenn wir den Look ändern wollen, reicht eine Änderung hier.
export const farben = {
  hintergrund: '#FBF8F4',
  weiss: '#FFFFFF',
  text: '#2A2326',
  grau: '#6B5F63',
  bordeaux: '#B94C72', // mittleres Pink (früher Bordeaux #5C1F33), Name bleibt gleich
  bordeauxHell: '#F9E9EF',
  gold: '#A8844F',
  goldHell: '#F5EFE6',
  salbei: '#4F6B5D',
  salbeiHell: '#EAF0EC',
  salbeiText: '#3E5649',
  linie: '#E8E0E2',
  flaeche: '#F1ECEE',
  warnung: '#A8432A',
};

export const MAX_UMKREIS_KM = 1000; // weiter als das geht der Regler nicht
export const STANDARD_UMKREIS_KM = 150; // Startwert, bis die Nutzerin etwas anderes wählt

// Schriften aus dem Logo: Cormorant Garamond für Überschriften.
// Die Dateien werden in src/app/_layout.tsx geladen.
export const schrift = {
  titel: 'CormorantGaramond_600SemiBold',
  logo: 'CormorantGaramond_500Medium',
  text: 'Inter_400Regular',
  textMittel: 'Inter_500Medium',
};

/** Platz unten, damit die schwebende Leiste keinen Inhalt verdeckt. */
export const PLATZ_FUER_LEISTE = 120;
