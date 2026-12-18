// Tipps: Anzeigen von Hochzeits-Dienstleistern in der Nähe.
// Beispieldaten (frei erfunden). Später bezahlen Dienstleister für ihre Anzeige.

export const DIENSTLEISTER_ARTEN = [
  'Foto & Video', 'Juweliere', 'Hochzeitsplanung', 'Floristik', 'Dekoration', 'Catering', 'Locations',
] as const;
export type DienstleisterArt = (typeof DIENSTLEISTER_ARTEN)[number];

export type Dienstleister = {
  id: string;
  art: DienstleisterArt;
  name: string;
  ort: string;
  km: number;
  text: string;
  preisInfo?: string;
};

export const BEISPIEL_DIENSTLEISTER: Dienstleister[] = [
  { id: 'd1', art: 'Foto & Video', name: 'Lichtmomente Fotografie', ort: 'München', km: 4, text: 'Natürliche Reportagen vom Getting Ready bis zum ersten Tanz.', preisInfo: 'ab 1.200 €' },
  { id: 'd2', art: 'Foto & Video', name: 'Filmreif Hochzeitsvideos', ort: 'Augsburg', km: 62, text: 'Cinematische Hochzeitsfilme mit Drohnenaufnahmen.', preisInfo: 'ab 1.800 €' },
  { id: 'd3', art: 'Juweliere', name: 'Goldschmiede am Markt', ort: 'Freising', km: 35, text: 'Trauringe nach Maß, auch aus deinem alten Gold.', preisInfo: 'Beratung kostenlos' },
  { id: 'd4', art: 'Hochzeitsplanung', name: 'Ja-Wort Planung', ort: 'München', km: 6, text: 'Komplettplanung oder nur Begleitung am großen Tag.' },
  { id: 'd5', art: 'Floristik', name: 'Blütezeit Floristik', ort: 'Dachau', km: 21, text: 'Brautsträuße, Anstecker und Tischschmuck aus saisonalen Blumen.', preisInfo: 'Brautstrauß ab 120 €' },
  { id: 'd6', art: 'Dekoration', name: 'Tüll & Kerzenschein', ort: 'Erding', km: 38, text: 'Deko zum Mieten: Bögen, Kerzenständer, Tischläufer.' },
  { id: 'd7', art: 'Catering', name: 'Tafelfreude Catering', ort: 'Rosenheim', km: 58, text: 'Regionale Menüs und Buffets, auch vegetarisch und vegan.', preisInfo: 'ab 65 € pro Gast' },
  { id: 'd8', art: 'Locations', name: 'Gut Seeblick', ort: 'Starnberg', km: 27, text: 'Gutshof am See für bis zu 150 Gäste, freie Trauung im Garten.' },
  { id: 'd9', art: 'Locations', name: 'Schlosshotel Waldeck', ort: 'Regensburg', km: 1100, text: 'Schloss mit Festsaal.' }, // Test: liegt außerhalb von 1000 km
];
