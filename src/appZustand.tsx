// Der "App-Zustand": Daten, die mehrere Bildschirme gemeinsam brauchen.
// Zum Beispiel stellt der Filter-Bildschirm etwas ein, und die Startseite zeigt das Ergebnis.
import { createContext, ReactNode, useContext, useMemo, useState } from 'react';
import { Artikel, BEISPIEL_ARTIKEL, Extra, Farbton, Kategorie, SchleierMerkmale, SchmuckMerkmale, Schnitt, SchuhMerkmale, Stil, Umfang, Zustand } from './daten';
import { Groessensystem } from './groessen';
import { MAX_UMKREIS_KM } from './theme';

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
  umkreisKm: MAX_UMKREIS_KM,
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

type AppZustand = {
  filter: Filter;
  setFilter: (aenderung: Partial<Filter>) => void;
  resetFilter: () => void;
  alleArtikel: Artikel[];
  gefilterteArtikel: Artikel[];
  artikelHinzufuegen: (a: Omit<Artikel, 'id'>) => void;
  favoriten: string[];
  favoritUmschalten: (id: string) => void;
  /** von Nutzerinnen neu angelegte Marken, je Markenliste (siehe MARKEN_LISTEN) */
  eigeneMarken: Record<string, string[]>;
  markeAnlegen: (liste: string, name: string) => void;
};

const Kontext = createContext<AppZustand | null>(null);

/** Die wichtigste Regel der App: Was das hier nicht besteht, wird nie angezeigt. */
export function passtZumFilter(a: Artikel, f: Filter): boolean {
  if (a.km > MAX_UMKREIS_KM) return false; // harte Grenze 150 km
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
    if (a.kategorie !== 'Brautkleider' || !k) return false;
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
  const [alleArtikel, setAlleArtikel] = useState<Artikel[]>(BEISPIEL_ARTIKEL);
  const [favoriten, setFavoriten] = useState<string[]>([]);
  const [eigeneMarken, setEigeneMarken] = useState<Record<string, string[]>>({});

  const wert = useMemo<AppZustand>(
    () => ({
      filter,
      setFilter: (aenderung) => setFilterState((alt) => ({ ...alt, ...aenderung })),
      resetFilter: () => setFilterState(STANDARD_FILTER),
      alleArtikel,
      gefilterteArtikel: alleArtikel.filter((a) => passtZumFilter(a, filter)).sort((a, b) => a.km - b.km),
      artikelHinzufuegen: (a) => setAlleArtikel((alt) => [{ ...a, id: String(Date.now()) }, ...alt]),
      favoriten,
      favoritUmschalten: (id) =>
        setFavoriten((alt) => (alt.includes(id) ? alt.filter((x) => x !== id) : [...alt, id])),
      eigeneMarken,
      markeAnlegen: (schluessel, name) =>
        setEigeneMarken((alt) => {
          const liste = alt[schluessel] ?? [];
          if (liste.some((m) => m.toLowerCase() === name.toLowerCase())) return alt;
          return { ...alt, [schluessel]: [...liste, name] };
        }),
    }),
    [filter, alleArtikel, favoriten, eigeneMarken],
  );

  return <Kontext.Provider value={wert}>{children}</Kontext.Provider>;
}

export function useAppZustand() {
  const k = useContext(Kontext);
  if (!k) throw new Error('useAppZustand muss innerhalb von AppZustandProvider benutzt werden');
  return k;
}
