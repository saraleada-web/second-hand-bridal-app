// Beispieldaten, bis wir in Schritt 3 eine echte Datenbank (Supabase) anschließen.

export const KATEGORIEN = ['Brautkleider', 'Brautschuhe', 'Schleier', 'Schmuck', 'Accessoires'] as const;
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

export const STILE = ['Clean Chic', 'Romantisch', 'Glamour', 'Modern und schlicht', 'Luxuriös / Old Money', 'Figurbetont'] as const;
export type Stil = (typeof STILE)[number];

export const EXTRAS = ['Mit Schleppe', 'Ohne Schleppe', 'Spitze', 'Glitzer', 'Perlen', 'Schleifen', 'Blüten oder 3D-Stickerei'] as const;
export type Extra = (typeof EXTRAS)[number];

export type KleidMerkmale = { umfang: Umfang; schnitt: Schnitt; stile: Stil[]; extras: Extra[] };

export type Material = { name: string; anteil: number };

export type Artikel = {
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
  material: Material[];
  masse?: { brust: number; taille: number; huefte: number; laenge: number };
  /** nur bei Brautkleidern */
  kleid?: KleidMerkmale;
  beschreibung: string;
  verkaeuferin: string;
  farbe: string;
};

export const BEISPIEL_ARTIKEL: Artikel[] = [
  {
    id: '1', kategorie: 'Brautkleider', titel: 'Spitzenkleid in A-Linie mit Schleppe', marke: 'Pronovias', preis: 890,
    deGroesse: 38, km: 23, ort: 'München-Pasing', kollektion: 2023, zustand: 'Sehr gut', gereinigt: true,
    material: [{ name: 'Polyamid (Spitze)', anteil: 55 }, { name: 'Polyester (Tüll)', anteil: 35 }, { name: 'Seide', anteil: 10 }],
    masse: { brust: 88, taille: 70, huefte: 96, laenge: 152 },
    kleid: { umfang: 'Ganzes Set', schnitt: 'A-Linie', stile: ['Romantisch'], extras: ['Mit Schleppe', 'Spitze'] },
    beschreibung: 'Das Kleid meiner Tochter, bei der Hochzeit im Juni getragen. Anprobe bei uns in Pasing gern möglich.',
    verkaeuferin: 'Andrea K.', farbe: '#F4E9EC',
  },
  {
    id: '2', kategorie: 'Brautkleider', titel: 'Meerjungfrau-Kleid aus Satin', marke: 'Rosa Clará', preis: 1150,
    deGroesse: 36, km: 48, ort: 'Freising', kollektion: 2022, zustand: 'Sehr gut', gereinigt: true,
    material: [{ name: 'Polyester (Satin)', anteil: 100 }],
    masse: { brust: 84, taille: 66, huefte: 92, laenge: 150 },
    kleid: { umfang: 'Nur das Kleid', schnitt: 'Meerjungfrau (Mermaid)', stile: ['Glamour', 'Figurbetont'], extras: ['Ohne Schleppe'] },
    beschreibung: 'Schlichtes, elegantes Kleid. Saum für 1,65 m gekürzt.',
    verkaeuferin: 'Monika S.', farbe: '#F5EFE6',
  },
  {
    id: '3', kategorie: 'Brautschuhe', titel: 'Satin-Pumps in Elfenbein', marke: 'Rainbow Club', preis: 65,
    deGroesse: null, groessenText: 'EU 39', km: 12, ort: 'München-Sendling', kollektion: 2023, zustand: 'Sehr gut', gereinigt: null,
    material: [{ name: 'Satin', anteil: 100 }],
    beschreibung: '8 cm Absatz, sehr bequem.', verkaeuferin: 'Julia W.', farbe: '#F1ECE4',
  },
  {
    id: '4', kategorie: 'Brautkleider', titel: 'Boho-Kleid aus Chiffon', marke: 'Kaviar Gauche', preis: 640,
    deGroesse: 40, km: 97, ort: 'Augsburg', kollektion: 2021, zustand: 'Gut', gereinigt: false,
    material: [{ name: 'Seide (Chiffon)', anteil: 70 }, { name: 'Polyamid (Spitze)', anteil: 30 }],
    masse: { brust: 92, taille: 74, huefte: 100, laenge: 148 },
    kleid: { umfang: 'Nur das Kleid', schnitt: 'Boho-Kleid', stile: ['Romantisch'], extras: ['Ohne Schleppe', 'Spitze', 'Blüten oder 3D-Stickerei'] },
    beschreibung: 'Leichtes Sommerkleid, kleine Gebrauchsspuren am Saum.', verkaeuferin: 'Petra M.', farbe: '#F3EDEE',
  },
  {
    id: '5', kategorie: 'Schleier', titel: 'Kathedralschleier 3 m', marke: 'ohne Marke', preis: 120,
    deGroesse: null, groessenText: 'Einheitsgröße', km: 31, ort: 'Dachau', kollektion: null, zustand: 'Sehr gut', gereinigt: null,
    material: [{ name: 'Tüll', anteil: 100 }],
    beschreibung: 'Tüll mit Spitzenkante.', verkaeuferin: 'Andrea K.', farbe: '#F7F3EC',
  },
  {
    id: '6', kategorie: 'Brautkleider', titel: 'Ballkleid aus Tüll', marke: 'Justin Alexander', preis: 980,
    deGroesse: 42, km: 134, ort: 'Regensburg', kollektion: 2022, zustand: 'Sehr gut', gereinigt: true,
    material: [{ name: 'Polyester (Tüll)', anteil: 80 }, { name: 'Polyamid', anteil: 20 }],
    masse: { brust: 96, taille: 78, huefte: 104, laenge: 154 },
    kleid: { umfang: 'Ganzes Set', schnitt: 'Prinzessinnenkleid', stile: ['Luxuriös / Old Money', 'Glamour'], extras: ['Mit Schleppe', 'Glitzer', 'Perlen'] },
    beschreibung: 'Großer Rock mit Korsage.', verkaeuferin: 'Sabine H.', farbe: '#F2EAE2',
  },
  {
    id: '7', kategorie: 'Schmuck', titel: 'Haarkamm mit Perlen', marke: 'ohne Marke', preis: 45,
    deGroesse: null, groessenText: 'Einheitsgröße', km: 18, ort: 'Germering', kollektion: null, zustand: 'Sehr gut', gereinigt: null,
    material: [{ name: 'Messing vergoldet', anteil: 100 }],
    beschreibung: 'Passt zu Hochsteckfrisuren.', verkaeuferin: 'Lisa B.', farbe: '#F4E9EC',
  },
  {
    id: '8', kategorie: 'Brautkleider', titel: 'Kleid für die Standesamt-Hochzeit', marke: 'Lillian West', preis: 450,
    deGroesse: 44, km: 175, ort: 'Nürnberg', kollektion: 2020, zustand: 'Gut', gereinigt: false,
    material: [{ name: 'Polyester', anteil: 100 }],
    beschreibung: 'Liegt außerhalb von 150 km und darf darum nie angezeigt werden.', verkaeuferin: 'Test', farbe: '#F5EFE6',
  },
];

export function preisText(preis: number) {
  // 1150 wird zu "1.150 €"
  return String(preis).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' €';
}
