// Happily Reloved: Server-Funktion "benachrichtigung" (Supabase Edge Function), 26.12.2026
//
// Verschickt die wartenden Mails aus der Tabelle "mail_ausgang" an info@happily-reloved.com
// (siehe supabase/09_benachrichtigungen.sql). Die Datenbank ruft sie bei jeder neuen Meldung auf.
//
// Verschickt wird über das eigene IONOS-Postfach. Port 465, weil Supabase 25 und 587 sperrt.
// Das Postfach-Passwort steht NUR als Secret "IONOS_MAIL_PASSWORT" in Supabase, niemals in der App oder im Code.
import { createClient } from 'npm:@supabase/supabase-js@2';
import nodemailer from 'npm:nodemailer@9';

const POSTFACH = 'info@happily-reloved.com';
const SMTP = { host: 'smtp.ionos.de', port: 465, secure: true };

// Ins Log schreiben (nur Codes und Fehlertexte, nie Passwort oder Mail-Inhalt)
const log = (code: string, detail = '') => console.error(`[benachrichtigung] ${code}${detail ? `: ${detail}` : ''}`);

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

Deno.serve(async () => {
  const url = Deno.env.get('SUPABASE_URL');
  const server = serverSchluessel();
  const passwort = Deno.env.get('IONOS_MAIL_PASSWORT');
  if (!url || !server || !passwort) {
    log('einrichtung', !passwort ? 'Secret IONOS_MAIL_PASSWORT fehlt (Name genau so schreiben)' : 'Supabase-Zugang fehlt');
    return Response.json({ fehler: 'nicht_eingerichtet' }, { status: 500 });
  }
  const admin = createClient(url, server, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: mails, error } = await admin.rpc('mails_abholen');
  if (error) {
    log('abholen', error.message);
    return Response.json({ fehler: 'server' }, { status: 500 });
  }
  if (!mails?.length) return Response.json({ gesendet: 0 });

  const post = nodemailer.createTransport({ ...SMTP, auth: { user: POSTFACH, pass: passwort }, connectionTimeout: 15_000, greetingTimeout: 15_000, socketTimeout: 20_000 });
  let gesendet = 0;
  for (const m of mails) {
    let ergebnis: Record<string, string | null>;
    try {
      await post.sendMail({ from: { name: 'Happily Reloved App', address: POSTFACH }, to: POSTFACH, subject: m.betreff, text: m.text });
      ergebnis = { gesendet_am: new Date().toISOString(), fehler: null };
      gesendet++;
    } catch (e) {
      const text = (e instanceof Error ? e.message : String(e)).slice(0, 300);
      log('senden', text);
      ergebnis = { fehler: text };
    }
    const { error: f } = await admin.from('mail_ausgang').update(ergebnis).eq('id', m.id);
    if (f) log('speichern', f.message);
  }
  post.close();
  return Response.json({ gesendet, offen: mails.length - gesendet });
});
