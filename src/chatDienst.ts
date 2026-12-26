// Herzen und Chats in Supabase: laden, anlegen, Nachrichten schicken und beantworten.
// Tabellen: likes, gespraeche, nachrichten (siehe supabase/01_grundlage.sql).
import type { AngebotStatus, Gespraech, Nachricht } from './appZustand';
import { supabase } from './supabase';

// ── Herzen ──

/** Herz setzen (an = true) oder entfernen */
export async function herzSpeichern(artikelId: string, an: boolean): Promise<void> {
  const { error } = an
    ? await supabase.from('likes').insert({ artikel_id: artikelId })
    : await supabase.from('likes').delete().eq('artikel_id', artikelId);
  if (error && !error.message.includes('duplicate')) console.log('Herz speichern fehlgeschlagen:', error.message);
}

// ── Chats ──

type NachrichtZeile = {
  id: string;
  absender_id: string;
  art: 'text' | 'angebot' | 'reservierung';
  text: string;
  betrag: number | null;
  status: AngebotStatus | null;
  erstellt_am: string;
};
type GespraechZeile = {
  id: string;
  artikel_id: string;
  kaeuferin_id: string;
  verkaeuferin_id: string;
  erstellt_am: string;
  kaeuferin: { name: string; bild_url?: string | null } | null;
  verkaeuferin: { name: string; bild_url?: string | null } | null;
  nachrichten: NachrichtZeile[];
};

function zuNachricht(n: NachrichtZeile, meineId: string): Nachricht {
  const basis = { id: n.id, von: n.absender_id === meineId ? ('ich' as const) : ('sie' as const), zeit: new Date(n.erstellt_am).getTime() };
  if (n.art === 'angebot') return { ...basis, angebot: { betrag: Number(n.betrag ?? 0), status: n.status ?? 'offen' } };
  if (n.art === 'reservierung') return { ...basis, reservierung: { status: n.status ?? 'offen' } };
  return { ...basis, text: n.text };
}

/** Alle meine Chats (als Käuferin und als Verkäuferin), neueste Nachricht zuerst */
export async function gespraecheLaden(meineId: string): Promise<Gespraech[]> {
  const abfrage = (p: string) =>
    supabase
      .from('gespraeche')
      .select(
        `id, artikel_id, kaeuferin_id, verkaeuferin_id, erstellt_am, kaeuferin:profile!kaeuferin_id(${p}), verkaeuferin:profile!verkaeuferin_id(${p}), nachrichten(id, absender_id, art, text, betrag, status, erstellt_am)`,
      )
      .order('erstellt_am', { ascending: false });
  let { data, error } = await abfrage('name, bild_url');
  // Falls die Spalte bild_url (05_profilbild.sql) noch fehlt: ohne Profilbilder laden
  if (error) ({ data, error } = await abfrage('name'));
  if (error || !data) {
    console.log('Chats laden fehlgeschlagen:', error?.message);
    return [];
  }
  const liste = (data as unknown as GespraechZeile[]).map<Gespraech>((g) => {
    const ichVerkaufe = g.verkaeuferin_id === meineId;
    const nachrichten = [...(g.nachrichten ?? [])]
      .sort((a, b) => a.erstellt_am.localeCompare(b.erstellt_am))
      .map((n) => zuNachricht(n, meineId));
    return {
      id: g.id,
      artikelId: g.artikel_id,
      mit: (ichVerkaufe ? g.kaeuferin?.name : g.verkaeuferin?.name) || (ichVerkaufe ? 'Käuferin' : 'Verkäuferin'),
      mitBild: (ichVerkaufe ? g.kaeuferin?.bild_url : g.verkaeuferin?.bild_url) ?? null,
      nachrichten,
      echt: true,
      ichVerkaufe,
      verkaeuferinId: g.verkaeuferin_id,
      andereId: ichVerkaufe ? g.kaeuferin_id : g.verkaeuferin_id,
      erstellt: new Date(g.erstellt_am).getTime(),
    };
  });
  // Chats mit der neuesten Nachricht nach oben
  const zuletzt = (g: Gespraech) => g.nachrichten[g.nachrichten.length - 1]?.zeit ?? g.erstellt ?? 0;
  return liste.sort((a, b) => zuletzt(b) - zuletzt(a));
}

/** In der Basis sind für diese Woche schon alle freien Verkäuferinnen angeschrieben (prüft der Server) */
export class WochenlimitFehler extends Error {}

/** Meinen Chat zu diesem Artikel holen oder neu anlegen. Gibt die Chat-Nummer zurück (oder wirft einen Fehler). */
export async function gespraechHolenOderAnlegen(artikelId: string, verkaeuferinId: string, meineId: string): Promise<string> {
  const { data: da } = await supabase
    .from('gespraeche')
    .select('id')
    .eq('artikel_id', artikelId)
    .eq('kaeuferin_id', meineId)
    .maybeSingle();
  if (da) return (da as { id: string }).id;
  const { data, error } = await supabase
    .from('gespraeche')
    .insert({ artikel_id: artikelId, verkaeuferin_id: verkaeuferinId })
    .select('id')
    .single();
  if (error?.hint === 'wochenlimit') throw new WochenlimitFehler(error.message);
  if (error || !data) throw new Error(error?.message ?? 'Chat konnte nicht angelegt werden');
  return (data as { id: string }).id;
}

/** Nachricht, Preisvorschlag oder Reservierungsanfrage schicken */
export async function nachrichtSchicken(
  gespraechId: string,
  n: { art: 'text'; text: string } | { art: 'angebot'; betrag: number } | { art: 'reservierung' },
): Promise<void> {
  const zeile: Record<string, unknown> =
    n.art === 'text'
      ? { gespraech_id: gespraechId, art: 'text', text: n.text }
      : n.art === 'angebot'
        ? { gespraech_id: gespraechId, art: 'angebot', betrag: n.betrag, status: 'offen' }
        : { gespraech_id: gespraechId, art: 'reservierung', status: 'offen' };
  const { error } = await supabase.from('nachrichten').insert(zeile);
  if (error) throw new Error(error.message);
}

/** Preisvorschlag oder Reservierung annehmen/ablehnen (darf nur die Empfängerin) */
export async function antwortSpeichern(nachrichtId: string, status: AngebotStatus): Promise<void> {
  const { error } = await supabase.from('nachrichten').update({ status }).eq('id', nachrichtId);
  if (error) console.log('Antwort speichern fehlgeschlagen:', error.message);
}

/** Bei neuen oder geänderten Nachrichten Bescheid geben (Realtime). Gibt eine Abmelde-Funktion zurück. */
export function aufNachrichtenHoeren(neu: () => void): () => void {
  const kanal = supabase
    .channel('nachrichten-' + Math.random().toString(36).slice(2))
    .on('postgres_changes', { event: '*', schema: 'public', table: 'nachrichten' }, () => neu())
    .subscribe();
  return () => {
    supabase.removeChannel(kanal);
  };
}
