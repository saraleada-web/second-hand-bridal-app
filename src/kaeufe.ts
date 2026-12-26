// Pakete, Anproben und Boosts: Der Stand liegt auf dem Server (supabase/08_absicherung.sql), die App liest ihn nur.
// Echte App-Store-Käufe kommen noch. Dann ruft kaufen() den Store auf, und der Server verbucht den geprüften Kauf
// mit "kauf_verbuchen". Bis dahin gehen die Kauf-Knöpfe nur für Konten aus der Tabelle "test_konten".
import type { Plan } from './preise';
import { supabase } from './supabase';

export type Produkt = Exclude<Plan, 'basis'> | `anproben_${number}` | 'boost_200' | 'boost_800' | 'boost_max';
export type Stand = { plan: Plan; guthaben: number };

/** Mein Stand vom Server. 'fehlt' = 08_absicherung.sql ist noch nicht ausgeführt, null = gerade keine Verbindung. */
export async function standLaden(): Promise<Stand | 'fehlt' | null> {
  const { data, error } = await supabase.rpc('mein_stand');
  if (error) return error.code === 'PGRST202' ? 'fehlt' : null;
  return data as Stand;
}

const MELDUNGEN: Record<string, string> = {
  kauf_nicht_moeglich: 'Käufe sind in der App noch nicht freigeschaltet. Es wurde nichts berechnet.',
  falsche_boost_stufe: 'Der Preis deines Artikels hat sich geändert. Bitte probier es noch einmal.',
  artikel_fehlt: 'Diese Anzeige wurde nicht gefunden.',
};

/** Etwas kaufen. Gibt eine Fehlermeldung zurück oder null, wenn alles geklappt hat. */
export async function kaufen(produkt: Produkt, artikelId?: string): Promise<string | null> {
  const { error } = await supabase.rpc('test_kauf', { p_produkt: produkt, p_artikel_id: artikelId ?? null });
  return error ? MELDUNGEN[error.message] ?? 'Das hat gerade nicht geklappt. Bitte probier es gleich noch einmal.' : null;
}
