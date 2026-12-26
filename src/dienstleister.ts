// Tipps: Hochzeits-Dienstleister. Am Anfang trägt Sara die Einträge selbst ein (keine bezahlten Anzeigen).
// Betriebe pflegen ihren Eintrag im Partnerbereich auf der Webseite. Die App lädt den aktuellen Stand aus Supabase
// (src/dienstleisterDienst.ts, useDienstleister). Die Listen hier sind der Startbestand und die Reserve ohne Internet.

export const DIENSTLEISTER_ARTEN = [
  'Locations', 'Trauung', 'Brautstyling', 'Schneiderei', 'Foto & Video', 'Juweliere', 'Hochzeitsplanung', 'Floristik', 'Dekoration', 'Catering', 'Hochzeitstorte', 'Musik/DJ/Band',
  'Diverses',
] as const;
export type DienstleisterArt = (typeof DIENSTLEISTER_ARTEN)[number];

/** Untergruppen von "Diverses" */
export const DIVERSES_UNTERARTEN = [
  'Hochzeitsautos & Kutschen', 'Kinderbetreuung', 'Gastgeschenke & Gästeanstecker', 'Einladungen & Papeterie', 'Fotobox & Unterhaltung', 'Hochzeitskerzen',
] as const;
export type DiversesUnterart = (typeof DIVERSES_UNTERARTEN)[number];

export type Dienstleister = {
  id: string;
  art: DienstleisterArt;
  name: string;
  ort: string;
  /** Land des Betriebs; ohne Angabe Österreich */
  land?: 'Österreich' | 'Deutschland' | 'Schweiz';
  /** Lage des Dienstleisters, für die Entfernung zum Hochzeitsort */
  breite: number;
  laenge: number;
  /** nur bei Diverses: Untergruppe */
  unterart?: DiversesUnterart;
  text: string;
  preisInfo?: string;
  /** Titelbild (Foto der Location, eines Brautstraußes usw.). Ohne Foto zeigt die App eine Zeichnung. */
  titelbild?: string;
  /** weitere Fotos, vom Betrieb selbst hochgeladen */
  bilder?: string[];
  /** wie oft andere den Dienstleister favorisiert haben (ohne mich) */
  likes?: number;
  /** true = Eintrag stammt aus öffentlichen Quellen (noch nicht vom Betrieb selbst gepflegt) */
  oeffentlich?: boolean;
  /** Website des Betriebs, ohne https:// */
  website?: string;
};

// Die echten Einträge (aus öffentlichen Quellen) stehen in dienstleisterSalzburg.ts und dienstleisterOesterreich.ts.
import { DIENSTLEISTER_AUTOS } from './dienstleisterAutos';
import { DIENSTLEISTER_DEUTSCHLAND } from './dienstleisterDeutschland';
import { DIENSTLEISTER_OESTERREICH } from './dienstleisterOesterreich';
import { DIENSTLEISTER_SALZBURG } from './dienstleisterSalzburg';
import { DIENSTLEISTER_SCHNEIDEREI } from './dienstleisterSchneiderei';
// In Bildschirmen immer useDienstleister() benutzen, nicht diese Liste direkt.
export const ALLE_DIENSTLEISTER: Dienstleister[] = [...DIENSTLEISTER_SALZBURG, ...DIENSTLEISTER_OESTERREICH, ...DIENSTLEISTER_AUTOS, ...DIENSTLEISTER_SCHNEIDEREI, ...DIENSTLEISTER_DEUTSCHLAND];
