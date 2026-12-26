// Der "App-Zustand": Daten, die mehrere Bildschirme gemeinsam brauchen.
// Zum Beispiel stellt der Filter-Bildschirm etwas ein, und die Startseite zeigt das Ergebnis.
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert, AppState } from 'react-native';
import { anzeigeSpeichern, anzeigenLaden, BEISPIELE_ZEIGEN, HerzMitteilung, statusSpeichern, boostSpeichern, anzeigeAktualisieren, anzeigeLoeschen } from './anzeigen';
import { antwortSpeichern, aufNachrichtenHoeren, gespraechHolenOderAnlegen, gespraecheLaden, herzSpeichern, nachrichtSchicken } from './chatDienst';
import { useKonto } from './konto';
import { kaufen, Produkt, Stand, standLaden } from './kaeufe';
import { standortHolen } from './standort';
import { blockieren as blockierenSpeichern, blockierteLaden } from './sicherheit';
import { Artikel, ArtikelStatus, BEISPIEL_ARTIKEL, Extra, Farbton, Kategorie, SchleierMerkmale, SchmuckMerkmale, Schnitt, SchuhMerkmale, Stil, Umfang, Zustand } from './daten';
import { Groessensystem } from './groessen';
import { boosterProdukt, BOOSTER_TAGE, GRATIS_VERKAEUFERINNEN_PRO_WOCHE, PAKETE, Plan } from './preise';
import { MAX_UMKREIS_KM, STANDARD_UMKREIS_KM } from './theme';

const TAG = 24 * 60 * 60 * 1000;

export type Filter = {
  kategorie: Kategorie | 'Alle';
  umkreisKm: number;
  groessenSystem: Groessensystem;
  /** gewählte Größe, als DE-Größe gespeichert; null = alle Größen */
  deGroesse: number | null;
  zustaende: Zustand[];
  minPreis: number;
  maxPreis: number;
  suche: string;
  // nur für Brautkleider:
  umfang: Umfang | 'Alle';
  schnitte: Schnitt[];
  stile: Stil[];
  extras: Extra[];
  /** true = nur professionell gereinigte Kleider, false = nicht unbedingt */
  nurGereinigt: boolean;
  // für alle:
  farbtoene: Farbton[];
  marke: string;
  // nur für Brautschuhe:
  schuhGroessen: number[];
  modelle: SchuhMerkmale['modell'][];
  absatzhoehen: SchuhMerkmale['absatzhoehe'][];
  schuhMaterialien: SchuhMerkmale['materialien'];
  absatzformen: SchuhMerkmale['absatzform'][];
  passformen: SchuhMerkmale['passform'][];
  spitzen: SchuhMerkmale['spitze'][];
  verzierungen: SchuhMerkmale['verzierungen'];
  schuhStile: SchuhMerkmale['stile'];
  // nur für Schleier:
  schleierLaengen: SchleierMerkmale['laenge'][];
  schleierCmVon: number | null;
  schleierCmBis: number | null;
  schleierFormen: SchleierMerkmale['form'][];
  schleierFarben: SchleierMerkmale['farbe'][];
  schleierMaterialien: SchleierMerkmale['materialien'];
  schleierVerzierungen: SchleierMerkmale['verzierungen'];
  schleierStile: SchleierMerkmale['stile'];
  // nur für Schmuck und Accessoires:
  schmuckUmfang: SchmuckMerkmale['umfang'] | 'Alle';
  schmuckArten: SchmuckMerkmale['art'][];
  schmuckFarben: SchmuckMerkmale['farben'];
  schmuckMaterialien: SchmuckMerkmale['materialien'];
  schmuckStile: SchmuckMerkmale['stile'];
};

export const MAX_PREIS = 5000;

export const STANDARD_FILTER: Filter = {
  kategorie: 'Alle',
  umkreisKm: STANDARD_UMKREIS_KM,
  groessenSystem: 'DE',
  deGroesse: null,
  zustaende: [],
  minPreis: 0,
  maxPreis: MAX_PREIS,
  suche: '',
  umfang: 'Alle',
  schnitte: [],
  stile: [],
  extras: [],
  nurGereinigt: false,
  farbtoene: [],
  marke: '',
  schuhGroessen: [],
  modelle: [],
  absatzhoehen: [],
  schuhMaterialien: [],
  absatzformen: [],
  passformen: [],
  spitzen: [],
  verzierungen: [],
  schuhStile: [],
  schleierLaengen: [],
  schleierCmVon: null,
  schleierCmBis: null,
  schleierFormen: [],
  schleierFarben: [],
  schleierMaterialien: [],
  schleierVerzierungen: [],
  schleierStile: [],
  schmuckUmfang: 'Alle',
  schmuckArten: [],
  schmuckFarben: [],
  schmuckMaterialien: [],
  schmuckStile: [],
};

/** Ist mindestens ein Filter gesetzt, der nur für Schleier gilt? */
export function schleierFilterAktiv(f: Filter): boolean {
  return (
    f.schleierCmVon !== null || f.schleierCmBis !== null ||
    [f.schleierLaengen, f.schleierFormen, f.schleierFarben, f.schleierMaterialien, f.schleierVerzierungen, f.schleierStile].some((l) => l.length > 0)
  );
}

/** Ist mindestens ein Filter gesetzt, der nur für Schmuck und Accessoires gilt? */
export function schmuckFilterAktiv(f: Filter): boolean {
  return f.schmuckUmfang !== 'Alle' || [f.schmuckArten, f.schmuckFarben, f.schmuckMaterialien, f.schmuckStile].some((l) => l.length > 0);
}

/** Ist mindestens ein Filter gesetzt, der nur für Brautschuhe gilt? */
export function schuhFilterAktiv(f: Filter): boolean {
  return [f.schuhGroessen, f.modelle, f.absatzhoehen, f.schuhMaterialien, f.absatzformen, f.passformen, f.spitzen, f.verzierungen, f.schuhStile]
    .some((liste) => liste.length > 0);
}

/** Passt mindestens ein Wert? (Leere Auswahl = alles passt) */
function eineVon<T>(auswahl: T[], werte: T[]) {
  return auswahl.length === 0 || auswahl.some((x) => werte.includes(x));
}

/** Ist mindestens ein Filter gesetzt, der nur für Brautkleider gilt? */
export function kleidFilterAktiv(f: Filter): boolean {
  return f.umfang !== 'Alle' || f.schnitte.length > 0 || f.stile.length > 0 || f.extras.length > 0 || f.nurGereinigt;
}

/** Mitteilung an mich, z. B. „Lena hat deinen Artikel gemerkt“ */
export type Mitteilung = { id: string; artikelId: string; text: string; zeit: number; gelesen: boolean };

export type AngebotStatus = 'offen' | 'angenommen' | 'abgelehnt';
export type Nachricht = {
  id: string;
  von: 'ich' | 'sie';
  zeit: number;
  text?: string;
  /** Preisvorschlag in Euro */
  angebot?: { betrag: number; status: AngebotStatus };
  /** Reservierungsanfrage der Käuferin */
  reservierung?: { status: AngebotStatus };
};
/** Ein Chat zwischen mir (Käuferin) und der Verkäuferin, immer zu einem Artikel */
export type Gespraech = {
  id: string;
  artikelId: string;
  mit: string;
  /** Profilbild der anderen Person, falls vorhanden */
  mitBild?: string | null;
  nachrichten: Nachricht[];
  /** true = echter Chat in Supabase (sonst Beispiel im Prototyp) */
  echt?: boolean;
  /** true = ich bin die Verkäuferin in diesem Chat */
  ichVerkaufe?: boolean;
  verkaeuferinId?: string;
  /** Konto-Nummer der anderen Person im Chat */
  andereId?: string;
  /** wann der Chat begonnen wurde (ms) */
  erstellt?: number;
};

/** Standort der Nutzerin. Wird erst nach ihrer Zustimmung abgefragt. */
export type Standort =
  | { status: 'unbekannt' }
  | { status: 'abgelehnt' }
  /** manuell = Stadt selbst gewählt statt GPS */
  | { status: 'erlaubt'; breite: number; laenge: number; ort?: string; manuell?: boolean };


/**
 * Mappen (wie Pinnwände): "Engere Auswahl", eigene Mappen und gemeinsame Mappen mit Freundinnen.
 * Andere können per Link abstimmen. Im Prototyp liegt alles nur auf dem Handy;
 * echtes Teilen, Abstimmen ohne App und gemeinsame Mappen brauchen den Server (Supabase).
 */
export type MappenArt = 'engere' | 'eigene' | 'gemeinsam';
/** Was liegt in der Mappe: Artikel (Kleider usw.) oder Dienstleister aus Tipps */
export type MappenInhalt = 'artikel' | 'dienstleister';
/** artikelId = Nummer des Artikels bzw. bei Dienstleister-Mappen die Nummer des Dienstleisters */
export type MappenEintrag = { artikelId: string; von: string };
export type Mappe = {
  id: string;
  name: string;
  art: MappenArt;
  inhalt: MappenInhalt;
  eintraege: MappenEintrag[];
  /** wer ist dabei (nur bei gemeinsamen Mappen wichtig) */
  mitglieder: string[];
  /** Stimmen je Artikel: Namen derer, denen das Kleid gefällt */
  stimmen: Record<string, string[]>;
};
export const ICH = 'Ich';

const START_MAPPEN: Mappe[] = [
  { id: 'engere', name: 'Engere Auswahl', art: 'engere', inhalt: 'artikel', eintraege: [], mitglieder: [ICH], stimmen: {} },
  { id: 'inspirationen', name: 'Gemeinsame Inspirationen', art: 'gemeinsam', inhalt: 'artikel', eintraege: [], mitglieder: [ICH], stimmen: {} },
];

/** fehler = Anzeige nicht gespeichert; boostFehler = Anzeige gespeichert, nur der Boost hat nicht geklappt */
export type SpeicherErgebnis = { fehler: string | null; boostFehler?: string | null };

type AppZustand = {
  filter: Filter;
  setFilter: (aenderung: Partial<Filter>) => void;
  resetFilter: () => void;
  alleArtikel: Artikel[];
  gefilterteArtikel: Artikel[];
  /** Neue Anzeige einstellen. Mit Konto wird sie in Supabase gespeichert. */
  artikelHinzufuegen: (a: Omit<Artikel, 'id'>) => Promise<SpeicherErgebnis>;
  /** Eigene Anzeige ändern */
  artikelAendern: (id: string, a: Omit<Artikel, 'id'>) => Promise<SpeicherErgebnis>;
  /** Eigene Anzeige löschen. Gibt eine Fehlermeldung zurück oder null. */
  artikelLoeschen: (id: string) => Promise<string | null>;
  /** Echte Anzeigen neu aus Supabase laden (z. B. beim Herunterziehen) */
  anzeigenNeuLaden: () => Promise<void>;
  /** true, solange Anzeigen geladen werden */
  laedtAnzeigen: boolean;
  favoriten: string[];
  favoritUmschalten: (id: string) => void;
  /** von Nutzerinnen neu angelegte Marken, je Markenliste (siehe MARKEN_LISTEN) */
  eigeneMarken: Record<string, string[]>;
  markeAnlegen: (liste: string, name: string) => void;
  /** favorisierte Dienstleister (Tipps) */
  favoritenDienstleister: string[];
  dienstleisterFavoritUmschalten: (id: string) => void;
  /** Anzahl Herzen: die der anderen plus meins */
  likeAnzahl: (a: Artikel) => number;
  /** Benachrichtigungen (z. B. wer meine Artikel favorisiert hat), neueste zuerst */
  mitteilungen: Mitteilung[];
  mitteilungenGelesen: () => void;
  /** Hat der Chat eine neue Nachricht, die ich noch nicht gelesen habe? */
  chatUngelesen: (g: Gespraech) => boolean;
  /** Chat geöffnet: alles darin gilt als gelesen */
  chatGelesen: (gespraechId: string) => void;
  ungelesenNachrichten: number;
  ungelesenBenachrichtigungen: number;
  gespraeche: Gespraech[];
  /** Chat zum Artikel öffnen (oder anlegen). Gibt die Chat-Nummer zurück. */
  gespraechOeffnen: (artikelId: string) => Promise<string>;
  /** Person blockieren: ihre Anzeigen und Chats verschwinden, sie kann nicht mehr schreiben */
  personBlockieren: (personId: string) => Promise<string | null>;
  /** Echte Chats neu aus Supabase laden */
  gespraecheNeuLaden: () => Promise<void>;
  /** Preisvorschlag schicken: landet im Chat mit der Verkäuferin. Gibt die Chat-Nummer zurück. */
  angebotSenden: (artikelId: string, betrag: number) => Promise<string>;
  angebotBeantworten: (gespraechId: string, nachrichtId: string, status: AngebotStatus) => void;
  /** Käuferin fragt eine Reservierung an: landet im Chat mit der Verkäuferin. Gibt die Chat-Nummer zurück. */
  reservierungAnfragen: (artikelId: string) => Promise<string>;
  /** Verkäuferin nimmt die Reservierung an (Artikel wird reserviert) oder lehnt ab */
  reservierungBeantworten: (gespraechId: string, nachrichtId: string, status: AngebotStatus) => void;
  /** Verkäuferin setzt ihren Artikel auf verfügbar, reserviert oder verkauft */
  artikelStatusSetzen: (artikelId: string, status: ArtikelStatus) => void;
  nachrichtSenden: (gespraechId: string, text: string) => void;
  standort: Standort;
  setStandort: (s: Standort) => void;
  /** Gekauftes Paket (einmalig, siehe preise.ts): basis = gratis, premium/gold = unbegrenzt Nachrichten + Anproben */
  plan: Plan;
  /** true bei Premium oder Gold */
  premium: boolean;
  /** Wie viele virtuelle Anproben sind noch übrig? */
  anprobenGuthaben: number;
  /** Paket kaufen (siehe kaeufe.ts). false = hat nicht geklappt, die Nutzerin wurde schon informiert */
  planKaufen: (plan: Exclude<Plan, 'basis'>) => Promise<boolean>;
  /** Anprobe-Paket kaufen, sonst wie planKaufen */
  anprobenKaufen: (anzahl: number) => Promise<boolean>;
  /** Paket und Guthaben neu vom Server holen (z. B. nach einer Anprobe) */
  standNeuLaden: () => Promise<void>;
  /** Darf ich zu diesem Artikel schreiben? Ohne Premium: neue Verkäuferinnen nur GRATIS_VERKAEUFERINNEN_PRO_WOCHE pro Woche */
  darfSchreiben: (artikelId: string) => boolean;
  mappen: Mappe[];
  /** Neue Mappe anlegen. Gibt die Nummer der Mappe zurück. */
  mappeAnlegen: (name: string, gemeinsam: boolean, inhalt: MappenInhalt) => string;
  mappeLoeschen: (mappeId: string) => void;
  /** Artikel in die Mappe legen oder wieder herausnehmen */
  mappenEintragUmschalten: (mappeId: string, artikelId: string) => void;
  /** Artikel in die engere Auswahl verschieben (aus der Mappe "von" heraus; bei den Favoriten bleibt das Herz) */
  inEngereVerschieben: (vonMappeId: string, artikelId: string) => void;
  /** meine Stimme für einen Artikel in der Mappe geben oder zurücknehmen */
  stimmeUmschalten: (mappeId: string, artikelId: string) => void;
  /** DEMO: nach dem Teilen stimmen Freundinnen ab */
  mappeGeteilt: (mappeId: string) => void;
  /** DEMO: eine Freundin nimmt die Einladung an und legt ein Kleid in die gemeinsame Mappe */
  freundinEingeladen: (mappeId: string) => void;
};

// Welche Filterfelder gehören nur zu einer Kategorie? Wechselt man die Kategorie,
// werden die Felder der anderen Kategorien zurückgesetzt, damit keine unsichtbaren Filter übrig bleiben.
const KATEGORIE_FELDER: Record<string, (keyof Filter)[]> = {
  Brautkleid: ['umfang', 'schnitte', 'stile', 'extras', 'nurGereinigt'],
  Brautschuhe: ['schuhGroessen', 'modelle', 'absatzhoehen', 'schuhMaterialien', 'absatzformen', 'passformen', 'spitzen', 'verzierungen', 'schuhStile'],
  Schleier: ['schleierLaengen', 'schleierCmVon', 'schleierCmBis', 'schleierFormen', 'schleierFarben', 'schleierMaterialien', 'schleierVerzierungen', 'schleierStile'],
  Schmuck: ['schmuckUmfang', 'schmuckArten', 'schmuckFarben', 'schmuckMaterialien', 'schmuckStile'],
  Accessoires: ['schmuckUmfang', 'schmuckArten', 'schmuckFarben', 'schmuckMaterialien', 'schmuckStile'],
};

function kategorieWechseln(alt: Filter, neu: Filter): Filter {
  if (alt.kategorie === neu.kategorie || neu.kategorie === 'Alle') return neu;
  const behalten = new Set(KATEGORIE_FELDER[neu.kategorie]);
  const ergebnis: Filter = { ...neu, marke: '' }; // Markenlisten sind je Kategorie verschieden
  for (const felder of Object.values(KATEGORIE_FELDER)) {
    for (const f of felder) if (!behalten.has(f)) (ergebnis as Record<string, unknown>)[f] = STANDARD_FILTER[f];
  }
  // Schmuck und Accessoires teilen sich Felder, haben aber verschiedene Arten
  ergebnis.schmuckArten = STANDARD_FILTER.schmuckArten;
  return ergebnis;
}

const Kontext = createContext<AppZustand | null>(null);

/** Die wichtigste Regel der App: Was das hier nicht besteht, wird nie angezeigt. */
/** Läuft für diesen Artikel gerade ein Booster? (Nach 7 Tagen endet er von selbst; verkaufte Artikel zählen nicht.) */
export function istGeboostet(a: Artikel): boolean {
  return (a.boostBis ?? 0) > Date.now() && a.status !== 'verkauft';
}

/** Ranking: geboostete Artikel zuerst, danach nach Entfernung */
export function nachRanking(a: Artikel, b: Artikel): number {
  return Number(istGeboostet(b)) - Number(istGeboostet(a)) || a.km - b.km;
}

export function passtZumFilter(a: Artikel, f: Filter): boolean {
  if (a.km > MAX_UMKREIS_KM) return false; // harte Grenze 1000 km
  if (a.km > f.umkreisKm) return false;
  if (f.kategorie !== 'Alle' && a.kategorie !== f.kategorie) return false;
  // Kleidergröße gilt für alles, was eine Kleidergröße hat (Kleider, Jacken, Lingerie)
  if (f.deGroesse !== null && a.deGroesse !== null && a.deGroesse !== f.deGroesse) return false;
  if (f.zustaende.length > 0 && !f.zustaende.includes(a.zustand)) return false;
  if (a.preis < f.minPreis) return false;
  if (f.maxPreis < MAX_PREIS && a.preis > f.maxPreis) return false;
  // Brautkleid-Filter: Wer danach filtert, sucht ein Kleid. Andere Artikel fallen dann weg.
  if (kleidFilterAktiv(f)) {
    const k = a.kleid;
    if (a.kategorie !== 'Brautkleid' || !k) return false;
    if (f.umfang !== 'Alle' && k.umfang !== f.umfang) return false;
    if (f.schnitte.length > 0 && !f.schnitte.includes(k.schnitt)) return false;
    if (f.stile.length > 0 && !f.stile.some((st) => k.stile.includes(st))) return false;
    if (f.extras.length > 0 && !f.extras.every((e) => k.extras.includes(e))) return false;
    if (f.nurGereinigt && a.gereinigt !== true) return false;
  }
  // Brautschuh-Filter: genauso, andere Artikel fallen dann weg.
  if (schuhFilterAktiv(f)) {
    const s = a.schuh;
    if (a.kategorie !== 'Brautschuhe' || !s) return false;
    if (!eineVon(f.schuhGroessen, [s.groesseEU])) return false;
    if (!eineVon(f.modelle, [s.modell])) return false;
    if (!eineVon(f.absatzhoehen, [s.absatzhoehe])) return false;
    if (!eineVon(f.schuhMaterialien, s.materialien)) return false;
    if (!eineVon(f.absatzformen, [s.absatzform])) return false;
    if (!eineVon(f.passformen, [s.passform])) return false;
    if (!eineVon(f.spitzen, [s.spitze])) return false;
    if (!eineVon(f.verzierungen, s.verzierungen)) return false;
    if (!eineVon(f.schuhStile, s.stile)) return false;
  }
  // Schleier-Filter
  if (schleierFilterAktiv(f)) {
    const v = a.schleier;
    if (a.kategorie !== 'Schleier' || !v) return false;
    if (!eineVon(f.schleierLaengen, [v.laenge])) return false;
    if (f.schleierCmVon !== null && (v.laengeCm === undefined || v.laengeCm < f.schleierCmVon)) return false;
    if (f.schleierCmBis !== null && (v.laengeCm === undefined || v.laengeCm > f.schleierCmBis)) return false;
    if (!eineVon(f.schleierFormen, [v.form])) return false;
    if (!eineVon(f.schleierFarben, [v.farbe])) return false;
    if (!eineVon(f.schleierMaterialien, v.materialien)) return false;
    if (!eineVon(f.schleierVerzierungen, v.verzierungen)) return false;
    if (!eineVon(f.schleierStile, v.stile)) return false;
  }
  // Schmuck- und Accessoire-Filter
  if (schmuckFilterAktiv(f)) {
    const m = a.schmuck;
    if ((a.kategorie !== 'Schmuck' && a.kategorie !== 'Accessoires') || !m) return false;
    if (f.schmuckUmfang !== 'Alle' && m.umfang !== f.schmuckUmfang) return false;
    if (!eineVon(f.schmuckArten, [m.art])) return false;
    if (!eineVon(f.schmuckFarben, m.farben)) return false;
    if (!eineVon(f.schmuckMaterialien, m.materialien)) return false;
    if (!eineVon(f.schmuckStile, m.stile)) return false;
  }
  if (f.farbtoene.length > 0 && (!a.farbton || !f.farbtoene.includes(a.farbton))) return false;
  if (f.marke.trim() && !a.marke.toLowerCase().includes(f.marke.trim().toLowerCase())) return false;
  if (f.suche.trim()) {
    const text = `${a.titel} ${a.marke} ${a.material.map((m) => m.name).join(' ')}`.toLowerCase();
    if (!text.includes(f.suche.trim().toLowerCase())) return false;
  }
  return true;
}

export function AppZustandProvider({ children }: { children: ReactNode }) {
  const [filter, setFilterState] = useState<Filter>(STANDARD_FILTER);
  const { session, setGast } = useKonto();
  const meineId = session?.user.id ?? null;
  const [alleArtikel, setAlleArtikel] = useState<Artikel[]>(BEISPIELE_ZEIGEN ? BEISPIEL_ARTIKEL : []);
  const [laedtAnzeigen, setLaedtAnzeigen] = useState(false);
  const [favoriten, setFavoriten] = useState<string[]>([]);
  const [favoritenDienstleister, setFavoritenDienstleister] = useState<string[]>([]);
  const [eigeneMarken, setEigeneMarken] = useState<Record<string, string[]>>({});
  const [demoMitteilungen, setMitteilungen] = useState<Mitteilung[]>([]);
  const [herzenFuerMich, setHerzenFuerMich] = useState<HerzMitteilung[]>([]);
  // Gelesen-Stand: wird auf dem Handy gespeichert, damit er nach dem Neustart noch stimmt
  const [chatGelesenBis, setChatGelesenBis] = useState<Record<string, number>>({});
  const [benachrichtigungenGelesenBis, setBenachrichtigungenGelesenBis] = useState(0);
  useEffect(() => {
    AsyncStorage.multiGet(['chat-gelesen', 'benachrichtigungen-gelesen']).then(([[, chats], [, ben]]) => {
      if (chats) setChatGelesenBis(JSON.parse(chats));
      // Beim allerersten Start gelten alte Benachrichtigungen als gelesen
      if (ben) setBenachrichtigungenGelesenBis(Number(ben));
      else {
        const jetzt = Date.now();
        setBenachrichtigungenGelesenBis(jetzt);
        AsyncStorage.setItem('benachrichtigungen-gelesen', String(jetzt));
      }
    });
  }, []);
  const mitteilungen = useMemo<Mitteilung[]>(
    () =>
      [
        ...herzenFuerMich.map((h) => ({ ...h, gelesen: h.zeit <= benachrichtigungenGelesenBis })),
        ...demoMitteilungen,
      ].sort((a, b) => b.zeit - a.zeit),
    [herzenFuerMich, demoMitteilungen, benachrichtigungenGelesenBis],
  );
  const [gespraeche, setGespraeche] = useState<Gespraech[]>([]);
  const [standort, setStandortState] = useState<Standort>({ status: 'unbekannt' });
  // Eine selbst gewählte Stadt merkt sich die App. Ist das GPS schon erlaubt, holt sie den Standort beim Start still neu.
  const setStandort = useCallback((s: Standort) => {
    setStandortState(s);
    if (s.status === 'erlaubt' && s.manuell) AsyncStorage.setItem('standort-stadt', JSON.stringify(s));
    else if (s.status === 'erlaubt') AsyncStorage.removeItem('standort-stadt');
  }, []);
  useEffect(() => {
    (async () => {
      const gespeichert = await AsyncStorage.getItem('standort-stadt');
      if (gespeichert) return setStandortState(JSON.parse(gespeichert));
      const s = await standortHolen(false);
      if (s.status === 'erlaubt') setStandortState(s);
    })();
  }, []);
  // Von hier aus werden die km gerechnet: eigener Standort, sonst vorerst Linz
  const mitteBreite = standort.status === 'erlaubt' ? standort.breite : 48.306;
  const mitteLaenge = standort.status === 'erlaubt' ? standort.laenge : 14.286;

  // Echte Anzeigen laden; die Beispiele (ohne "echt") bleiben dahinter stehen
  const anzeigenNeuLaden = useCallback(async () => {
    setLaedtAnzeigen(true);
    const [{ artikel: alleEchten, meineHerzen, herzenFuerMich: herzen }, blockiert] = await Promise.all([
      anzeigenLaden(meineId, { breite: mitteBreite, laenge: mitteLaenge }),
      meineId ? blockierteLaden() : Promise.resolve([] as string[]),
    ]);
    // Anzeigen von blockierten Personen nicht zeigen
    const echte = alleEchten.filter((a) => !a.verkaeuferinId || !blockiert.includes(a.verkaeuferinId));
    setHerzenFuerMich(herzen);
    const echteIds = new Set(echte.map((a) => a.id));
    setAlleArtikel((alt) => [...echte, ...alt.filter((a) => !a.echt)]);
    // Meine Herzen bei echten Anzeigen kommen aus Supabase, die bei Beispielen bleiben
    setFavoriten((alt) => [...alt.filter((id) => !echteIds.has(id)), ...meineHerzen]);
    setLaedtAnzeigen(false);
  }, [meineId, mitteBreite, mitteLaenge]);

  useEffect(() => {
    anzeigenNeuLaden();
    // Kommt die App wieder in den Vordergrund: neu laden (neue Herzen, neue Anzeigen)
    const abo = AppState.addEventListener('change', (z) => {
      if (z === 'active') anzeigenNeuLaden();
    });
    return () => abo.remove();
  }, [anzeigenNeuLaden]);

  // Echte Chats laden und bei neuen Nachrichten sofort aktualisieren
  const gespraecheNeuLaden = useCallback(async () => {
    const [geladen, blockiert] = meineId ? await Promise.all([gespraecheLaden(meineId), blockierteLaden()]) : [[], []];
    const echte = geladen.filter((g) => !g.andereId || !blockiert.includes(g.andereId));
    setGespraeche((alt) => [...echte, ...alt.filter((g) => !g.echt)]);
  }, [meineId]);

  useEffect(() => {
    gespraecheNeuLaden();
    if (!meineId) return;
    return aufNachrichtenHoeren(() => gespraecheNeuLaden());
  }, [meineId, gespraecheNeuLaden]);

  /** Neue Nachricht von der anderen Person, seit ich den Chat zuletzt geöffnet habe? */
  function chatUngelesen(g: Gespraech): boolean {
    const letzte = g.nachrichten[g.nachrichten.length - 1];
    return !!letzte && letzte.von === 'sie' && letzte.zeit > (chatGelesenBis[g.id] ?? 0);
  }

  /** Ohne Konto: freundlich zur Anmeldung einladen */
  const anmeldenFragen = (wofuer: string) =>
    Alert.alert('Kostenloses Konto', `Um ${wofuer}, brauchst du ein kostenloses Konto.`, [
      { text: 'Später', style: 'cancel' },
      { text: 'Anmelden', onPress: () => setGast(false) },
    ]);

  /** Echten Chat zum Artikel holen/anlegen (nur bei echten Anzeigen mit Konto) */
  async function echterChat(artikelId: string): Promise<string | null> {
    const a = alleArtikel.find((x) => x.id === artikelId);
    if (!a?.echt || !a.verkaeuferinId || !meineId) return null;
    return gespraechHolenOderAnlegen(artikelId, a.verkaeuferinId, meineId);
  }
  // Paket und Guthaben kommen vom Server. Auf dem Handy liegt nur der letzte Stand, damit beim Start gleich etwas da ist.
  const [letzterStand, setKauf] = useState<Stand>({ plan: 'basis', guthaben: 0 });
  // false = 08_absicherung.sql fehlt noch: dann gelten Käufe wie im Prototyp nur auf diesem Handy
  const [serverPrueft, setServerPrueft] = useState(true);
  useEffect(() => {
    AsyncStorage.getItem('kaeufe').then((t) => t && setKauf(JSON.parse(t))).catch(() => {});
  }, []);
  const kaufSetzen = useCallback((f: (k: Stand) => Stand) =>
    setKauf((alt) => {
      const neu = f(alt);
      AsyncStorage.setItem('kaeufe', JSON.stringify(neu)).catch(() => {});
      return neu;
    }), []);
  const kontoRef = useRef(meineId);
  kontoRef.current = meineId;
  const standNeuLaden = useCallback(async () => {
    if (!meineId) return;
    const s = await standLaden();
    if (kontoRef.current !== meineId || s === null) return; // inzwischen abgemeldet oder keine Verbindung
    setServerPrueft(s !== 'fehlt');
    if (s !== 'fehlt') kaufSetzen(() => s);
  }, [meineId, kaufSetzen]);
  useEffect(() => {
    standNeuLaden();
    const abo = AppState.addEventListener('change', (z) => {
      if (z === 'active') standNeuLaden();
    });
    return () => abo.remove();
  }, [standNeuLaden]);
  // Ohne Konto gibt es immer nur die Basis
  const kauf: Stand = useMemo(() => (meineId ? letzterStand : { plan: 'basis', guthaben: 0 }), [meineId, letzterStand]);

  /** Kaufen und den neuen Stand holen. lokal = was im Prototyp ohne Server-Prüfung passiert */
  async function einkaufen(produkt: Produkt, lokal: (k: Stand) => Stand): Promise<boolean> {
    if (!meineId) {
      anmeldenFragen('Pakete zu holen');
      return false;
    }
    if (!serverPrueft) {
      kaufSetzen(lokal);
      return true;
    }
    const fehler = await kaufen(produkt);
    if (fehler) Alert.alert('Noch nicht möglich', fehler);
    else await standNeuLaden();
    return !fehler;
  }

  /** Boost für eine gespeicherte Anzeige buchen */
  async function boostBuchen(artikelId: string, preis: number): Promise<string | null> {
    if (serverPrueft) return kaufen(boosterProdukt(preis), artikelId);
    await boostSpeichern(artikelId, Date.now() + BOOSTER_TAGE * TAG);
    return null;
  }
  const premium = kauf.plan !== 'basis';
  // Zeitpunkte, an denen ich eine NEUE Verkäuferin angeschrieben habe
  // (auf dem Handy gespeichert, damit Neuladen nichts zurücksetzt; echte Chats zählen zusätzlich über den Server)
  const [anfragen, setAnfragenRoh] = useState<{ verkaeuferin: string; zeit: number }[]>([]);
  useEffect(() => {
    AsyncStorage.getItem('anfragen').then((t) => t && setAnfragenRoh(JSON.parse(t))).catch(() => {});
  }, []);
  const setAnfragen = (f: (a: { verkaeuferin: string; zeit: number }[]) => { verkaeuferin: string; zeit: number }[]) =>
    setAnfragenRoh((alt) => {
      const neu = f(alt).filter((x) => x.zeit > Date.now() - 7 * TAG);
      AsyncStorage.setItem('anfragen', JSON.stringify(neu)).catch(() => {});
      return neu;
    });
  const [mappen, setMappen] = useState<Mappe[]>(START_MAPPEN);

  const mappeAendern = (mappeId: string, f: (m: Mappe) => Mappe) =>
    setMappen((alt) => alt.map((m) => (m.id === mappeId ? f(m) : m)));

  /** Stimme von "wer" setzen (an = true) oder umschalten (an = undefined) */
  const stimmeSetzen = (m: Mappe, artikelId: string, wer: string, an?: boolean): Mappe => {
    const liste = m.stimmen[artikelId] ?? [];
    const hat = liste.includes(wer);
    const soll = an ?? !hat;
    if (soll === hat) return m;
    return { ...m, stimmen: { ...m.stimmen, [artikelId]: soll ? [...liste, wer] : liste.filter((w) => w !== wer) } };
  };

  const neueId = () => String(Date.now()) + Math.random().toString(36).slice(2, 6);

  // Jemand merkt einen Artikel: Zähler hoch und Mitteilung an die Verkäuferin.
  // Im Prototyp gibt es nur mich, darum bekomme ich die Mitteilung nur für meine eigenen Artikel.
  // Echte Push-Mitteilungen aufs Handy kommen mit dem Server (Supabase).
  function vonAnderenGemerkt(artikelId: string, titel: string, wer: string) {
    setAlleArtikel((alt) => alt.map((a) => (a.id === artikelId ? { ...a, likes: (a.likes ?? 0) + 1 } : a)));
    setMitteilungen((alt) => [
      { id: neueId(), artikelId, text: `${wer} hat „${titel}“ gemerkt ♡`, zeit: Date.now(), gelesen: false },
      ...alt,
    ]);
  }

  function gespraechFinden(alt: Gespraech[], artikelId: string): [Gespraech[], string] {
    const da = alt.find((g) => g.artikelId === artikelId);
    if (da) return [alt, da.id];
    const artikel = alleArtikel.find((a) => a.id === artikelId);
    const neu: Gespraech = { id: neueId(), artikelId, mit: artikel?.verkaeuferin ?? 'Verkäuferin', nachrichten: [] };
    const wer = artikel?.verkaeuferin ?? 'Verkäuferin';
    setAnfragen((a) => (a.some((x) => x.verkaeuferin === wer && x.zeit > Date.now() - 7 * TAG) ? a : [...a, { verkaeuferin: wer, zeit: Date.now() }]));
    return [[neu, ...alt], neu.id];
  }

  const wert = useMemo<AppZustand>(
    () => ({
      filter,
      setFilter: (aenderung) => setFilterState((alt) => kategorieWechseln(alt, { ...alt, ...aenderung })),
      resetFilter: () => setFilterState(STANDARD_FILTER),
      alleArtikel,
      // Verkaufte Artikel sieht nur die Verkäuferin selbst (in ihrem Profil, ausgegraut)
      gefilterteArtikel: alleArtikel.filter((a) => a.status !== 'verkauft' && passtZumFilter(a, filter)).sort(nachRanking),
      anzeigenNeuLaden,
      laedtAnzeigen,
      artikelHinzufuegen: async (a) => {
        // Mit Konto: echt in Supabase speichern und danach neu laden
        if (meineId) {
          const neu = await anzeigeSpeichern(a, meineId);
          if ('fehler' in neu) return neu;
          const boostFehler = a.boostBis ? await boostBuchen(neu.id, a.preis) : null;
          await anzeigenNeuLaden();
          return { fehler: null, boostFehler };
        }
        const id = String(Date.now());
        setAlleArtikel((alt) => [{ ...a, id, likes: 0 }, ...alt]);
        if (!BEISPIELE_ZEIGEN) return { fehler: null };
        // DEMO: Nach ein paar Sekunden merkt sich jemand deinen neuen Artikel, damit du die Mitteilung siehst.
        setTimeout(() => vonAnderenGemerkt(id, a.titel, 'Lena aus Augsburg (Demo)'), 8000);
        return { fehler: null };
      },
      artikelAendern: async (id, a) => {
        const vorher = alleArtikel.find((x) => x.id === id);
        if (!vorher) return { fehler: 'Die Anzeige wurde nicht gefunden.' };
        if (vorher.echt && meineId) {
          const fehler = await anzeigeAktualisieren(id, a, vorher, meineId);
          if (fehler) return { fehler };
          const boostFehler = a.boostBis && a.boostBis !== vorher.boostBis ? await boostBuchen(id, a.preis) : null;
          await anzeigenNeuLaden();
          return { fehler: null, boostFehler };
        }
        setAlleArtikel((alt) => alt.map((x) => (x.id === id ? { ...x, ...a, id } : x)));
        return { fehler: null };
      },
      artikelLoeschen: async (id) => {
        const vorher = alleArtikel.find((x) => x.id === id);
        if (vorher?.echt && meineId) {
          const fehler = await anzeigeLoeschen(id, meineId);
          if (fehler) return fehler;
        }
        setAlleArtikel((alt) => alt.filter((x) => x.id !== id));
        return null;
      },
      favoriten,
      favoritUmschalten: (id) => {
        const echt = alleArtikel.find((a) => a.id === id)?.echt;
        if (echt && !meineId) return anmeldenFragen('Lieblingsstücke mit einem Herz zu speichern');
        const an = !favoriten.includes(id);
        setFavoriten((alt) => (an ? [...alt, id] : alt.filter((x) => x !== id)));
        if (echt) herzSpeichern(id, an);
      },
      eigeneMarken,
      markeAnlegen: (schluessel, name) =>
        setEigeneMarken((alt) => {
          const liste = alt[schluessel] ?? [];
          if (liste.some((m) => m.toLowerCase() === name.toLowerCase())) return alt;
          return { ...alt, [schluessel]: [...liste, name] };
        }),
      favoritenDienstleister,
      dienstleisterFavoritUmschalten: (id) =>
        setFavoritenDienstleister((alt) => (alt.includes(id) ? alt.filter((x) => x !== id) : [...alt, id])),
      likeAnzahl: (a) => (a.likes ?? 0) + (favoriten.includes(a.id) ? 1 : 0),
      mitteilungen,
      mitteilungenGelesen: () => {
        setMitteilungen((alt) => alt.map((m) => ({ ...m, gelesen: true })));
        const jetzt = Date.now();
        setBenachrichtigungenGelesenBis(jetzt);
        AsyncStorage.setItem('benachrichtigungen-gelesen', String(jetzt));
      },
      chatUngelesen,
      chatGelesen: (gespraechId) => {
        setChatGelesenBis((alt) => {
          const neu = { ...alt, [gespraechId]: Date.now() };
          AsyncStorage.setItem('chat-gelesen', JSON.stringify(neu));
          return neu;
        });
      },
      ungelesenNachrichten: gespraeche.filter(chatUngelesen).length,
      ungelesenBenachrichtigungen: mitteilungen.filter((m) => !m.gelesen).length,
      gespraeche,
      gespraecheNeuLaden,
      personBlockieren: async (personId) => {
        const fehler = await blockierenSpeichern(personId);
        if (!fehler) await Promise.all([anzeigenNeuLaden(), gespraecheNeuLaden()]);
        return fehler;
      },
      gespraechOeffnen: async (artikelId) => {
        const echtId = await echterChat(artikelId);
        if (echtId) {
          await gespraecheNeuLaden();
          return echtId;
        }
        const [liste, id] = gespraechFinden(gespraeche, artikelId);
        setGespraeche(liste);
        return id;
      },
      angebotSenden: async (artikelId, betrag) => {
        const echtId = await echterChat(artikelId);
        if (echtId) {
          await nachrichtSchicken(echtId, { art: 'angebot', betrag });
          await gespraecheNeuLaden();
          return echtId;
        }
        const [liste, id] = gespraechFinden(gespraeche, artikelId);
        const nachricht: Nachricht = { id: neueId(), von: 'ich', zeit: Date.now(), angebot: { betrag, status: 'offen' } };
        setGespraeche(liste.map((g) => (g.id === id ? { ...g, nachrichten: [...g.nachrichten, nachricht] } : g)));
        return id;
      },
      reservierungAnfragen: async (artikelId) => {
        const echtId = await echterChat(artikelId);
        if (echtId) {
          await nachrichtSchicken(echtId, { art: 'reservierung' });
          await gespraecheNeuLaden();
          return echtId;
        }
        const [liste, id] = gespraechFinden(gespraeche, artikelId);
        const nachricht: Nachricht = { id: neueId(), von: 'ich', zeit: Date.now(), reservierung: { status: 'offen' } };
        setGespraeche(liste.map((g) => (g.id === id ? { ...g, nachrichten: [...g.nachrichten, nachricht] } : g)));
        return id;
      },
      reservierungBeantworten: (gespraechId, nachrichtId, status) => {
        const g = gespraeche.find((x) => x.id === gespraechId);
        if (g?.echt) antwortSpeichern(nachrichtId, status);
        setGespraeche((alt) =>
          alt.map((x) =>
            x.id !== gespraechId
              ? x
              : { ...x, nachrichten: x.nachrichten.map((n) => (n.id === nachrichtId && n.reservierung ? { ...n, reservierung: { status } } : n)) },
          ),
        );
        if (g && status === 'angenommen') {
          setAlleArtikel((alt) => alt.map((a) => (a.id === g.artikelId ? { ...a, status: 'reserviert' } : a)));
          // Nur die Verkäuferin darf ihren Artikel ändern
          if (g.echt && g.ichVerkaufe) statusSpeichern(g.artikelId, 'reserviert');
        }
      },
      artikelStatusSetzen: (artikelId, status) => {
        setAlleArtikel((alt) => alt.map((a) => (a.id === artikelId ? { ...a, status } : a)));
        if (alleArtikel.find((a) => a.id === artikelId)?.echt) statusSpeichern(artikelId, status);
      },
      angebotBeantworten: (gespraechId, nachrichtId, status) => {
        if (gespraeche.find((x) => x.id === gespraechId)?.echt) antwortSpeichern(nachrichtId, status);
        setGespraeche((alt) =>
          alt.map((g) =>
            g.id !== gespraechId
              ? g
              : {
                  ...g,
                  nachrichten: g.nachrichten.map((n) =>
                    n.id === nachrichtId && n.angebot ? { ...n, angebot: { ...n.angebot, status } } : n,
                  ),
                },
          ),
        );
      },
      nachrichtSenden: (gespraechId, text) => {
        const echt = gespraeche.find((g) => g.id === gespraechId)?.echt;
        if (echt) {
          nachrichtSchicken(gespraechId, { art: 'text', text })
            .then(() => gespraecheNeuLaden())
            .catch((e) => Alert.alert('Nachricht nicht gesendet', e instanceof Error ? e.message : ''));
        }
        setGespraeche((alt) =>
          alt.map((g) =>
            g.id === gespraechId
              ? { ...g, nachrichten: [...g.nachrichten, { id: neueId(), von: 'ich', zeit: Date.now(), text }] }
              : g,
          ),
        );
      },
      standort,
      setStandort,
      plan: kauf.plan,
      premium,
      anprobenGuthaben: kauf.guthaben,
      planKaufen: (neu) =>
        einkaufen(neu, (k) => ({
          // Gold bleibt Gold; Premium → Gold ist ein Upgrade
          plan: k.plan === 'gold' ? 'gold' : neu,
          guthaben: k.guthaben + PAKETE[neu].anproben,
        })),
      anprobenKaufen: (anzahl) => einkaufen(`anproben_${anzahl}`, (k) => ({ ...k, guthaben: k.guthaben + anzahl })),
      standNeuLaden,
      // Frei: Premium, ein Chat, der schon läuft, eine Verkäuferin, die ich diese Woche schon angeschrieben habe,
      // oder noch eine freie Verkäuferin in dieser Woche. Wie viele Nachrichten, ist egal.
      darfSchreiben: (artikelId) => {
        if (premium || gespraeche.some((g) => g.artikelId === artikelId)) return true;
        const a = alleArtikel.find((x) => x.id === artikelId);
        // Echte Verkäuferinnen erkennt die App an der Konto-Nummer, Beispiele am Namen
        const wer = a?.verkaeuferinId ?? a?.verkaeuferin;
        const meineKaeufe = gespraeche.filter((g) => !g.ichVerkaufe);
        if (meineKaeufe.some((g) => (g.verkaeuferinId ?? g.mit) === wer)) return true;
        // Wen habe ich in den letzten 7 Tagen zum ersten Mal angeschrieben? (Echte Chats prüft zusätzlich der Server)
        const seit = Date.now() - 7 * TAG;
        const neueDieseWoche = new Set([
          ...anfragen.filter((x) => x.zeit > seit).map((x) => x.verkaeuferin),
          ...meineKaeufe
            .filter((g) => g.echt && !meineKaeufe.some((h) => h.verkaeuferinId === g.verkaeuferinId && (h.erstellt ?? 0) <= seit))
            .map((g) => g.verkaeuferinId!),
        ]);
        return neueDieseWoche.size < GRATIS_VERKAEUFERINNEN_PRO_WOCHE;
      },
      mappen,
      mappeAnlegen: (name, gemeinsam, inhalt) => {
        const id = neueId();
        setMappen((alt) => [...alt, { id, name, art: gemeinsam ? 'gemeinsam' : 'eigene', inhalt, eintraege: [], mitglieder: [ICH], stimmen: {} }]);
        return id;
      },
      mappeLoeschen: (mappeId) => setMappen((alt) => alt.filter((m) => m.id !== mappeId || m.art === 'engere')),
      mappenEintragUmschalten: (mappeId, artikelId) =>
        mappeAendern(mappeId, (m) =>
          m.eintraege.some((e) => e.artikelId === artikelId)
            ? { ...m, eintraege: m.eintraege.filter((e) => e.artikelId !== artikelId) }
            : { ...m, eintraege: [...m.eintraege, { artikelId, von: ICH }] },
        ),
      inEngereVerschieben: (vonMappeId, artikelId) =>
        setMappen((alt) =>
          alt.map((m) => {
            if (m.art === 'engere') {
              return m.eintraege.some((e) => e.artikelId === artikelId) ? m : { ...m, eintraege: [...m.eintraege, { artikelId, von: ICH }] };
            }
            if (m.id === vonMappeId) return { ...m, eintraege: m.eintraege.filter((e) => e.artikelId !== artikelId) };
            return m;
          }),
        ),
      stimmeUmschalten: (mappeId, artikelId) => mappeAendern(mappeId, (m) => stimmeSetzen(m, artikelId, ICH)),
      mappeGeteilt: (mappeId) => {
        if (!BEISPIELE_ZEIGEN) return; // nie erfundene Stimmen in der echten App
        // DEMO: Ein paar Sekunden nach dem Teilen stimmen zwei Personen über den Link ab.
        const demo: [string, number][] = [['Anna (Brautjungfer)', 5000], ['Mama', 9000]];
        demo.forEach(([wer, ms], i) =>
          setTimeout(
            () =>
              setMappen((alt) =>
                alt.map((m) => {
                  if (m.id !== mappeId || m.eintraege.length === 0) return m;
                  const ziel = m.eintraege[i % m.eintraege.length].artikelId;
                  return stimmeSetzen(m, ziel, wer, true);
                }),
              ),
            ms,
          ),
        );
      },
      freundinEingeladen: (mappeId) => {
        if (!BEISPIELE_ZEIGEN) return; // nie erfundene Mitglieder in der echten App
        // DEMO: Julia nimmt die Einladung an und legt ein Kleid in die Mappe.
        setTimeout(
          () =>
            setMappen((alt) =>
              alt.map((m) => {
                if (m.id !== mappeId) return m;
                const mitglieder = m.mitglieder.includes('Julia') ? m.mitglieder : [...m.mitglieder, 'Julia'];
                const kleid = m.inhalt !== 'artikel' ? undefined : alleArtikel.find(
                  (a) => a.kategorie === 'Brautkleid' && a.verkaeuferin !== ICH && !m.eintraege.some((e) => e.artikelId === a.id),
                );
                const eintraege = kleid ? [...m.eintraege, { artikelId: kleid.id, von: 'Julia' }] : m.eintraege;
                return { ...m, mitglieder, eintraege };
              }),
            ),
          6000,
        );
      },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [filter, alleArtikel, favoriten, favoritenDienstleister, eigeneMarken, mitteilungen, gespraeche, standort, kauf, premium, serverPrueft, standNeuLaden, anfragen, mappen, meineId, laedtAnzeigen, anzeigenNeuLaden, gespraecheNeuLaden, chatGelesenBis],
  );

  return <Kontext.Provider value={wert}>{children}</Kontext.Provider>;
}

export function useAppZustand() {
  const k = useContext(Kontext);
  if (!k) throw new Error('useAppZustand muss innerhalb von AppZustandProvider benutzt werden');
  return k;
}
