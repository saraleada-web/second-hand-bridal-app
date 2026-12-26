// Echte Anzeigen in Supabase: laden, speichern (mit Fotos) und den Status ändern.
// Die Tabelle "artikel" ist in supabase/01_grundlage.sql beschrieben.
// Feste Spalten: Kategorie, Titel, Marke, Preis, Größe, Zustand, Beschreibung, Fotos, Ort, Lage, Status, Boost.
// Alle übrigen Merkmale (Schnitt, Absatz, Schleierlänge, Maße, Set-Teile ...) liegen im Feld "details".
import type { Artikel, ArtikelStatus } from './daten';
import { entfernungKm } from './orte';
import { supabase } from './supabase';

/** Beispiel-Artikel aus dem Prototyp zusätzlich zeigen, solange es noch wenige echte gibt. Vor dem Start auf false setzen.
 *  Damit verschwinden auch die Demo-Stimmen, die Demo-Freundin „Julia“ und das Demo-Herz (siehe appZustand.tsx). */
export const BEISPIELE_ZEIGEN = true;

const BUCKET = 'artikel-fotos';

/** Benachrichtigung „X hat deinen Artikel favorisiert“ */
export type HerzMitteilung = { id: string; artikelId: string; text: string; zeit: number };

type Zeile = {
  id: string;
  verkaeuferin_id: string;
  kategorie: string;
  titel: string;
  marke: string | null;
  preis: number;
  de_groesse: number | null;
  zustand: string | null;
  beschreibung: string;
  details: Partial<Artikel> | null;
  fotos: string[] | null;
  ort: string | null;
  breite: number | null;
  laenge: number | null;
  status: ArtikelStatus;
  boost_bis: string | null;
  versteckt?: boolean;
  erstellt_am: string;
  profile: { name: string; bild_url?: string | null } | null;
  likes: { nutzerin_id: string; erstellt_am: string; profile: { name: string } | null }[] | null;
};

// Diese Felder stehen in eigenen Spalten, alles andere kommt in "details"
const SPALTEN_FELDER = ['id', 'kategorie', 'titel', 'marke', 'preis', 'deGroesse', 'zustand', 'beschreibung', 'fotos', 'ort', 'breite', 'laenge', 'status', 'boostBis', 'versteckt', 'verkaeuferin', 'verkaeuferinId', 'km', 'likes', 'echt'] as const;

function zuDetails(a: Partial<Artikel>): Partial<Artikel> {
  const d: Record<string, unknown> = { ...a };
  for (const f of SPALTEN_FELDER) delete d[f];
  return d as Partial<Artikel>;
}

/** Eine Zeile aus Supabase wird zu einem Artikel, wie die App ihn kennt */
function zuArtikel(z: Zeile, meineId: string | null, mitte: { breite: number; laenge: number }): Artikel {
  const lage = z.breite !== null && z.laenge !== null ? { breite: z.breite, laenge: z.laenge } : null;
  return {
    bildFarbe: '#F5EFE6',
    material: [],
    gereinigt: null,
    kollektion: null,
    ...(z.details ?? {}),
    id: z.id,
    echt: true,
    kategorie: z.kategorie as Artikel['kategorie'],
    titel: z.titel,
    marke: z.marke ?? '',
    preis: Number(z.preis),
    deGroesse: z.de_groesse === null ? null : Number(z.de_groesse),
    zustand: (z.zustand ?? 'Gut') as Artikel['zustand'],
    beschreibung: z.beschreibung,
    fotos: z.fotos ?? [],
    ort: z.ort ?? '',
    breite: lage?.breite,
    laenge: lage?.laenge,
    km: lage ? Math.round(entfernungKm(mitte, lage)) : 0,
    status: z.status,
    boostBis: z.boost_bis ? new Date(z.boost_bis).getTime() : undefined,
    versteckt: z.versteckt ?? false,
    verkaeuferinId: z.verkaeuferin_id,
    // Eigene Anzeigen heißen in der App "Ich" (so erkennen Profil und Detailansicht sie)
    verkaeuferin: z.verkaeuferin_id === meineId ? 'Ich' : z.profile?.name || 'Verkäuferin',
    verkaeuferinBild: z.profile?.bild_url ?? null,
    // Herzen der anderen (mein eigenes zählt die App extra dazu)
    likes: (z.likes ?? []).filter((l) => l.nutzerin_id !== meineId).length,
  };
}

/** Alle Anzeigen laden (neueste zuerst) und welche davon ich geherzt habe. Bei Fehlern leere Listen. */
export async function anzeigenLaden(
  meineId: string | null,
  mitte: { breite: number; laenge: number },
): Promise<{ artikel: Artikel[]; meineHerzen: string[]; herzenFuerMich: HerzMitteilung[] }> {
  // "!verkaeuferin_id" sagt Supabase, welche Verbindung gemeint ist: Profil und Artikel hängen
  // auch über Herzen und Chats zusammen, ohne Hinweis wäre die Abfrage nicht eindeutig.
  const abfrage = (profilSpalten: string) =>
    supabase
      .from('artikel')
      .select(`*, profile!verkaeuferin_id(${profilSpalten}), likes(nutzerin_id, erstellt_am, profile!nutzerin_id(name))`)
      .order('erstellt_am', { ascending: false })
      .limit(500);
  let { data, error } = await abfrage('name, bild_url');
  // Falls die Spalte bild_url (05_profilbild.sql) noch fehlt: ohne Profilbilder laden
  if (error) ({ data, error } = await abfrage('name'));
  if (error || !data) {
    console.log('Anzeigen laden fehlgeschlagen:', error?.message);
    return { artikel: [], meineHerzen: [], herzenFuerMich: [] };
  }
  const zeilen = data as unknown as Zeile[];
  return {
    artikel: zeilen.map((z) => zuArtikel(z, meineId, mitte)),
    meineHerzen: meineId ? zeilen.filter((z) => (z.likes ?? []).some((l) => l.nutzerin_id === meineId)).map((z) => z.id) : [],
    // Benachrichtigungen: wer hat meine Artikel favorisiert?
    herzenFuerMich: meineId
      ? zeilen
          .filter((z) => z.verkaeuferin_id === meineId)
          .flatMap((z) =>
            (z.likes ?? [])
              .filter((l) => l.nutzerin_id !== meineId)
              .map((l) => ({
                id: `herz-${z.id}-${l.nutzerin_id}`,
                artikelId: z.id,
                text: `${l.profile?.name || 'Jemand'} hat „${z.titel}“ favorisiert ♡`,
                zeit: new Date(l.erstellt_am).getTime(),
              })),
          )
      : [],
  };
}

/** Ein Foto vom Handy in den Foto-Speicher laden. Gibt die öffentliche Adresse zurück. */
async function fotoHochladen(meineId: string, artikelId: string, uri: string, name: string): Promise<string> {
  if (uri.startsWith('http')) return uri; // liegt schon im Netz
  const antwort = await fetch(uri);
  const daten = await antwort.arrayBuffer();
  const typ = antwort.headers.get('content-type') || 'image/jpeg';
  const endung = typ.includes('png') ? 'png' : typ.includes('heic') ? 'heic' : 'jpg';
  const pfad = `${meineId}/${artikelId}/${name}.${endung}`;
  const { error } = await supabase.storage.from(BUCKET).upload(pfad, daten, { contentType: typ, upsert: false });
  if (error) throw new Error(error.message);
  return supabase.storage.from(BUCKET).getPublicUrl(pfad).data.publicUrl;
}

/**
 * Neue Anzeige speichern: erst die Anzeige anlegen, dann die Fotos hochladen und eintragen.
 * Gibt die Nummer der neuen Anzeige zurück oder eine Fehlermeldung. Ein Boost wird danach extra gebucht.
 */
export async function anzeigeSpeichern(
  a: Omit<Artikel, 'id'> & { breite?: number; laenge?: number },
  meineId: string,
): Promise<{ id: string } | { fehler: string }> {
  const { data, error } = await supabase
    .from('artikel')
    .insert({
      kategorie: a.kategorie,
      titel: a.titel,
      marke: a.marke || null,
      preis: a.preis,
      de_groesse: a.deGroesse,
      zustand: a.zustand,
      beschreibung: a.beschreibung,
      details: zuDetails({ ...a, setTeile: undefined, fotoHintergruende: undefined }),
      ort: a.ort,
      breite: a.breite ?? null,
      laenge: a.laenge ?? null,
    })
    .select('id')
    .single();
  if (error || !data) return { fehler: error?.message ?? 'Speichern fehlgeschlagen' };
  const id = (data as { id: string }).id;

  try {
    // Hauptfotos und Fotos der Set-Teile hochladen
    const fotos = await Promise.all((a.fotos ?? []).map((uri, i) => fotoHochladen(meineId, id, uri, `foto-${i + 1}`)));
    const setTeile = a.setTeile
      ? await Promise.all(
          a.setTeile.map(async (t, ti) => ({
            ...t,
            fotos: await Promise.all(t.fotos.map((uri, i) => fotoHochladen(meineId, id, uri, `set-${ti + 1}-${i + 1}`))),
          })),
        )
      : undefined;
    // Gewählte Hintergründe gehören zu den Fotos: auf die neuen Adressen umschreiben
    const hintergruende: Record<string, string> = {};
    (a.fotos ?? []).forEach((alt, i) => {
      const h = a.fotoHintergruende?.[alt];
      if (h) hintergruende[fotos[i]] = h;
    });
    const { error: f2 } = await supabase
      .from('artikel')
      .update({ fotos, details: zuDetails({ ...a, setTeile, fotoHintergruende: hintergruende }) })
      .eq('id', id);
    if (f2) throw new Error(f2.message);
  } catch (e) {
    // Ohne Fotos soll keine halbe Anzeige stehen bleiben
    await supabase.from('artikel').delete().eq('id', id);
    return { fehler: 'Die Fotos konnten nicht hochgeladen werden. ' + (e instanceof Error ? e.message : '') };
  }
  return { id };
}

/** Pfad im Foto-Speicher aus der öffentlichen Adresse (nur für unsere eigenen Artikelfotos) */
function speicherPfad(url: string): string | null {
  const marke = `/object/public/${BUCKET}/`;
  const i = url.indexOf(marke);
  return i >= 0 ? decodeURIComponent(url.slice(i + marke.length).split('?')[0]) : null;
}

/**
 * Eigene Anzeige ändern: neue Fotos hochladen, entfernte Fotos aus dem Speicher löschen, alles speichern.
 * Gibt eine Fehlermeldung zurück oder null, wenn alles geklappt hat.
 */
export async function anzeigeAktualisieren(
  id: string,
  a: Omit<Artikel, 'id'> & { breite?: number; laenge?: number },
  vorher: Artikel,
  meineId: string,
): Promise<string | null> {
  try {
    const stempel = Date.now();
    const fotos = await Promise.all((a.fotos ?? []).map((uri, i) => fotoHochladen(meineId, id, uri, `foto-${stempel}-${i + 1}`)));
    const setTeile = a.setTeile
      ? await Promise.all(
          a.setTeile.map(async (t, ti) => ({
            ...t,
            fotos: await Promise.all(t.fotos.map((uri, i) => fotoHochladen(meineId, id, uri, `set-${stempel}-${ti + 1}-${i + 1}`))),
          })),
        )
      : undefined;
    const hintergruende: Record<string, string> = {};
    (a.fotos ?? []).forEach((alt, i) => {
      const h = a.fotoHintergruende?.[alt];
      if (h) hintergruende[fotos[i]] = h;
    });
    const { error } = await supabase
      .from('artikel')
      .update({
        kategorie: a.kategorie,
        titel: a.titel,
        marke: a.marke || null,
        preis: a.preis,
        de_groesse: a.deGroesse,
        zustand: a.zustand,
        beschreibung: a.beschreibung,
        details: zuDetails({ ...a, setTeile, fotoHintergruende: hintergruende }),
        ort: a.ort,
        breite: a.breite ?? null,
        laenge: a.laenge ?? null,
        fotos,
      })
      .eq('id', id);
    if (error) return error.message;

    // Fotos, die nicht mehr gebraucht werden, aus dem Speicher löschen
    const jetzt = new Set([...fotos, ...(setTeile ?? []).flatMap((t) => t.fotos)]);
    const alt = [...(vorher.fotos ?? []), ...(vorher.setTeile ?? []).flatMap((t) => t.fotos)];
    const weg = alt.filter((u) => !jetzt.has(u)).map(speicherPfad).filter((p): p is string => !!p);
    if (weg.length) await supabase.storage.from(BUCKET).remove(weg);
    return null;
  } catch (e) {
    return 'Die Fotos konnten nicht hochgeladen werden. ' + (e instanceof Error ? e.message : '');
  }
}

/** Eigene Anzeige samt Fotos löschen. Gibt eine Fehlermeldung zurück oder null. */
export async function anzeigeLoeschen(id: string, meineId: string): Promise<string | null> {
  const { data: dateien } = await supabase.storage.from(BUCKET).list(`${meineId}/${id}`, { limit: 1000 });
  const pfade = (dateien ?? []).map((d) => `${meineId}/${id}/${d.name}`);
  if (pfade.length) await supabase.storage.from(BUCKET).remove(pfade);
  const { error } = await supabase.from('artikel').delete().eq('id', id);
  return error ? error.message : null;
}

/** Verfügbar, reserviert oder verkauft speichern (nur bei eigenen Anzeigen erlaubt) */
export async function statusSpeichern(artikelId: string, status: ArtikelStatus): Promise<void> {
  const { error } = await supabase.from('artikel').update({ status }).eq('id', artikelId);
  if (error) console.log('Status speichern fehlgeschlagen:', error.message);
}

/** Merkmale der Fotos (für die Fotosuche) bei einer eigenen Anzeige dazuspeichern, alle anderen Details bleiben */
export async function fotoMerkmaleSpeichern(artikelId: string, fotoMerkmale: NonNullable<Artikel['fotoMerkmale']>): Promise<void> {
  const { data } = await supabase.from('artikel').select('details').eq('id', artikelId).maybeSingle();
  if (!data) return;
  const { error } = await supabase.from('artikel').update({ details: { ...(data.details ?? {}), fotoMerkmale } }).eq('id', artikelId);
  if (error) console.log('Fotomerkmale speichern fehlgeschlagen:', error.message);
}

/** Nur solange 08_absicherung.sql noch fehlt: Boost direkt speichern. Danach ignoriert der Server das. */
export async function boostSpeichern(artikelId: string, bis: number): Promise<void> {
  const { error } = await supabase.from('artikel').update({ boost_bis: new Date(bis).toISOString() }).eq('id', artikelId);
  if (error) console.log('Boost speichern fehlgeschlagen:', error.message);
}

/** Beim Löschen des Kontos: alle eigenen Artikelfotos aus dem Foto-Speicher entfernen (Ordner = Konto-ID / Artikel-ID) */
export async function alleArtikelFotosLoeschen(meineId: string): Promise<void> {
  const { data: ordner } = await supabase.storage.from(BUCKET).list(meineId, { limit: 1000 });
  for (const o of ordner ?? []) {
    const { data: dateien } = await supabase.storage.from(BUCKET).list(`${meineId}/${o.name}`, { limit: 1000 });
    const pfade = (dateien ?? []).map((d) => `${meineId}/${o.name}/${d.name}`);
    if (pfade.length) await supabase.storage.from(BUCKET).remove(pfade);
  }
}
