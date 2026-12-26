// Beispieldaten, bis wir in Schritt 3 eine echte Datenbank (Supabase) anschließen.

export const KATEGORIEN = ['Brautkleid', 'Brautschuhe', 'Schleier', 'Schmuck', 'Accessoires'] as const;
export type Kategorie = (typeof KATEGORIEN)[number];

// "Einmal getragen" gibt es nicht: Bei Brautkleidern ist das selbstverständlich.
export const ZUSTAENDE = ['Neu mit Etikett', 'Neu ohne Etikett', 'Sehr gut', 'Gut', 'Zufriedenstellend'] as const;
export type Zustand = (typeof ZUSTAENDE)[number];

// Merkmale nur für Brautkleider
export const UMFAENGE = ['Nur das Kleid', 'Ganzes Set'] as const;
export type Umfang = (typeof UMFAENGE)[number];

export const SCHNITTE = [
  'A-Linie', 'Prinzessinnenkleid', 'Meerjungfrau (Mermaid)', 'Fit and Flare', 'Boho-Kleid',
  'Etui / gerade geschnitten', 'Empire-Kleid', 'Vintage-Kleid', 'Standesamtkleid',
] as const;
export type Schnitt = (typeof SCHNITTE)[number];

export const STILE = ['Clean Chic', 'Romantisch', 'Glamour', 'Modern und schlicht', 'Luxuriös / Old Money', 'Figurbetont', 'Dirndl Hochzeitskleid', 'Kurzes Brautkleid'] as const;
export type Stil = (typeof STILE)[number];

export const EXTRAS = ['Mit Schleppe', 'Ohne Schleppe', 'Spitze', 'Glitzer', 'Perlen', 'Schleifen', 'Blüten oder 3D-Stickerei'] as const;
export type Extra = (typeof EXTRAS)[number];

// Set: Was gehört außer dem Kleid noch dazu? Jedes Teil hat eigene Fotos.
export const SET_TEILE = [
  'Schleier', 'Brautschuhe', 'Schmuck', 'Haarschmuck', 'Reifrock / Petticoat', 'Handschuhe', 'Brautjacke / Bolero', 'Tasche', 'Sonstiges',
] as const;
export type SetTeilArt = (typeof SET_TEILE)[number];
export type SetTeil = { teil: SetTeilArt; beschreibung?: string; fotos: string[] };
/** Welche Zeichnung passt zu einem Set-Teil, solange es kein Foto gibt */
export function setTeilKategorie(t: SetTeilArt): Kategorie {
  if (t === 'Schleier') return 'Schleier';
  if (t === 'Brautschuhe') return 'Brautschuhe';
  if (t === 'Schmuck') return 'Schmuck';
  return 'Accessoires';
}

export type KleidMerkmale = { umfang: Umfang; schnitt: Schnitt; stile: Stil[]; extras: Extra[] };

// Farbe: gleiche Liste für Brautkleider und Brautschuhe
export const FARBTOENE = [
  'Weiß', 'Ivory / Elfenbein', 'Creme', 'Champagner', 'Nude', 'Beige',
  'Roségold', 'Gold', 'Silber', 'Rosé', 'Schwarz', 'Bunt',
] as const;
export type Farbton = (typeof FARBTOENE)[number];

// Merkmale nur für Brautschuhe
export const SCHUH_MODELLE = [
  'Pumps', 'Sandalen', 'High Heels', 'Slingpumps', 'Ballerinas', 'Sneaker',
  'Brautstiefeletten', 'Mules', 'Peep-Toe', 'Flache Brautschuhe',
] as const;
export const ABSATZHOEHEN = ['Flach (0–2 cm)', 'Niedrig (2–4 cm)', 'Mittel (4–6 cm)', 'Hoch (6–8 cm)', 'Sehr hoch (ab 8 cm)'] as const;
export const SCHUH_MATERIALIEN = ['Satin', 'Leder', 'Veloursleder', 'Kunstleder', 'Spitze', 'Mesh / Netzstoff', 'Samt', 'Textil', 'Glitzerstoff'] as const;
export const ABSATZFORMEN = ['Blockabsatz', 'Stiletto', 'Kitten Heel', 'Keilabsatz', 'Plateau', 'Flach'] as const;
export const PASSFORMEN = ['Schmal', 'Normal', 'Weit', 'Extraweit'] as const;
export const SCHUHSPITZEN = ['Spitz', 'Rund', 'Eckig', 'Offen', 'Peep-Toe'] as const;
export const VERZIERUNGEN = [
  'Perlen', 'Strass', 'Spitze', 'Glitzer', 'Schleifen', 'Blumen', 'Applikationen', 'Schmucksteine', 'Federn', 'Schlicht / ohne Verzierung',
] as const;
/** EU-Schuhgrößen in halben Schritten */
export const SCHUHGROESSEN = [35, 35.5, 36, 36.5, 37, 37.5, 38, 38.5, 39, 39.5, 40, 40.5, 41, 41.5, 42, 42.5, 43];

export type SchuhMerkmale = {
  groesseEU: number;
  modell: (typeof SCHUH_MODELLE)[number];
  absatzhoehe: (typeof ABSATZHOEHEN)[number];
  materialien: (typeof SCHUH_MATERIALIEN)[number][];
  absatzform: (typeof ABSATZFORMEN)[number];
  passform: (typeof PASSFORMEN)[number];
  spitze: (typeof SCHUHSPITZEN)[number];
  verzierungen: (typeof VERZIERUNGEN)[number][];
  stile: (typeof SCHLEIER_STILE)[number][];
};

export function schuhGroesseText(g: number) {
  return 'EU ' + String(g).replace('.', ',');
}

// Merkmale für Schmuck und Accessoires (ohne Größe)
export const SCHMUCK_UMFAENGE = ['Einzelstück', 'Set'] as const;
export const SCHMUCK_ARTEN_GRUPPEN = [
  { gruppe: 'Halsschmuck', arten: ['Halsketten', 'Colliers', 'Choker', 'Y-Ketten', 'Anhänger'] },
  { gruppe: 'Ohrschmuck', arten: ['Ohrstecker', 'Ohrhänger', 'Creolen', 'Ohrclips'] },
  { gruppe: 'Armschmuck', arten: ['Armbänder', 'Armreifen', 'Armkettchen'] },
  { gruppe: 'Weitere Schmuckstücke', arten: ['Fußkettchen', 'Broschen'] },
] as const;
export const ACCESSOIRE_ARTEN = [
  'Diadem / Tiara', 'Haarreif', 'Haarkamm', 'Haarnadeln', 'Haarspangen', 'Haarkette', 'Einzelne Blüten', 'Schleierbefestigung',
  'Brautjacken', 'Brauttaschen', 'Brautunterwäsche & Lingerie', 'Diverses',
] as const;
export const SCHMUCK_FARBEN = [
  'Silber', 'Gold', 'Roségold', 'Weißgold-Optik', 'Perlmutt', 'Weiß', 'Ivory / Elfenbein', 'Champagner', 'Rosé', 'Kristall', 'Mehrfarbig',
] as const;
export const SCHMUCK_MATERIALIEN = [
  'Edelstahl', 'Sterling Silber 925', 'Vergoldetes Silber', 'Gold', 'Messing', 'Zinklegierung', 'Perlen', 'Süßwasserperlen',
  'Kristall', 'Zirkonia', 'Strass', 'Acryl', 'Steine', 'Resin',
] as const;
export const SCHMUCK_STILE = [
  'Klassisch', 'Elegant', 'Romantisch', 'Modern', 'Minimalistisch', 'Vintage', 'Boho', 'Glamourös', 'Verspielt', 'Extravagant', 'Floral / Blumen',
] as const;
export type SchmuckArt = (typeof SCHMUCK_ARTEN_GRUPPEN)[number]['arten'][number] | (typeof ACCESSOIRE_ARTEN)[number];

export type SchmuckMerkmale = {
  umfang: (typeof SCHMUCK_UMFAENGE)[number];
  art: SchmuckArt;
  farben: (typeof SCHMUCK_FARBEN)[number][];
  materialien: (typeof SCHMUCK_MATERIALIEN)[number][];
  stile: (typeof SCHMUCK_STILE)[number][];
};

// Merkmale nur für Schleier
export const SCHLEIER_LAENGEN = [
  'Birdcage / Netzschleier', 'Schulterlang', 'Ellenbogenlang', 'Fingerspitzenlang', 'Kapellenlang', 'Kathedralenlang',
] as const;
export const SCHLEIER_FORMEN = [
  'Klassischer Schleier', 'Rund geschnittener Schleier', 'Ovaler Schleier', 'Gerade geschnittener Schleier',
  'Mantilla-Schleier', 'Blusher (Gesichtsschleier)', 'Zweilagiger Schleier', 'Mehrlagiger Schleier',
] as const;
export const SCHLEIER_FARBEN = ['Reinweiß', 'Ivory / Elfenbein', 'Offwhite', 'Creme', 'Champagner', 'Blush / Rosé', 'Nude'] as const;
export const SCHLEIER_MATERIALIEN = ['Feintüll', 'Soft-Tüll', 'Illusionstüll', 'Seidentüll', 'Organza', 'Spitze', 'Netzstoff'] as const;
export const SCHLEIER_VERZIERUNGEN = ['Ohne Verzierung', 'Spitzenkante', 'Perlen', 'Strass / Kristalle', '3D-Blüten', 'Stickereien'] as const;
export const SCHLEIER_STILE = ['Klassisch', 'Romantisch', 'Modern', 'Minimalistisch', 'Vintage', 'Boho', 'Glamourös', 'Luxuriös / Old Money'] as const;

export type SchleierMerkmale = {
  laenge: (typeof SCHLEIER_LAENGEN)[number];
  /** freiwillig: genaue Länge in cm */
  laengeCm?: number;
  form: (typeof SCHLEIER_FORMEN)[number];
  farbe: (typeof SCHLEIER_FARBEN)[number];
  materialien: (typeof SCHLEIER_MATERIALIEN)[number][];
  verzierungen: (typeof SCHLEIER_VERZIERUNGEN)[number][];
  stile: (typeof SCHLEIER_STILE)[number][];
};

// Stil bei Brautschuhen (Annahme: gleiche Liste wie beim Schleier)
export const SCHUH_STILE = SCHLEIER_STILE;

// Brautkleid-Marken zum Vorauswählen (alphabetisch, „Unbekannt“ am Ende).
// Nutzerinnen können zusätzlich eigene Marken anlegen (siehe appZustand.tsx).
export const BRAUTKLEID_MARKEN = [
  'Adore by Justin Alexander', 'Adriana Alier', 'Aire Barcelona', 'Allure Bridals', 'Alma Novia', 'Amsale', 'Anna Kara',
  'Atelier Émè', 'Berta', 'Bianco Evento', 'Casablanca Bridal', 'Demetrios', 'Eddy K', 'Elizabeth Passion', 'Enzoani',
  'Evie Young', 'House of St. Patrick', 'Jarice', 'Justin Alexander', 'Kleemeier', 'Ladybird', 'Lilly', 'Lohrengel',
  'Madi Lane', 'Maggie Sottero', 'Marylise', 'Milla Nova', 'Modeca', 'Oscar de la Renta', 'Pronovias', 'Randy Fenoli',
  'Rembo Styling', 'Rosa Clará', 'Sincerity Bridal', 'Sottero and Midgley', 'Tina Valerdi', 'Très Chic', 'Vera Wang',
  'Watters', 'Unbekannt',
];

// Brautschuh-Marken zum Vorauswählen
export const BRAUTSCHUH_MARKEN = [
  'ABOUT YOU', 'Aldo', 'Aquazzura', 'ASOS', 'Badgley Mischka', 'Bella Belle', 'Buffalo', 'Caprice', 'CCC', 'Deichmann',
  'Dune London', 'Elsa Coloured Shoes', 'Fiorucci', 'G. Westerleigh', 'Gabor', 'Guess', 'H&M', 'Harriet Wilde', 'Högl',
  'Jimmy Choo', 'Kennel & Schmenger', 'Lodi', 'Mango', 'Menbur', 'NA-KD', 'Next', 'Peter Kaiser', 'Rainbow Club',
  'Reserved', 'ShoeStories', 'Steve Madden', 'Tamaris', 'The Perfect Bridal Company', 'Zara', 'Unbekannt',
];

// Marken für Brautunterwäsche & Lingerie (Saras Liste)
export const LINGERIE_MARKEN = [
  'Anita', 'ASOS', 'Boux Avenue', 'Calvin Klein', 'Etam', 'H&M', 'Hunkemöller', 'Intimissimi', 'Lascana',
  'Magic Bodyfashion', 'Oysho', 'SKIMS', 'Sloggi', 'Spanx', 'Triumph', 'Wolford', 'Wonderbra', 'Unbekannt',
];

// Accessoire-Marken zum Vorauswählen (alle Accessoires außer Lingerie und Taschen)
export const ACCESSOIRE_MARKEN = [
  'ABOUT YOU', 'Abrazi', 'Accessorize', 'Aldo', 'ASOS', 'Bianco Evento', 'Bijou Brigitte', "Claire's", 'Emmerling',
  'Fuchs', 'H&M', 'Hervé Paris', 'Juvelan', 'Kleemeier', 'Lilly', 'Mango', 'Parfois', 'Poirier', 'Sibania',
  'The Perfect Bridal Company', 'Weise', 'Zara', 'Unbekannt',
];

// Marken für Brauttaschen (Saras Liste)
export const TASCHEN_MARKEN = [
  'Abrazi', 'Aldo', 'ASOS', 'Guess', 'H&M', 'Lulu Guinness', 'Mango', 'Parfois', 'Poirier', 'Rainbow Club',
  'Ted Baker', 'Zara', 'Unbekannt',
];

// Schmuck-Marken (Saras Liste, Doppelte entfernt)
export const SCHMUCK_MARKEN = [
  'ABOUT YOU', 'Abrazi', 'Accessorize', 'Aldo', 'Apart', 'ASOS', 'Bianco Evento', 'Bijou Brigitte',
  'Brautschmuck Blenk', 'Christ', "Claire's", 'Elli', 'Emmerling', 'Engelsrufer', 'Fossil', 'Fuchs', 'H&M',
  'Hervé Paris', 'Julie Julsen', 'Juvelan', 'Juwelo', 'Kleemeier', 'Lilly', 'Mango', 'NA-KD', 'Pandora', 'Parfois',
  'PDPAOLA', 'Pilgrim', 'Poirier', 'Purelei', 'Sibania', 'SIX', 'Swarovski', 'The Perfect Bridal Company',
  'Thomas Sabo', 'Thomas Sabo Charm Club', 'Weise', 'XENOX', 'Zara', 'Unbekannt',
];

/** Accessoire-Arten, die Kleidung sind: Sie bekommen Größe, Kleider-Farben und eine Markenliste. */
export const KLEIDUNGS_ACCESSOIRES = ['Brautjacken', 'Brautunterwäsche & Lingerie'] as const;
export function istKleidungsAccessoire(art?: string): boolean {
  return KLEIDUNGS_ACCESSOIRES.some((a) => a === art);
}

/** Welche Markenliste gilt? Lingerie hat eine eigene Liste, alle anderen Accessoires die Accessoire-Marken. */
export function markenListenSchluessel(kategorie: Kategorie | 'Alle', art?: string): string {
  if (kategorie === 'Brautkleid') return 'Brautkleid';
  if (kategorie === 'Brautschuhe') return 'Brautschuhe';
  if (kategorie === 'Accessoires' && art === 'Brautunterwäsche & Lingerie') return 'Lingerie';
  if (kategorie === 'Accessoires' && art === 'Brauttaschen') return 'Taschen';
  if (kategorie === 'Accessoires') return 'Accessoires';
  if (kategorie === 'Schmuck') return 'Schmuck';
  if (kategorie === 'Schleier') return 'Schleier';
  return 'Alle';
}

export const MARKEN_LISTEN: Record<string, string[]> = {
  Brautkleid: BRAUTKLEID_MARKEN,
  Brautschuhe: BRAUTSCHUH_MARKEN,
  Lingerie: LINGERIE_MARKEN,
  Accessoires: ACCESSOIRE_MARKEN,
  Taschen: TASCHEN_MARKEN,
  Schmuck: SCHMUCK_MARKEN,
  // Annahme: Schleier kommen meist von Brautmode- und Brautaccessoire-Marken
  Schleier: [...new Set([...BRAUTKLEID_MARKEN, ...ACCESSOIRE_MARKEN])],
};
// „Alle“ (z. B. im Filter ohne Kategorie): alle Marken aus allen Listen
MARKEN_LISTEN.Alle = [...new Set(Object.values(MARKEN_LISTEN).flat())];

export type Material = { name: string; anteil: number };

/** Verfügbar, von einer Käuferin reserviert oder verkauft */
export type ArtikelStatus = 'verfuegbar' | 'reserviert' | 'verkauft';

export type Artikel = {
  /** fehlt = verfügbar */
  status?: ArtikelStatus;
  id: string;
  kategorie: Kategorie;
  titel: string;
  marke: string;
  preis: number;
  /** Kleidergröße, immer als deutsche Größe gespeichert (siehe groessen.ts) */
  deGroesse: number | null;
  /** Freitext für Schuhe, Einheitsgrößen usw. */
  groessenText?: string;
  km: number;
  ort: string;
  kollektion: number | null;
  zustand: Zustand;
  /** Nach dem Tragen professionell gereinigt? null = keine Angabe (z. B. Schmuck) */
  gereinigt: boolean | null;
  /** freiwillig: Käuferin darf den Artikel vor dem Kauf bei der Verkäuferin anprobieren */
  anprobeVorOrt?: boolean;
  material: Material[];
  masse?: { brust: number; taille: number; huefte: number; laenge: number };
  /** nur bei Brautkleidern */
  kleid?: KleidMerkmale;
  /** nur bei Brautschuhen */
  schuh?: SchuhMerkmale;
  /** bei Schmuck und Accessoires */
  schmuck?: SchmuckMerkmale;
  /** nur bei Schleiern */
  schleier?: SchleierMerkmale;
  /** Farbe bei Brautkleidern und Brautschuhen */
  farbton?: Farbton;
  beschreibung: string;
  verkaeuferin: string;
  /** Profilbild der Verkäuferin (Adresse), falls sie eines gewählt hat */
  verkaeuferinBild?: string | null;
  /** Booster gebucht: Artikel steht bei Käuferinnen weiter oben (bis zu diesem Zeitpunkt, ms) */
  boostBis?: number;
  /** Nach mehreren Meldungen versteckt, bis wir geprüft haben. Nur die Verkäuferin selbst sieht die Anzeige noch. */
  versteckt?: boolean;
  /** nur bei Brautkleidern als „Ganzes Set“: die weiteren Teile mit eigenen Fotos */
  setTeile?: SetTeil[];
  /** wie oft andere den Artikel gemerkt (geherzt) haben, ohne mich */
  likes?: number;
  /** gewählter Hintergrund je Foto (wird später automatisch freigestellt) */
  fotoHintergruende?: Record<string, string>;
  /** Fotos (Adressen der Bilder), das erste ist das Titelbild */
  fotos?: string[];
  /** Beschreibung der ersten Fotos für die Fotosuche (src/fotosuche/merkmale.ts) */
  fotoMerkmale?: { v: number; fotos: string[]; m: string[] };
  /** Hintergrund der Zeichnung, wenn es keine Fotos gibt */
  bildFarbe: string;
  /** true = echte Anzeige aus Supabase (sonst Beispiel aus dem Prototyp) */
  echt?: boolean;
  /** Konto-Nummer der Verkäuferin (nur bei echten Anzeigen) */
  verkaeuferinId?: string;
  /** Lage (Ort der Anzeige) für die Entfernung */
  breite?: number;
  laenge?: number;
};

export const BEISPIEL_ARTIKEL: Artikel[] = [
  {
    id: '1', kategorie: 'Brautkleid', titel: 'Spitzenkleid in A-Linie mit Schleppe', marke: 'Pronovias', preis: 890,
    deGroesse: 38, km: 23, ort: 'München-Pasing', kollektion: 2023, zustand: 'Sehr gut', farbton: 'Ivory / Elfenbein', gereinigt: true, anprobeVorOrt: true,
    material: [{ name: 'Polyamid (Spitze)', anteil: 55 }, { name: 'Polyester (Tüll)', anteil: 35 }, { name: 'Seide', anteil: 10 }],
    masse: { brust: 88, taille: 70, huefte: 96, laenge: 152 },
    kleid: { umfang: 'Ganzes Set', schnitt: 'A-Linie', stile: ['Romantisch'], extras: ['Mit Schleppe', 'Spitze'] },
    beschreibung: 'Das Kleid meiner Tochter, bei der Hochzeit im Juni getragen. Anprobe nach Absprache gern möglich.',
    verkaeuferin: 'Andrea K.', bildFarbe: '#F9E9EF', likes: 12,
  },
  {
    id: '2', kategorie: 'Brautkleid', titel: 'Meerjungfrau-Kleid aus Satin', marke: 'Rosa Clará', preis: 1150,
    deGroesse: 36, km: 48, ort: 'Freising', kollektion: 2022, zustand: 'Sehr gut', farbton: 'Champagner', gereinigt: true,  anprobeVorOrt: true,
    material: [{ name: 'Polyester (Satin)', anteil: 100 }],
    masse: { brust: 84, taille: 66, huefte: 92, laenge: 150 },
    kleid: { umfang: 'Nur das Kleid', schnitt: 'Meerjungfrau (Mermaid)', stile: ['Glamour', 'Figurbetont'], extras: ['Ohne Schleppe'] },
    beschreibung: 'Schlichtes, elegantes Kleid. Saum für 1,65 m gekürzt.',
    verkaeuferin: 'Monika S.', bildFarbe: '#F5EFE6', likes: 7,
  },
  {
    id: '3', kategorie: 'Brautschuhe', titel: 'Satin-Pumps in Elfenbein', marke: 'Rainbow Club', preis: 65,
    deGroesse: null, groessenText: 'EU 39', km: 12, ort: 'München-Sendling', kollektion: 2023, zustand: 'Sehr gut', farbton: 'Ivory / Elfenbein', gereinigt: null,
    schuh: { groesseEU: 39, modell: 'Pumps', absatzhoehe: 'Sehr hoch (ab 8 cm)', materialien: ['Satin'], absatzform: 'Stiletto', passform: 'Normal', spitze: 'Spitz', verzierungen: ['Schlicht / ohne Verzierung'], stile: ['Klassisch', 'Glamourös'] },
    material: [{ name: 'Satin', anteil: 100 }],
    beschreibung: '8 cm Absatz, sehr bequem.', verkaeuferin: 'Julia W.', bildFarbe: '#F1ECE4', likes: 3,
  },
  {
    id: '4', kategorie: 'Brautkleid', titel: 'Boho-Kleid aus Chiffon', marke: 'Kaviar Gauche', preis: 640,
    deGroesse: 40, km: 97, ort: 'Augsburg', kollektion: 2021, zustand: 'Gut', farbton: 'Creme', gereinigt: false,
    material: [{ name: 'Seide (Chiffon)', anteil: 70 }, { name: 'Polyamid (Spitze)', anteil: 30 }],
    masse: { brust: 92, taille: 74, huefte: 100, laenge: 148 },
    kleid: { umfang: 'Nur das Kleid', schnitt: 'Boho-Kleid', stile: ['Romantisch'], extras: ['Ohne Schleppe', 'Spitze', 'Blüten oder 3D-Stickerei'] },
    beschreibung: 'Leichtes Sommerkleid, kleine Gebrauchsspuren am Saum.', verkaeuferin: 'Petra M.', bildFarbe: '#F3EDEE', likes: 9,
  },
  {
    id: '5', kategorie: 'Schleier', titel: 'Kathedralschleier 3 m', marke: 'ohne Marke', preis: 120,
    deGroesse: null, km: 31, ort: 'Dachau', kollektion: null, zustand: 'Sehr gut', gereinigt: true,
    schleier: { laenge: 'Kathedralenlang', laengeCm: 300, form: 'Klassischer Schleier', farbe: 'Ivory / Elfenbein', materialien: ['Soft-Tüll'], verzierungen: ['Spitzenkante'], stile: ['Klassisch', 'Romantisch'] },
    material: [],
    beschreibung: 'Tüll mit Spitzenkante.', verkaeuferin: 'Andrea K.', bildFarbe: '#F7F3EC', likes: 5,
  },
  {
    id: '6', boostBis: Date.now() + 3 * 24 * 60 * 60 * 1000, // Beispiel mit Booster
    kategorie: 'Brautkleid', titel: 'Ballkleid aus Tüll', marke: 'Justin Alexander', preis: 980,
    deGroesse: 42, km: 134, ort: 'Regensburg', kollektion: 2022, zustand: 'Sehr gut', farbton: 'Weiß', gereinigt: true,
    material: [{ name: 'Polyester (Tüll)', anteil: 80 }, { name: 'Polyamid', anteil: 20 }],
    masse: { brust: 96, taille: 78, huefte: 104, laenge: 154 },
    setTeile: [
      { teil: 'Schleier', beschreibung: 'Kathedralschleier, ca. 3 m, mit Spitzenkante', fotos: [] },
      { teil: 'Reifrock / Petticoat', beschreibung: '3 Ringe, sorgt für den großen Rock', fotos: [] },
      { teil: 'Haarschmuck', beschreibung: 'Haarkamm mit Perlen', fotos: [] },
    ],
    kleid: { umfang: 'Ganzes Set', schnitt: 'Prinzessinnenkleid', stile: ['Luxuriös / Old Money', 'Glamour'], extras: ['Mit Schleppe', 'Glitzer', 'Perlen'] },
    beschreibung: 'Großer Rock mit Korsage.', verkaeuferin: 'Sabine H.', bildFarbe: '#F2EAE2', likes: 21,
  },
  {
    id: '7', kategorie: 'Accessoires', titel: 'Haarkamm mit Perlen', marke: 'ohne Marke', preis: 45,
    deGroesse: null, km: 18, ort: 'Germering', kollektion: null, zustand: 'Sehr gut', gereinigt: null,
    schmuck: { umfang: 'Einzelstück', art: 'Haarkamm', farben: ['Gold', 'Perlmutt'], materialien: ['Messing', 'Perlen'], stile: ['Romantisch', 'Vintage'] },
    material: [],
    beschreibung: 'Passt zu Hochsteckfrisuren.', verkaeuferin: 'Lisa B.', bildFarbe: '#F9E9EF', likes: 2,
  },
  {
    id: '9', kategorie: 'Brautschuhe', titel: 'Sandalen mit Blockabsatz und Perlen', marke: 'Menbur', preis: 49,
    deGroesse: null, groessenText: 'EU 38,5', km: 42, ort: 'Erding', kollektion: 2024, zustand: 'Sehr gut', farbton: 'Champagner', gereinigt: null,
    schuh: { groesseEU: 38.5, modell: 'Sandalen', absatzhoehe: 'Mittel (4–6 cm)', materialien: ['Satin', 'Mesh / Netzstoff'], absatzform: 'Blockabsatz', passform: 'Normal', spitze: 'Offen', verzierungen: ['Perlen'], stile: ['Romantisch', 'Boho'] },
    material: [{ name: 'Satin', anteil: 100 }],
    beschreibung: 'Bequem zum Durchtanzen, nur bei der Trauung getragen.', verkaeuferin: 'Claudia R.', bildFarbe: '#F5EFE6', likes: 4,
  },
  {
    id: '10', kategorie: 'Schmuck', titel: 'Perlen-Ohrhänger mit Zirkonia', marke: 'Swarovski', preis: 59,
    deGroesse: null, km: 27, ort: 'Fürstenfeldbruck', kollektion: 2023, zustand: 'Sehr gut', gereinigt: null,
    schmuck: { umfang: 'Set', art: 'Ohrhänger', farben: ['Silber', 'Weiß'], materialien: ['Sterling Silber 925', 'Perlen', 'Zirkonia'], stile: ['Elegant', 'Klassisch'] },
    material: [],
    beschreibung: 'Set aus Ohrhängern und passender Kette, in Originalschachtel.', verkaeuferin: 'Nina F.', bildFarbe: '#F7F3EC', likes: 6,
  },
  {
    id: '8', kategorie: 'Brautkleid', titel: 'Kleid für die Standesamt-Hochzeit', marke: 'Lillian West', preis: 450,
    deGroesse: 44, km: 1200, ort: 'Nürnberg', kollektion: 2020, zustand: 'Gut', farbton: 'Weiß', gereinigt: false,
    material: [{ name: 'Polyester', anteil: 100 }],
    beschreibung: 'Liegt außerhalb von 1000 km und darf darum nie angezeigt werden.', verkaeuferin: 'Test', bildFarbe: '#F5EFE6', likes: 0,
  },
];

export function preisText(preis: number) {
  // 1150 wird zu "1.150 €"
  return String(preis).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' €';
}
