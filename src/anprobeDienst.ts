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
  | { ok: false; meldung: string; guthaben?: number };

// Verständliche Meldungen zu den Fehlern der Server-Funktion
const MELDUNGEN: Record<string, string> = {
  kein_guthaben: 'Deine Anproben sind aufgebraucht. Hol dir ein neues Paket.',
  kein_artikelfoto: 'Dieser Artikel hat noch kein Foto, deshalb geht die Anprobe hier nicht.',
  nicht_erlaubt: 'Diesen Artikel kann man nicht virtuell anprobieren.',
  tagesgrenze: 'Für heute hast du die Höchstzahl an Anproben erreicht. Morgen geht es weiter.',
  moderation: 'Dieses Foto können wir leider nicht verwenden. Bitte nimm ein Foto, auf dem du ganz normal angezogen bist.',
  foto: 'Mit diesem Foto hat es nicht geklappt. Bitte probier ein anderes.',
  nicht_angemeldet: 'Bitte melde dich an, um die virtuelle Anprobe zu nutzen.',
  zeit: 'Das hat zu lange gedauert. Deine Anprobe wurde dir wieder gutgeschrieben, bitte probier es noch einmal.',
};

/** Foto verkleinern (längste Seite 1536 px) und als Base64-JPEG vorbereiten */
async function fotoVorbereiten(uri: string): Promise<string> {
  const ctx = ImageManipulator.manipulate(uri);
  ctx.resize({ height: 1536 });
  const bild = await ctx.renderAsync();
  const ergebnis = await bild.saveAsync({ format: SaveFormat.JPEG, compress: 0.85, base64: true });
  return `data:image/jpeg;base64,${ergebnis.base64}`;
}

export async function anprobieren(artikelId: string, fotoUri: string): Promise<AnprobeErgebnis> {
  try {
    const foto = await fotoVorbereiten(fotoUri);
    const { data, error } = await supabase.functions.invoke('anprobe', { body: { artikelId, foto } });
    if (!error && data?.bild) return { ok: true, bild: data.bild, guthaben: data.guthaben ?? 0 };
    let code = 'unbekannt';
    let guthaben: number | undefined;
    if (error instanceof FunctionsHttpError) {
      const inhalt = await error.context.json().catch(() => ({}));
      code = inhalt?.fehler ?? code;
      guthaben = inhalt?.guthaben;
    }
    return {
      ok: false,
      meldung: MELDUNGEN[code] ?? 'Die Anprobe hat gerade nicht geklappt. Bitte probier es gleich noch einmal.',
      guthaben,
    };
  } catch {
    return { ok: false, meldung: 'Keine Verbindung. Bitte prüfe dein Internet und probier es noch einmal.' };
  }
}
