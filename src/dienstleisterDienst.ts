// Dienstleister aus Supabase (Tabelle "dienstleister", siehe supabase/06_partnerbereich.sql).
// Die App zeigt sofort, was sie hat (zuletzt geladener Stand, sonst die mitgelieferte Liste),
// und holt im Hintergrund den neuesten Stand. So erscheinen Änderungen der Betriebe ohne App-Update.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { AppState } from 'react-native';
import { ALLE_DIENSTLEISTER, Dienstleister } from './dienstleister';
import { supabase, SUPABASE_URL } from './supabase';

const SPEICHER = 'dienstleister-stand';
const BUCKET = 'partner-fotos';
const PORTION = 1000; // mehr Zeilen gibt Supabase nicht auf einmal zurück
const PAUSE_MS = 5 * 60 * 1000; // höchstens alle 5 Minuten nachsehen

type Zeile = {
  id: string; art: string; unterart: string | null; name: string; ort: string; land: string; breite: number; laenge: number;
  text: string; preis_info: string | null; website: string | null; titelbild: string | null; bilder: string[] | null; oeffentlich: boolean;
};

let liste: Dienstleister[] = ALLE_DIENSTLEISTER;
let marke = ''; // Anzahl + letzte Änderung: ist sie gleich, muss nichts neu geladen werden
let zuletzt = 0;
const zuhoerer = new Set<() => void>();

function setzen(neu: Dienstleister[]) {
  liste = neu;
  zuhoerer.forEach((z) => z());
}

const fotoAdresse = (pfad: string) => `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${pfad}`;

function zuDienstleister(z: Zeile): Dienstleister {
  return {
    id: z.id,
    art: z.art as Dienstleister['art'],
    unterart: (z.unterart ?? undefined) as Dienstleister['unterart'],
    name: z.name,
    ort: z.ort,
    land: z.land as Dienstleister['land'],
    breite: z.breite,
    laenge: z.laenge,
    text: z.text,
    preisInfo: z.preis_info ?? undefined,
    website: z.website ?? undefined,
    titelbild: z.titelbild ? fotoAdresse(z.titelbild) : undefined,
    bilder: z.bilder?.length ? z.bilder.map(fotoAdresse) : undefined,
    oeffentlich: z.oeffentlich,
  };
}

async function nachsehen() {
  if (Date.now() - zuletzt < PAUSE_MS) return;
  zuletzt = Date.now();
  const { data: neueste, count, error } = await supabase
    .from('dienstleister')
    .select('geaendert_am', { count: 'exact' })
    .eq('status', 'sichtbar')
    .order('geaendert_am', { ascending: false })
    .limit(1);
  // Kein Netz oder Tabelle noch nicht angelegt: beim bisherigen Stand bleiben
  if (error || !count) {
    zuletzt = 0;
    return;
  }
  const neueMarke = `${count}-${neueste[0]?.geaendert_am}`;
  if (neueMarke === marke) return;

  const zeilen: Zeile[] = [];
  for (let ab = 0; ab < count; ab += PORTION) {
    const { data, error: f } = await supabase
      .from('dienstleister')
      .select('id, art, unterart, name, ort, land, breite, laenge, text, preis_info, website, titelbild, bilder, oeffentlich')
      .eq('status', 'sichtbar')
      .order('id')
      .range(ab, ab + PORTION - 1);
    if (f) {
      zuletzt = 0;
      return;
    }
    zeilen.push(...(data as Zeile[]));
  }
  // Reihenfolge wie in der mitgelieferten Liste, neue Betriebe am Ende
  const rang = new Map(ALLE_DIENSTLEISTER.map((d, i) => [d.id, i]));
  const platz = (d: Dienstleister) => rang.get(d.id) ?? ALLE_DIENSTLEISTER.length;
  const neu = zeilen.map(zuDienstleister).sort((a, b) => platz(a) - platz(b));
  marke = neueMarke;
  setzen(neu);
  AsyncStorage.setItem(SPEICHER, JSON.stringify({ marke, liste: neu })).catch(() => {});
}

let gestartet = false;
function starten() {
  if (gestartet) return;
  gestartet = true;
  AsyncStorage.getItem(SPEICHER)
    .then((roh) => {
      if (!roh) return;
      const stand = JSON.parse(roh) as { marke: string; liste: Dienstleister[] };
      marke = stand.marke;
      setzen(stand.liste);
    })
    .catch(() => {})
    .finally(() => nachsehen().catch(() => { zuletzt = 0; }));
  AppState.addEventListener('change', (z) => {
    if (z === 'active') nachsehen().catch(() => { zuletzt = 0; });
  });
}

function abonnieren(z: () => void) {
  zuhoerer.add(z);
  starten();
  return () => {
    zuhoerer.delete(z);
  };
}

/** Alle sichtbaren Dienstleister. Aktualisiert den Bildschirm von selbst, wenn es etwas Neues gibt. */
export function useDienstleister(): Dienstleister[] {
  return useSyncExternalStore(abonnieren, () => liste, () => liste);
}

/** Beim Löschen des Kontos: Pflegt dieses Konto auch einen Dienstleister-Eintrag, dessen Fotos und Texte entfernen */
export async function partnerEintraegeEntfernen(meineId: string): Promise<void> {
  const { data } = await supabase.from('dienstleister_partner').select('dienstleister_id').eq('nutzer_id', meineId);
  for (const { dienstleister_id: id } of (data ?? []) as { dienstleister_id: string }[]) {
    await supabase.rpc('partner_eintrag_entfernen', { p_id: id });
    const { data: dateien } = await supabase.storage.from(BUCKET).list(id, { limit: 1000 });
    if (dateien?.length) await supabase.storage.from(BUCKET).remove(dateien.map((d) => `${id}/${d.name}`));
  }
}
