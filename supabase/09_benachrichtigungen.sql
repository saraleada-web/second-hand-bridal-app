-- Happily Reloved: Meldungen und E-Mails an info@happily-reloved.com (26.12.2026)
-- So geht's: Supabase → SQL Editor → "New query" → alles hier einfügen → "Run".
-- Man kann die Datei auch ein zweites Mal ausführen, ohne dass etwas kaputtgeht.
--
-- Bei jeder neuen Meldung und wenn ein Betrieb etwas einreicht oder anfragt, landet eine Mail in "mail_ausgang".
-- Die Server-Funktion "benachrichtigung" verschickt sie über das IONOS-Postfach.
-- Melden 3 verschiedene Personen dieselbe Anzeige, wird sie versteckt, bis du entscheidest.
-- Klappt der Versand nicht, bleibt die Mail liegen und wird alle 10 Minuten neu versucht (höchstens 20-mal).

create extension if not exists pg_net with schema extensions;

create table if not exists public.mail_ausgang (
  id uuid primary key default gen_random_uuid(),
  bezug text,                 -- worum es geht, damit dieselbe Sache nicht zigmal gemailt wird
  betreff text not null,
  text text not null,
  versuche integer not null default 0,
  versucht_am timestamptz,
  gesendet_am timestamptz,
  fehler text,
  erstellt_am timestamptz not null default now()
);
alter table public.mail_ausgang enable row level security;
revoke all on public.mail_ausgang from anon, authenticated;

-- Der Server-Funktion Bescheid geben. In der Anfrage steht kein Inhalt und kein Geheimnis (der Schlüssel ist der
-- öffentliche aus der App): Wer sie von außen aufruft, kann höchstens wartende Mails an uns selbst auslösen.
create or replace function public.mails_anstossen()
returns void language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.mail_ausgang where gesendet_am is null and versuche < 20) then
    perform net.http_post(
      url := 'https://pqelsnhecnnvzuzyfzho.supabase.co/functions/v1/benachrichtigung',
      headers := '{"Content-Type": "application/json", "apikey": "sb_publishable_O0LxHYd4odfNHx9yPILZNQ_d1Pe-5hF"}'::jsonb,
      timeout_milliseconds := 30000);
  end if;
exception when others then
  -- Eine Meldung muss immer ankommen, auch wenn der Mailversand gerade streikt
  raise warning 'mails_anstossen: %', sqlerrm;
end;
$$;

create or replace function public.mail_vormerken(p_bezug text, p_betreff text, p_text text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  -- Zur selben Sache höchstens eine Mail pro halbe Stunde
  if exists (select 1 from public.mail_ausgang where bezug = p_bezug and erstellt_am > now() - interval '30 minutes') then return; end if;
  insert into public.mail_ausgang (bezug, betreff, text) values (p_bezug, left(regexp_replace(p_betreff, '\s+', ' ', 'g'), 150), p_text);
  perform public.mails_anstossen();
end;
$$;

-- Für die Server-Funktion: wartende Mails abholen. Zwei Aufrufe gleichzeitig bekommen nie dieselbe Mail.
create or replace function public.mails_abholen()
returns setof public.mail_ausgang language plpgsql security definer set search_path = '' as $$
begin
  delete from public.mail_ausgang where erstellt_am < now() - interval '30 days';
  return query
    update public.mail_ausgang m set versuche = m.versuche + 1, versucht_am = now()
     where m.id in (select w.id from public.mail_ausgang w
                     where w.gesendet_am is null and w.versuche < 20
                       and (w.versucht_am is null or w.versucht_am < now() - interval '5 minutes')
                     order by w.erstellt_am limit 10 for update skip locked)
    returning m.*;
end;
$$;

-- Neue Meldung ------------------------------------------------------------------
-- Vorher prüfen: Datum und "erledigt" setzt der Server, höchstens 20 Meldungen am Tag je Konto
create or replace function public.meldung_pruefen()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then return new; end if;
  new.erledigt := false;
  new.erstellt_am := now();
  new.grund := left(new.grund, 100);
  new.text := left(new.text, 2000);
  perform pg_advisory_xact_lock(hashtextextended('meldung:' || auth.uid()::text, 0));
  if (select count(*) from public.meldungen where melderin_id = auth.uid() and erstellt_am > now() - interval '1 day') >= 20 then
    raise exception 'Du hast heute schon sehr viel gemeldet. Bitte schreib uns eine E-Mail an info@happily-reloved.com.';
  end if;
  return new;
end;
$$;
drop trigger if exists meldung_pruefen on public.meldungen;
create trigger meldung_pruefen before insert on public.meldungen for each row execute function public.meldung_pruefen();

-- Versteckte Anzeigen sieht nur noch die Verkäuferin selbst
drop policy if exists "Anzeigen lesen" on public.artikel;
create policy "Anzeigen lesen" on public.artikel for select
  using (not versteckt or verkaeuferin_id = (select auth.uid()));

-- Deine Entscheidung im SQL Editor. Die fertige Zeile steht in der Mail.
-- true = verstecken, false = wieder zeigen. Danach zählen nur noch neue Meldungen.
create or replace function public.anzeige_verstecken(p_id uuid, p_ja boolean)
returns text language plpgsql security definer set search_path = '' as $$
declare t text;
begin
  update public.artikel set versteckt = p_ja, geprueft_am = now() where id = p_id returning titel into t;
  if not found then return 'Diese Anzeige gibt es nicht mehr.'; end if;
  update public.meldungen set erledigt = true where artikel_id = p_id;
  return t || case when p_ja then ' ist versteckt.' else ' ist wieder sichtbar.' end;
end;
$$;

create or replace function public.meldung_mailen()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  a public.artikel;
  personen integer;
begin
  -- for update: gleichzeitige Meldungen nacheinander zählen
  select * into a from public.artikel where id = new.artikel_id for update;
  if found then
    select count(distinct melderin_id) into personen from public.meldungen
     where artikel_id = a.id and (a.geprueft_am is null or erstellt_am > a.geprueft_am);
    if personen >= 3 and not a.versteckt then
      update public.artikel set versteckt = true where id = a.id returning * into a;
    end if;
  end if;
  perform public.mail_vormerken('meldung-' || new.id, 'Neue Meldung: ' || new.grund, concat_ws(E'\n',
    'In der App wurde etwas gemeldet.', '',
    'Grund: ' || new.grund,
    'Text: ' || nullif(new.text, ''),
    'Anzeige: ' || a.titel || ' (Nummer ' || a.id || ')',
    'Gemeldete Person: ' || (select coalesce(nullif(name, ''), 'ohne Namen') || ' (Nummer ' || id || ')' from public.profile where id = new.gemeldete_id),
    'Gemeldet von: ' || personen || case when personen = 1 then ' Person' else ' Personen' end,
    case when a.versteckt then 'Die Anzeige ist gerade VERSTECKT. Bitte entscheide, ob sie wieder erscheinen darf.' end, '',
    case when a.id is not null then 'Entscheiden: die passende Zeile in Supabase in den SQL Editor einfügen und auf Run klicken.' end,
    'Zeigen: ' || 'select public.anzeige_verstecken(''' || a.id || ''', false);',
    'Verstecken: ' || 'select public.anzeige_verstecken(''' || a.id || ''', true);', '',
    'Ansehen: Supabase → Table Editor → meldungen'));
  return null;
end;
$$;
drop trigger if exists meldung_mailen on public.meldungen;
create trigger meldung_mailen after insert on public.meldungen for each row execute function public.meldung_mailen();

-- Partnerbereich ------------------------------------------------------------------
create or replace function public.partner_aenderung_mailen()
returns trigger language plpgsql security definer set search_path = '' as $$
declare betrieb text := (select name || ' (' || ort || ')' from public.dienstleister where id = new.dienstleister_id);
begin
  perform public.mail_vormerken('aenderung-' || new.dienstleister_id, 'Partnerbereich: ' || betrieb || ' wartet auf Freigabe', concat_ws(E'\n',
    betrieb || ' hat neue Texte oder Fotos eingereicht.', '',
    'Text: ' || new.text,
    'Webseite: ' || new.website,
    'Preis: ' || new.preis_info,
    'Fotos: ' || (cardinality(new.bilder) + case when new.titelbild is null then 0 else 1 end), '',
    'Zum Freigeben auf deinem Mac die Datei web/partner-freigabe.html öffnen.'));
  return null;
end;
$$;
drop trigger if exists partner_aenderung_mailen on public.dienstleister_aenderungen;
create trigger partner_aenderung_mailen after insert on public.dienstleister_aenderungen for each row execute function public.partner_aenderung_mailen();

create or replace function public.partner_anfrage_mailen()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform public.mail_vormerken('anfrage-' || new.id, 'Partnerbereich: Anfrage von ' || new.betrieb, concat_ws(E'\n',
    'Ein Betrieb ohne Code möchte in den Partnerbereich.', '',
    'Betrieb: ' || new.betrieb,
    'Art: ' || new.art,
    'Ort: ' || concat_ws(', ', new.ort, new.land),
    'E-Mail: ' || new.email,
    'Webseite: ' || new.website,
    'Nachricht: ' || new.nachricht, '',
    'Zum Entscheiden auf deinem Mac die Datei web/partner-freigabe.html öffnen.'));
  return null;
end;
$$;
drop trigger if exists partner_anfrage_mailen on public.partner_anfragen;
create trigger partner_anfrage_mailen after insert on public.partner_anfragen for each row execute function public.partner_anfrage_mailen();

revoke all on function
  public.mails_anstossen(), public.mail_vormerken(text, text, text), public.mails_abholen(), public.meldung_pruefen(),
  public.meldung_mailen(), public.anzeige_verstecken(uuid, boolean), public.partner_aenderung_mailen(), public.partner_anfrage_mailen()
from public, anon, authenticated;
grant execute on function public.mails_abholen() to service_role;
grant select, update on public.mail_ausgang to service_role;

-- Alle 10 Minuten nachsehen, ob noch etwas wartet
create extension if not exists pg_cron with schema pg_catalog;
select cron.schedule('mails-nachsenden', '*/10 * * * *', 'select public.mails_anstossen()');

-- ZUM TESTEN (in einer neuen Query):
-- select public.mail_vormerken('test-' || now(), 'Test von Happily Reloved', 'Wenn du das liest, klappt der Mailversand.');
