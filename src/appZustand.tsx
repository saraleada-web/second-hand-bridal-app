// Der "App-Zustand": Daten, die mehrere Bildschirme gemeinsam brauchen.
// Zum Beispiel stellt der Filter-Bildschirm etwas ein, und die Startseite zeigt das Ergebnis.
import { createContext, ReactNode, useContext, useMemo, useState } from 'react';
import { Artikel, BEISPIEL_ARTIKEL, Extra, Kategorie, Schnitt, Stil, Umfang, Zustand } from './daten';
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
};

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
};

const Kontext = createContext<AppZustand | null>(null);

/** Die wichtigste Regel der App: Was das hier nicht besteht, wird nie angezeigt. */
export function passtZumFilter(a: Artikel, f: Filter): boolean {
  if (a.km > MAX_UMKREIS_KM) return false; // harte Grenze 150 km
  if (a.km > f.umkreisKm) return false;
  if (f.kategorie !== 'Alle' && a.kategorie !== f.kategorie) return false;
  if (f.deGroesse !== null && a.kategorie === 'Brautkleider' && a.deGroesse !== f.deGroesse) return false;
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
    }),
    [filter, alleArtikel, favoriten],
  );

  return <Kontext.Provider value={wert}>{children}</Kontext.Provider>;
}

export function useAppZustand() {
  const k = useContext(Kontext);
  if (!k) throw new Error('useAppZustand muss innerhalb von AppZustandProvider benutzt werden');
  return k;
}
