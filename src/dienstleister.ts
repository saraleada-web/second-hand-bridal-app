// Tipps: Hochzeits-Dienstleister. Am Anfang trägt Sara die Einträge selbst ein (keine bezahlten Anzeigen).
// Beispieldaten (frei erfunden).

export const DIENSTLEISTER_ARTEN = [
  'Foto & Video', 'Juweliere', 'Hochzeitsplanung', 'Floristik', 'Dekoration', 'Catering', 'Hochzeitstorte', 'Musik/DJ/Band', 'Locations',
  // Diverses: z. B. Mietwagen, Hochzeitskutsche, Kinderbetreuung
  'Diverses',
] as const;
export type DienstleisterArt = (typeof DIENSTLEISTER_ARTEN)[number];

export type Dienstleister = {
  id: string;
  art: DienstleisterArt;
  name: string;
  ort: string;
  /** Lage des Dienstleisters, für die Entfernung zum Hochzeitsort */
  breite: number;
  laenge: number;
  text: string;
  preisInfo?: string;
  /** Titelbild (Foto der Location, eines Brautstraußes usw.). Ohne Foto zeigt die App eine Zeichnung. */
  titelbild?: string;
  /** wie oft andere den Dienstleister favorisiert haben (ohne mich) */
  likes?: number;
};

// Beispieldaten in Österreich (frei erfunden)
export const BEISPIEL_DIENSTLEISTER: Dienstleister[] = [
  { id: 'd1', likes: 34, art: 'Foto & Video', name: 'Lichtmomente Fotografie', ort: 'Linz', breite: 48.306, laenge: 14.286, text: 'Natürliche Reportagen vom Getting Ready bis zum ersten Tanz.', preisInfo: 'ab 1.200 €' },
  { id: 'd2', likes: 18, art: 'Foto & Video', name: 'Filmreif Hochzeitsvideos', ort: 'Salzburg', breite: 47.809, laenge: 13.055, text: 'Cinematische Hochzeitsfilme mit Drohnenaufnahmen.', preisInfo: 'ab 1.800 €' },
  { id: 'd3', likes: 9, art: 'Juweliere', name: 'Goldschmiede am Stadtplatz', ort: 'Wels', breite: 48.157, laenge: 14.025, text: 'Trauringe nach Maß, auch aus deinem alten Gold.', preisInfo: 'Beratung kostenlos' },
  { id: 'd4', likes: 27, art: 'Hochzeitsplanung', name: 'Ja-Wort Planung', ort: 'Wien', breite: 48.208, laenge: 16.373, text: 'Komplettplanung oder nur Begleitung am großen Tag.' },
  { id: 'd5', likes: 41, art: 'Floristik', name: 'Blütezeit Floristik', ort: 'Steyr', breite: 48.043, laenge: 14.421, text: 'Brautsträuße, Anstecker und Tischschmuck aus saisonalen Blumen.', preisInfo: 'Brautstrauß ab 120 €' },
  { id: 'd6', likes: 12, art: 'Dekoration', name: 'Tüll & Kerzenschein', ort: 'Gmunden', breite: 47.918, laenge: 13.799, text: 'Deko zum Mieten: Bögen, Kerzenständer, Tischläufer.' },
  { id: 'd7', likes: 15, art: 'Catering', name: 'Tafelfreude Catering', ort: 'Graz', breite: 47.071, laenge: 15.439, text: 'Regionale Menüs und Buffets, auch vegetarisch und vegan.', preisInfo: 'ab 65 € pro Gast' },
  { id: 'd8', likes: 52, art: 'Locations', name: 'Gut Seeblick', ort: 'St. Wolfgang im Salzkammergut', breite: 47.739, laenge: 13.448, text: 'Gutshof am See für bis zu 150 Gäste, freie Trauung im Garten.' },
  { id: 'd9', likes: 38, art: 'Locations', name: 'Schlosshotel am Wörthersee', ort: 'Velden am Wörthersee', breite: 46.613, laenge: 14.041, text: 'Schloss mit Festsaal und Seeterrasse.' },
  { id: 'd10', likes: 22, art: 'Foto & Video', name: 'Alpenliebe Fotografie', ort: 'Innsbruck', breite: 47.269, laenge: 11.404, text: 'Hochzeitsfotos in den Bergen, auch Elopements.', preisInfo: 'ab 990 €' },
  { id: 'd11', likes: 29, art: 'Hochzeitstorte', name: 'Zuckerglück Tortenatelier', ort: 'Wels', breite: 48.157, laenge: 14.025, text: 'Mehrstöckige Hochzeitstorten nach Wunsch, mit Verkostung.', preisInfo: 'ab 6 € pro Stück' },
  { id: 'd12', likes: 33, art: 'Musik/DJ/Band', name: 'Tanzfläche DJ-Service', ort: 'Linz', breite: 48.306, laenge: 14.286, text: 'DJ mit Licht und Ton, auf Wunsch mit Saxophon live.', preisInfo: 'ab 900 €' },
  { id: 'd13', likes: 11, art: 'Diverses', name: 'Kutsche & Co', ort: 'Leonding', breite: 48.279, laenge: 14.253, text: 'Hochzeitskutsche mit Schimmeln und Oldtimer zum Mieten.' },
  { id: 'd14', likes: 7, art: 'Diverses', name: 'Kinderinsel Hochzeitsbetreuung', ort: 'Linz', breite: 48.306, laenge: 14.286, text: 'Liebevolle Kinderbetreuung während Trauung und Feier.' },
];
