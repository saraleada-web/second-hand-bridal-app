// Echte virtuelle Anprobe: spricht mit der Server-Funktion "anprobe" (supabase/functions/anprobe).
// Das Foto wird vorher auf dem Handy verkleinert. Gespeichert wird es nirgends.
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { FunctionsHttpError } from '@supabase/supabase-js';
import { supabase } from './supabase';

/** Wie viele Anproben hat mein Konto auf dem Server? (0, wenn noch nichts gutgeschrieben ist) */
export async function anprobenGuthabenLaden(): Promise<number> {
  const { data } = await supabase.from('anprobe_guthaben').select('guthaben').maybeSingle();
  return data?.guthaben ?? 0;
}

export type AnprobeErgebnis =
  | { ok: true; bild: string; guthaben: number }
  | { ok: false; meldung: string; technik?: string; guthaben?: number };

// Verständliche Meldungen zu den Fehlern der Server-Funktion
const MELDUNGEN: Record<string, string> = {
  kein_guthaben: 'Deine Anproben sind aufgebraucht. Hol dir ein neues Paket.',
  kein_artikelfoto: 'Dieser Artikel hat noch kein Foto, deshalb geht die Anprobe hier nicht.',
  nicht_erlaubt: 'Diesen Artikel kann man nicht virtuell anprobieren.',
  moderation: 'Dieses Foto können wir leider nicht verwenden. Bitte nimm ein Foto, auf dem du ganz normal angezogen bist.',
  foto: 'Mit diesem Foto hat es nicht geklappt. Bitte probier ein anderes.',
  nicht_angemeldet: 'Bitte melde dich an, um die virtuelle Anprobe zu nutzen.',
  zeit: 'Das hat zu lange gedauert. Deine Anprobe wurde dir wieder gutgeschrieben, bitte probier es noch einmal.',
  nicht_eingerichtet: 'Die virtuelle Anprobe ist auf dem Server noch nicht fertig eingerichtet. Es wurde dir nichts abgezogen.',
  server: 'Auf dem Server ist gerade ein Fehler passiert. Es wurde dir nichts abgezogen, bitte probier es gleich noch einmal.',
  start: 'Die Anprobe konnte gerade nicht starten. Deine Anprobe wurde dir wieder gutgeschrieben, bitte probier es gleich noch einmal.',
  fashn: 'Mit diesem Foto hat es diesmal nicht geklappt. Deine Anprobe wurde dir wieder gutgeschrieben. Am besten klappt ein Foto von vorne, auf dem du von Kopf bis Fuß zu sehen bist, bei gutem Licht.',
  ausnahme: 'Die Anprobe hat gerade nicht geklappt. Deine Anprobe wurde dir wieder gutgeschrieben, bitte probier es noch einmal.',
};

/** Foto verkleinern (längste Seite 1536 px) und als Base64-JPEG vorbereiten */
async function fotoVorbereiten(uri: string): Promise<string> {
  const ctx = ImageManipulator.manipulate(uri);
  ctx.resize({ height: 1536 });
  const bild = await ctx.renderAsync();
  const ergebnis = await bild.saveAsync({ format: SaveFormat.JPEG, compress: 0.85, base64: true });
  return `data:image/jpeg;base64,${ergebnis.base64}`;
}

export type AnprobeTeil = { artikelId: string; fotoNr: number };

/**
 * Eine Anprobe starten. Ein Teil: teile hat 1 Eintrag. Look kombinieren: 2–4 Teile plus die Collage
 * (ein Bild mit allen Artikelfotos), denn FASHN braucht den ganzen Look auf einem Bild. Kostet immer 1 Anprobe.
 */
export async function anprobieren(teile: AnprobeTeil[], fotoUri: string, collage?: string): Promise<AnprobeErgebnis> {
  try {
    const foto = await fotoVorbereiten(fotoUri);
    // Der Server bricht nach 2 Minuten selbst ab und bucht zurück; die App wartet etwas länger
    const aufruf = supabase.functions.invoke('anprobe', { body: { teile, foto, ...(collage ? { produkt: collage } : {}) } });
    const zuLange = new Promise<'zu_lange'>((r) => setTimeout(() => r('zu_lange'), 150_000));
    const erg = await Promise.race([aufruf, zuLange]);
    if (erg === 'zu_lange') {
      return { ok: false, meldung: 'Das hat zu lange gedauert. Falls dir eine Anprobe abgezogen wurde, bekommst du sie automatisch zurück. Bitte probier es noch einmal.' };
    }
    const { data, error } = erg;
    if (!error && data?.bild) return { ok: true, bild: data.bild, guthaben: data.guthaben ?? 0 };
    let code = 'unbekannt';
    let guthaben: number | undefined;
    // Technischer Hinweis (klein angezeigt), damit wir Fehler finden können
    let technik = error ? `${error.name}: ${error.message}` : 'keine Antwort';
    if (error instanceof FunctionsHttpError) {
      const status = error.context.status;
      const text = await error.context.text().catch(() => '');
      let inhalt: { fehler?: string; guthaben?: number; message?: string; msg?: string; code?: string } = {};
      try { inhalt = JSON.parse(text); } catch {}
      code = inhalt?.fehler ?? code;
      guthaben = inhalt?.guthaben;
      technik = `HTTP ${status} ${inhalt?.fehler ?? inhalt?.code ?? ''} ${inhalt?.message ?? inhalt?.msg ?? text.slice(0, 120)}`.trim();
    }
    return {
      ok: false,
      meldung: MELDUNGEN[code] ?? 'Die Anprobe hat gerade nicht geklappt. Bitte probier es gleich noch einmal.',
      technik,
      guthaben,
    };
  } catch (e) {
    return { ok: false, meldung: 'Keine Verbindung. Bitte prüfe dein Internet und probier es noch einmal.', technik: e instanceof Error ? e.message : String(e) };
  }
}
