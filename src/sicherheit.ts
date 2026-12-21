// Melden und Blockieren (Tabellen meldungen und blockierungen, siehe supabase/03_melden_blockieren.sql).
import { supabase } from './supabase';

export const MELDE_GRUENDE = [
  'Neuware oder Fälschung',
  'Betrugsverdacht',
  'Falsche Angaben zum Artikel',
  'Unangemessene Fotos oder Texte',
  'Belästigung oder Beleidigung',
  'Spam oder Werbung',
  'Sonstiges',
] as const;

/** Anzeige oder Person melden. Gibt eine Fehlermeldung oder null zurück. */
export async function meldungSenden(m: { artikelId?: string; personId?: string; grund: string; text: string }): Promise<string | null> {
  const { error } = await supabase.from('meldungen').insert({
    artikel_id: m.artikelId ?? null,
    gemeldete_id: m.personId ?? null,
    grund: m.grund,
    text: m.text.trim(),
  });
  return error ? error.message : null;
}

/** Wen habe ich blockiert? (Konto-Nummern) */
export async function blockierteLaden(): Promise<string[]> {
  const { data, error } = await supabase.from('blockierungen').select('blockiert_id');
  if (error || !data) return [];
  return (data as { blockiert_id: string }[]).map((b) => b.blockiert_id);
}

export async function blockieren(personId: string): Promise<string | null> {
  const { error } = await supabase.from('blockierungen').insert({ blockiert_id: personId });
  return error && !error.message.includes('duplicate') ? error.message : null;
}
