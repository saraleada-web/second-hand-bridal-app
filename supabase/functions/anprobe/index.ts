// Happily Reloved: Server-Funktion "anprobe" (Supabase Edge Function), 25.12.2026
//
// Die App schickt: die ID des Artikels und ein verkleinertes Foto der Nutzerin (als Base64, JPEG).
// Die Funktion prüft das Konto und das Guthaben, holt das Artikelfoto selbst aus der Datenbank,
// bucht eine Anprobe ab, lässt FASHN (Try-On Max) das Bild erzeugen und gibt es direkt zurück.
// Schlägt etwas fehl, wird die Anprobe wieder gutgeschrieben.
//
// Datenschutz: Das Foto der Nutzerin wird hier NICHT gespeichert. FASHN bekommt es als Base64
// (wird dort nach der Anfrage gelöscht), das Ergebnis kommt als Base64 zurück (dort max. 60 Minuten).
//
// Der FASHN-Schlüssel steht NUR als Secret "FASHN_API_KEY" in Supabase (Edge Functions → Secrets),
// niemals in der App oder im Code.
import { createClient } from 'npm:@supabase/supabase-js@2';

const FASHN = 'https://api.fashn.ai/v1';
const MAX_FOTO_ZEICHEN = 8_000_000; // ca. 6 MB als Base64
const MAX_TEILE = 4; // Look kombinieren: höchstens 4 Teile in einer Anprobe (kostet trotzdem nur 1 Anprobe)
const TEIL_NAME: Record<string, string> = {
  Brautkleid: 'wedding dress',
  Brautschuhe: 'bridal shoes',
  Schleier: 'bridal veil',
  Schmuck: 'bridal jewelry',
  Accessoires: 'bridal accessory',
};
const WARTEN_MS = 2000;
const MAX_WARTEN_MS = 120_000; // danach Abbruch mit Rückbuchung (die App wartet etwas länger)

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const antwort = (status: number, daten: Record<string, unknown>) => Response.json(daten, { status, headers: CORS });
// Ins Log schreiben (nur Codes und Texte, nie Schlüssel, Fotos oder persönliche Daten)
const log = (code: string, detail = '') => console.error(`[anprobe] ${code}${detail ? `: ${detail}` : ''}`);

/** Den Server-Schlüssel finden: neuer "secret key" oder alter "service_role key" */
function serverSchluessel(): string | undefined {
  const neu = Deno.env.get('SUPABASE_SECRET_KEYS');
  if (neu) {
    try {
      const obj = JSON.parse(neu);
      if (typeof obj === 'string') return obj;
      return obj.default ?? Object.values(obj)[0];
    } catch {
      return neu;
    }
  }
  return Deno.env.get('SUPABASE_SECRET_KEY') ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
}
const schlafen = (ms: number) => new Promise((r) => setTimeout(r, ms));

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  try {
    return await bearbeiten(req);
  } catch (e) {
    log('unerwartet', e instanceof Error ? e.message : String(e));
    return antwort(500, { fehler: 'server' });
  }
});

async function bearbeiten(req: Request): Promise<Response> {
    if (req.method !== 'POST') return antwort(405, { fehler: 'methode' });

    const url = Deno.env.get('SUPABASE_URL');
    const server = serverSchluessel();
    if (!url || !server) {
      log('einrichtung', `SUPABASE_URL ${url ? 'da' : 'fehlt'}, Server-Schlüssel ${server ? 'da' : 'fehlt'}`);
      return antwort(500, { fehler: 'nicht_eingerichtet' });
    }
    const schluessel = Deno.env.get('FASHN_API_KEY');
    if (!schluessel) {
      log('einrichtung', 'Secret FASHN_API_KEY fehlt (Name genau so schreiben)');
      return antwort(500, { fehler: 'nicht_eingerichtet' });
    }
    const admin = createClient(url, server, { auth: { persistSession: false, autoRefreshToken: false } });

    // Wer fragt? Die Anmeldung der Nutzerin aus dem Authorization-Header prüfen
    const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
    const { data: nutzer, error: nutzerFehler } = await admin.auth.getUser(token);
    const uid = nutzer?.user?.id;
    if (!uid) {
      log('nicht_angemeldet', nutzerFehler?.message ?? '');
      return antwort(401, { fehler: 'nicht_angemeldet' });
    }

    // Ein Teil: { artikelId, fotoNr }. Look (2–4 Teile): { teile: [{ artikelId, fotoNr }], produkt: Collage }
    let teile: { artikelId: string; fotoNr: number }[] = [];
    let foto = '';
    let collage = '';
    try {
      const body = await req.json();
      foto = String(body.foto ?? '');
      collage = String(body.produkt ?? '');
      const roh = Array.isArray(body.teile) ? body.teile : [{ artikelId: body.artikelId, fotoNr: body.fotoNr }];
      teile = roh.map((t: { artikelId?: unknown; fotoNr?: unknown }) => ({
        artikelId: String(t?.artikelId ?? ''),
        fotoNr: Number.isInteger(t?.fotoNr) && (t.fotoNr as number) >= 0 ? (t.fotoNr as number) : 0,
      }));
    } catch {
      return antwort(400, { fehler: 'anfrage' });
    }
    if (teile.length < 1 || teile.length > MAX_TEILE || new Set(teile.map((t) => t.artikelId)).size !== teile.length) {
      return antwort(400, { fehler: 'anfrage' });
    }
    if (!/^data:image\/(jpeg|png);base64,/.test(foto) || foto.length > MAX_FOTO_ZEICHEN) {
      return antwort(400, { fehler: 'foto' });
    }
    if (teile.length > 1 && (!/^data:image\/(jpeg|png);base64,/.test(collage) || collage.length > MAX_FOTO_ZEICHEN)) {
      return antwort(400, { fehler: 'foto' });
    }

    // Jeden Artikel prüfen: echte Anzeige, das gewählte Foto gehört zu ihr, keine Unterwäsche/Lingerie
    const { data: zeilen, error: artikelFehler } = await admin.from('artikel').select('id, kategorie, fotos, details').in('id', teile.map((t) => t.artikelId));
    if (artikelFehler) log('artikel', artikelFehler.message);
    const arten: string[] = [];
    let produktFoto = '';
    for (const t of teile) {
      const a = zeilen?.find((z) => z.id === t.artikelId);
      const bild: string | undefined = a?.fotos?.[t.fotoNr];
      if (!a || !bild) return antwort(400, { fehler: 'kein_artikelfoto' });
      if (a.details?.schmuck?.art === 'Brautunterwäsche & Lingerie') return antwort(400, { fehler: 'nicht_erlaubt' });
      arten.push(TEIL_NAME[a.kategorie] ?? 'accessory');
      if (!produktFoto) produktFoto = bild;
    }
    // Bei einem Look schickt die App die Collage aus genau diesen Artikelfotos mit
    if (teile.length > 1) produktFoto = collage;
    const artikelId = teile[0].artikelId;
    const hinweis = teile.length > 1
      ? `Complete bridal look: wear all items shown in the product image together as one outfit (${arten.join(', ')}).`
      : '';

    // Keine Tagesgrenze: Wer Anproben hat, kann sie alle nutzen. Die einzige Grenze ist das Guthaben,
    // und das kann nur der Server ändern (siehe 04_anprobe.sql).
    // Eine Anprobe abbuchen
    const { data: rest, error: abbuchFehler } = await admin.rpc('anprobe_abbuchen', { uid });
    if (abbuchFehler) {
      log('abbuchen', abbuchFehler.message);
      return antwort(500, { fehler: 'server' });
    }
    if (rest === null || rest === undefined) return antwort(402, { fehler: 'kein_guthaben', guthaben: 0 });

    const { data: protokoll, error: protokollFehler } = await admin.from('anproben').insert({ nutzerin_id: uid, artikel_id: artikelId }).select('id').single();
    if (protokollFehler) log('protokoll', protokollFehler.message);
    const fertig = async (status: 'fertig' | 'fehler', fehler?: string) => {
      if (protokoll?.id) await admin.from('anproben').update({ status, fehler: fehler ?? null }).eq('id', protokoll.id);
    };
    // Fehlgeschlagen: Anprobe zurückbuchen, Details ins Protokoll (Tabelle anproben, Spalte fehler)
    const zurueck = async (code: string, detail = '', http = 502) => {
      const { data: neu } = await admin.rpc('anprobe_gutschreiben', { uid, anzahl: 1 });
      log(code, detail);
      await fertig('fehler', `${code}${detail ? ` | ${detail}` : ''}`.slice(0, 500));
      return antwort(http, { fehler: code, guthaben: neu ?? rest + 1 });
    };

    try {
      const start = await fetch(`${FASHN}/run`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${schluessel}` },
        body: JSON.stringify({
          model_name: 'tryon-max',
          inputs: {
            product_image: produktFoto,
            model_image: foto,
            resolution: '1k',
            generation_mode: 'balanced',
            num_images: 1,
            ...(hinweis ? { prompt: hinweis } : {}),
            output_format: 'jpeg',
            return_base64: true,
          },
        }),
      });
      const startDaten = await start.json().catch(() => ({}));
      if (!start.ok || !startDaten.id) return await zurueck('start', `HTTP ${start.status} ${JSON.stringify(startDaten?.error ?? startDaten).slice(0, 300)}`);

      const bis = Date.now() + MAX_WARTEN_MS;
      let letzterStatus = 'gestartet';
      while (Date.now() < bis) {
        await schlafen(WARTEN_MS);
        const s = await fetch(`${FASHN}/status/${startDaten.id}`, { headers: { Authorization: `Bearer ${schluessel}` } });
        const d = await s.json().catch(() => ({}));
        letzterStatus = d.status ?? `http_${s.status}`;
        if (d.status === 'completed' && d.output?.[0]) {
          await fertig('fertig');
          return antwort(200, { bild: d.output[0], guthaben: rest });
        }
        if (d.status === 'failed' || d.status === 'canceled' || d.status === 'time_out') {
          const name = d.error?.name ?? 'fehlgeschlagen';
          if (name === 'ContentModerationError') return await zurueck('moderation');
          return await zurueck('fashn', `${name}: ${d.error?.message ?? ''}`);
        }
      }
      return await zurueck('zeit', `letzter Status: ${letzterStatus}, FASHN-ID: ${startDaten.id}`, 504);
    } catch (e) {
      return await zurueck('ausnahme', e instanceof Error ? e.message : String(e));
    }
}
