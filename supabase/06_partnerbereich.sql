-- Happily Reloved: Dienstleister in der Datenbank + Partnerbereich (26.12.2026)
-- So geht's: Supabase → SQL Editor → "New query" → alles hier einfügen → "Run".
-- Danach die Dateien 07a, 07b, 07c ... genauso ausführen (das sind die Einträge selbst).
-- Man kann die Datei auch ein zweites Mal ausführen, ohne dass etwas kaputtgeht.
--
-- So hängt alles zusammen:
--   dienstleister             was die App unter "Tipps" zeigt
--   dienstleister_codes       ein Zugangscode je Eintrag (sieht nur Sara)
--   dienstleister_partner     welches Konto welchen Eintrag pflegt
--   dienstleister_aenderungen neue Texte und Fotos, die auf Saras Freigabe warten
--   partner_anfragen          Betriebe ohne Code
-- Geschrieben wird nur über die Funktionen unten. Sie prüfen, wer was darf.

-- 1) Tabellen ---------------------------------------------------------------
create table if not exists public.verwaltung (
  nutzer_id uuid primary key references auth.users (id) on delete cascade
);

create table if not exists public.dienstleister (
  id text primary key,
  art text not null,
  unterart text,
  name text not null,
  ort text not null,
  land text not null default 'Österreich' check (land in ('Österreich', 'Deutschland', 'Schweiz')),
  breite double precision not null,
  laenge double precision not null,
  text text not null default '',
  preis_info text,
  website text,
  titelbild text,                       -- Pfad im Speicher "partner-fotos"
  bilder text[] not null default '{}',  -- weitere Fotos, ebenfalls Pfade
  oeffentlich boolean not null default true, -- true = aus öffentlichen Quellen, noch nicht vom Betrieb gepflegt
  status text not null default 'sichtbar' check (status in ('sichtbar', 'versteckt', 'entfernt')),
  text_original text,                   -- unser eigener Text, falls ein Betrieb sein Konto löscht
  website_original text,
  geaendert_am timestamptz not null default now()
);

create table if not exists public.dienstleister_codes (
  dienstleister_id text primary key references public.dienstleister (id) on delete cascade,
  code text not null unique,
  eingeloest_am timestamptz
);

create table if not exists public.dienstleister_partner (
  dienstleister_id text primary key references public.dienstleister (id) on delete cascade,
  nutzer_id uuid not null references auth.users (id) on delete cascade,
  email text,
  seit timestamptz not null default now()
);
create index if not exists partner_je_nutzer on public.dienstleister_partner (nutzer_id);

create table if not exists public.dienstleister_aenderungen (
  id uuid primary key default gen_random_uuid(),
  dienstleister_id text not null references public.dienstleister (id) on delete cascade,
  nutzer_id uuid not null references auth.users (id) on delete cascade,
  text text not null,
  website text,
  preis_info text,
  titelbild text,
  bilder text[] not null default '{}',
  rechte_bestaetigt_am timestamptz not null, -- Bildrechte und Erlaubnis zum Zeigen
  status text not null default 'offen' check (status in ('offen', 'freigegeben', 'abgelehnt')),
  grund text,
  erstellt_am timestamptz not null default now(),
  entschieden_am timestamptz
);
-- Je Eintrag wartet höchstens eine Änderung
create unique index if not exists eine_offene_aenderung on public.dienstleister_aenderungen (dienstleister_id) where status = 'offen';

create table if not exists public.partner_anfragen (
  id uuid primary key default gen_random_uuid(),
  nutzer_id uuid not null references auth.users (id) on delete cascade,
  email text,
  dienstleister_id text references public.dienstleister (id) on delete set null, -- leer = Betrieb ist noch nicht in der App
  betrieb text not null,
  art text,
  ort text,
  land text,
  website text,
  nachricht text,
  status text not null default 'offen' check (status in ('offen', 'freigegeben', 'abgelehnt')),
  grund text,
  erstellt_am timestamptz not null default now(),
  entschieden_am timestamptz
);

create table if not exists public.partner_fehlversuche (
  nutzer_id uuid not null references auth.users (id) on delete cascade,
  zeit timestamptz not null default now()
);

-- 2) Kleine Helfer ----------------------------------------------------------
create or replace function public.ist_verwaltung()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.verwaltung where nutzer_id = (select auth.uid()));
$$;

create or replace function public.ist_partner(d text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.dienstleister_partner where dienstleister_id = d and nutzer_id = (select auth.uid()));
$$;

-- Zufälliger Code wie "K7MQP-3XWRA" (ohne 0/O und 1/I, damit man ihn gut abtippen kann)
create or replace function public.partner_code_neu()
returns text language plpgsql volatile set search_path = '' as $$
declare
  zeichen constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  a bytea := uuid_send(gen_random_uuid());
  b bytea := uuid_send(gen_random_uuid());
  c text := '';
begin
  for i in 0..4 loop c := c || substr(zeichen, get_byte(a, i) % 32 + 1, 1); end loop;
  c := c || '-';
  for i in 0..4 loop c := c || substr(zeichen, get_byte(b, i) % 32 + 1, 1); end loop;
  return c;
end;
$$;

-- Eingaben wie "k7mqp 3xwra" oder "K7MQP3XWRA" auf die Schreibweise in der Tabelle bringen
create or replace function public.partner_code_form(c text)
returns text language sql immutable set search_path = '' as $$
  select left(x, 5) || '-' || substr(x, 6) from (select regexp_replace(upper(coalesce(c, '')), '[^A-Z0-9]', '', 'g') as x) t;
$$;

create or replace function public.website_form(w text)
returns text language sql immutable set search_path = '' as $$
  select nullif(regexp_replace(regexp_replace(btrim(coalesce(w, '')), '^https?://', '', 'i'), '/+$', ''), '');
$$;

-- Zu jedem neuen Eintrag gehört automatisch ein Code
create or replace function public.dienstleister_neu()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.dienstleister_codes (dienstleister_id, code) values (new.id, public.partner_code_neu())
  on conflict (dienstleister_id) do nothing;
  return null;
end;
$$;
drop trigger if exists dienstleister_neu on public.dienstleister;
create trigger dienstleister_neu after insert on public.dienstleister for each row execute function public.dienstleister_neu();

-- An geaendert_am erkennt die App, dass sie neu laden muss
create or replace function public.dienstleister_geaendert()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.geaendert_am := clock_timestamp();
  return new;
end;
$$;
drop trigger if exists dienstleister_geaendert on public.dienstleister;
create trigger dienstleister_geaendert before update on public.dienstleister for each row execute function public.dienstleister_geaendert();

-- Verliert ein Eintrag seinen Betrieb (Konto gelöscht), verschwinden dessen Texte und Fotos aus der App.
-- Der Eintrag bleibt versteckt, bis Sara ihn wieder einblendet.
create or replace function public.partner_weg()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.dienstleister
     set text = coalesce(text_original, ''), website = website_original, preis_info = null, titelbild = null, bilder = '{}',
         oeffentlich = true, status = case when status = 'entfernt' then 'entfernt' else 'versteckt' end
   where id = old.dienstleister_id;
  delete from public.dienstleister_aenderungen where dienstleister_id = old.dienstleister_id and status = 'offen';
  -- Der alte Code ist verbraucht, ein neuer liegt bereit
  update public.dienstleister_codes set code = public.partner_code_neu(), eingeloest_am = null where dienstleister_id = old.dienstleister_id;
  return null;
end;
$$;
drop trigger if exists partner_weg on public.dienstleister_partner;
create trigger partner_weg after delete on public.dienstleister_partner for each row execute function public.partner_weg();

-- 3) Wer darf was lesen? ----------------------------------------------------
alter table public.verwaltung enable row level security;
alter table public.dienstleister enable row level security;
alter table public.dienstleister_codes enable row level security;
alter table public.dienstleister_partner enable row level security;
alter table public.dienstleister_aenderungen enable row level security;
alter table public.partner_anfragen enable row level security;
alter table public.partner_fehlversuche enable row level security;

revoke all on public.verwaltung, public.dienstleister, public.dienstleister_codes, public.dienstleister_partner,
  public.dienstleister_aenderungen, public.partner_anfragen, public.partner_fehlversuche from anon, authenticated;
grant select on public.dienstleister to anon, authenticated;
grant select on public.dienstleister_codes, public.dienstleister_partner, public.dienstleister_aenderungen, public.partner_anfragen to authenticated;

drop policy if exists "Sichtbare Dienstleister lesen" on public.dienstleister;
create policy "Sichtbare Dienstleister lesen" on public.dienstleister for select using (status = 'sichtbar');
drop policy if exists "Eigene und alle Dienstleister lesen" on public.dienstleister;
create policy "Eigene und alle Dienstleister lesen" on public.dienstleister for select to authenticated
  using ((select public.ist_verwaltung())
    or id in (select p.dienstleister_id from public.dienstleister_partner p where p.nutzer_id = (select auth.uid())));

drop policy if exists "Codes nur für die Verwaltung" on public.dienstleister_codes;
create policy "Codes nur für die Verwaltung" on public.dienstleister_codes for select to authenticated
  using ((select public.ist_verwaltung()));

drop policy if exists "Partner lesen" on public.dienstleister_partner;
create policy "Partner lesen" on public.dienstleister_partner for select to authenticated
  using (nutzer_id = (select auth.uid()) or (select public.ist_verwaltung()));

drop policy if exists "Änderungen lesen" on public.dienstleister_aenderungen;
create policy "Änderungen lesen" on public.dienstleister_aenderungen for select to authenticated
  using (nutzer_id = (select auth.uid()) or (select public.ist_verwaltung()));

drop policy if exists "Anfragen lesen" on public.partner_anfragen;
create policy "Anfragen lesen" on public.partner_anfragen for select to authenticated
  using (nutzer_id = (select auth.uid()) or (select public.ist_verwaltung()));

-- 4) Foto-Speicher ----------------------------------------------------------
-- Ordner = Nummer des Eintrags. Hochladen darf nur der Betrieb, dem der Eintrag gehört.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('partner-fotos', 'partner-fotos', true, 5242880, array['image/jpeg'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- Wird das Foto gerade gezeigt oder wartet es auf Freigabe? Dann darf es niemand löschen oder austauschen.
create or replace function public.partner_foto_benutzt(pfad text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.dienstleister where id = split_part(pfad, '/', 1) and (titelbild = pfad or pfad = any (bilder)))
      or exists (select 1 from public.dienstleister_aenderungen
                  where dienstleister_id = split_part(pfad, '/', 1) and status = 'offen' and (titelbild = pfad or pfad = any (bilder)));
$$;

drop policy if exists "Partner-Fotos hochladen" on storage.objects;
create policy "Partner-Fotos hochladen" on storage.objects for insert to authenticated
  with check (bucket_id = 'partner-fotos' and public.ist_partner((storage.foldername(name))[1]));
drop policy if exists "Partner-Fotos sehen" on storage.objects;
create policy "Partner-Fotos sehen" on storage.objects for select to authenticated
  using (bucket_id = 'partner-fotos' and (public.ist_partner((storage.foldername(name))[1]) or (select public.ist_verwaltung())));
drop policy if exists "Unbenutzte Partner-Fotos löschen" on storage.objects;
create policy "Unbenutzte Partner-Fotos löschen" on storage.objects for delete to authenticated
  using (bucket_id = 'partner-fotos' and not public.partner_foto_benutzt(name)
    and (public.ist_partner((storage.foldername(name))[1]) or (select public.ist_verwaltung())));

-- 5) Funktionen für die Betriebe --------------------------------------------
-- Vor der Anmeldung: Zu welchem Betrieb gehört der Code?
create or replace function public.partner_code_ansehen(p_code text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('name', d.name, 'ort', d.ort, 'art', coalesce(d.unterart, d.art), 'vergeben', c.eingeloest_am is not null)
    from public.dienstleister_codes c join public.dienstleister d on d.id = c.dienstleister_id
   where c.code = public.partner_code_form(p_code);
$$;

-- Mit dem Code den Eintrag übernehmen
create or replace function public.partner_code_einloesen(p_code text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
  c public.dienstleister_codes;
begin
  if ich is null then return jsonb_build_object('ok', false, 'grund', 'anmelden'); end if;
  if (select count(*) from public.partner_fehlversuche where nutzer_id = ich and zeit > now() - interval '1 hour') >= 10 then
    return jsonb_build_object('ok', false, 'grund', 'zu_viele');
  end if;
  select * into c from public.dienstleister_codes where code = public.partner_code_form(p_code) for update;
  if not found then
    insert into public.partner_fehlversuche (nutzer_id) values (ich);
    return jsonb_build_object('ok', false, 'grund', 'falsch');
  end if;
  if public.ist_partner(c.dienstleister_id) then return jsonb_build_object('ok', true, 'id', c.dienstleister_id); end if;
  if c.eingeloest_am is not null then return jsonb_build_object('ok', false, 'grund', 'vergeben'); end if;
  insert into public.dienstleister_partner (dienstleister_id, nutzer_id, email) values (c.dienstleister_id, ich, auth.jwt() ->> 'email');
  update public.dienstleister_codes set eingeloest_am = now() where dienstleister_id = c.dienstleister_id;
  return jsonb_build_object('ok', true, 'id', c.dienstleister_id);
end;
$$;

-- Neue Texte und Fotos zur Freigabe schicken (ersetzt eine noch offene Änderung)
create or replace function public.partner_aenderung_einreichen(
  p_id text, p_text text, p_website text, p_preis_info text, p_titelbild text, p_bilder text[], p_rechte boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare
  web text := public.website_form(p_website);
  fotos text[] := coalesce(p_bilder, '{}');
  alle text[];
begin
  if not public.ist_partner(p_id) then raise exception 'kein_zugriff'; end if;
  if p_rechte is not true then raise exception 'rechte_fehlen'; end if;
  if char_length(btrim(coalesce(p_text, ''))) not between 10 and 600 then raise exception 'text_laenge'; end if;
  if char_length(coalesce(p_preis_info, '')) > 80 then raise exception 'preis_laenge'; end if;
  if web is not null and (char_length(web) > 200 or web !~ '^[^\s/"<>@:]+\.[^\s/"<>@:.]{2,}([/?#][^\s"<>]*)?$') then raise exception 'website_falsch'; end if;
  if cardinality(fotos) > 9 then raise exception 'zu_viele_fotos'; end if;
  alle := array_remove(fotos || p_titelbild, null);
  -- Nur Fotos aus dem eigenen Ordner, die wirklich hochgeladen sind
  if exists (select 1 from unnest(alle) f where split_part(f, '/', 1) <> p_id
      or not exists (select 1 from storage.objects o where o.bucket_id = 'partner-fotos' and o.name = f)) then
    raise exception 'foto_fehlt';
  end if;
  delete from public.dienstleister_aenderungen where dienstleister_id = p_id and status = 'offen';
  insert into public.dienstleister_aenderungen (dienstleister_id, nutzer_id, text, website, preis_info, titelbild, bilder, rechte_bestaetigt_am)
  values (p_id, auth.uid(), btrim(p_text), web, nullif(btrim(coalesce(p_preis_info, '')), ''), p_titelbild, fotos, now());
end;
$$;

-- Eintrag aus der App nehmen. Wirkt sofort, ohne Freigabe.
create or replace function public.partner_eintrag_entfernen(p_id text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.ist_partner(p_id) then raise exception 'kein_zugriff'; end if;
  delete from public.dienstleister_aenderungen where dienstleister_id = p_id and status = 'offen';
  update public.dienstleister
     set status = 'entfernt', text = coalesce(text_original, ''), website = website_original, preis_info = null, titelbild = null, bilder = '{}'
   where id = p_id;
end;
$$;

-- Betrieb ohne Code: Sara prüft und gibt frei
create or replace function public.partner_anfrage_stellen(
  p_dienstleister_id text, p_betrieb text, p_art text, p_ort text, p_land text, p_website text, p_nachricht text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  ich uuid := auth.uid();
  web text := public.website_form(p_website);
begin
  if ich is null then raise exception 'anmelden'; end if;
  if (select count(*) from public.partner_anfragen where nutzer_id = ich and status = 'offen') >= 3 then raise exception 'zu_viele_anfragen'; end if;
  if char_length(btrim(coalesce(p_betrieb, ''))) not between 2 and 120 then raise exception 'betrieb_fehlt'; end if;
  if p_dienstleister_id is null and (btrim(coalesce(p_ort, '')) = '' or btrim(coalesce(p_art, '')) = '') then raise exception 'angaben_fehlen'; end if;
  if web is not null and (char_length(web) > 200 or web !~ '^[^\s/"<>@:]+\.[^\s/"<>@:.]{2,}([/?#][^\s"<>]*)?$') then raise exception 'website_falsch'; end if;
  insert into public.partner_anfragen (nutzer_id, email, dienstleister_id, betrieb, art, ort, land, website, nachricht)
  values (ich, auth.jwt() ->> 'email', p_dienstleister_id, btrim(p_betrieb), left(p_art, 60), left(btrim(p_ort), 80),
    case when p_land in ('Österreich', 'Deutschland', 'Schweiz') then p_land else 'Österreich' end, web, left(p_nachricht, 1000));
end;
$$;

-- 6) Funktionen nur für die Verwaltung (Freigabe-Seite) ----------------------
create or replace function public.verwaltung_aenderung_entscheiden(p_id uuid, p_ja boolean, p_grund text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare a public.dienstleister_aenderungen;
begin
  if not public.ist_verwaltung() then raise exception 'kein_zugriff'; end if;
  select * into a from public.dienstleister_aenderungen where id = p_id and status = 'offen' for update;
  if not found then raise exception 'nicht_mehr_offen'; end if;
  if p_ja then
    update public.dienstleister
       set text = a.text, website = a.website, preis_info = a.preis_info, titelbild = a.titelbild, bilder = a.bilder,
           oeffentlich = false, status = 'sichtbar'
     where id = a.dienstleister_id;
  end if;
  update public.dienstleister_aenderungen
     set status = case when p_ja then 'freigegeben' else 'abgelehnt' end, grund = nullif(btrim(p_grund), ''), entschieden_am = now()
   where id = p_id;
end;
$$;

-- p_breite/p_laenge braucht es nur, wenn der Betrieb neu ist und wir den Ort noch nicht kennen
create or replace function public.verwaltung_anfrage_entscheiden(
  p_id uuid, p_ja boolean, p_grund text default null, p_breite double precision default null, p_laenge double precision default null)
returns void language plpgsql security definer set search_path = '' as $$
declare
  a public.partner_anfragen;
  ziel text;
  b double precision := p_breite;
  l double precision := p_laenge;
begin
  if not public.ist_verwaltung() then raise exception 'kein_zugriff'; end if;
  select * into a from public.partner_anfragen where id = p_id and status = 'offen' for update;
  if not found then raise exception 'nicht_mehr_offen'; end if;
  if p_ja then
    ziel := a.dienstleister_id;
    if ziel is null then
      if b is null or l is null then
        select avg(breite), avg(laenge) into b, l from public.dienstleister where lower(ort) = lower(a.ort) and land = a.land;
      end if;
      if b is null or l is null then raise exception 'lage_fehlt'; end if;
      ziel := 'p' || replace(gen_random_uuid()::text, '-', '');
      insert into public.dienstleister (id, art, name, ort, land, breite, laenge, text, text_original, website, website_original, oeffentlich)
      values (ziel, a.art, a.betrieb, a.ort, a.land, b, l, a.art || ' in ' || a.ort || '.', a.art || ' in ' || a.ort || '.', a.website, a.website, false);
    end if;
    if exists (select 1 from public.dienstleister_partner where dienstleister_id = ziel) then raise exception 'schon_vergeben'; end if;
    insert into public.dienstleister_partner (dienstleister_id, nutzer_id, email) values (ziel, a.nutzer_id, a.email);
    update public.dienstleister_codes set eingeloest_am = now() where dienstleister_id = ziel;
  end if;
  update public.partner_anfragen
     set status = case when p_ja then 'freigegeben' else 'abgelehnt' end, dienstleister_id = ziel, grund = nullif(btrim(p_grund), ''), entschieden_am = now()
   where id = p_id;
end;
$$;

-- Eintrag ein- oder ausblenden
create or replace function public.verwaltung_status(p_id text, p_status text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.ist_verwaltung() then raise exception 'kein_zugriff'; end if;
  update public.dienstleister set status = p_status where id = p_id;
end;
$$;

-- Falsches Konto? Zugang entziehen. Der Eintrag wird versteckt und bekommt einen neuen Code.
create or replace function public.verwaltung_zugang_entziehen(p_id text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.ist_verwaltung() then raise exception 'kein_zugriff'; end if;
  delete from public.dienstleister_partner where dienstleister_id = p_id;
end;
$$;

-- 7) Wer darf welche Funktion aufrufen? --------------------------------------
revoke all on function
  public.ist_verwaltung(), public.ist_partner(text), public.partner_code_neu(), public.partner_code_form(text), public.website_form(text),
  public.dienstleister_neu(), public.dienstleister_geaendert(), public.partner_weg(), public.partner_foto_benutzt(text),
  public.partner_code_ansehen(text), public.partner_code_einloesen(text),
  public.partner_aenderung_einreichen(text, text, text, text, text, text[], boolean), public.partner_eintrag_entfernen(text),
  public.partner_anfrage_stellen(text, text, text, text, text, text, text),
  public.verwaltung_aenderung_entscheiden(uuid, boolean, text),
  public.verwaltung_anfrage_entscheiden(uuid, boolean, text, double precision, double precision),
  public.verwaltung_status(text, text), public.verwaltung_zugang_entziehen(text)
from public, anon, authenticated;
grant execute on function public.partner_code_ansehen(text) to anon, authenticated;
grant execute on function
  public.ist_verwaltung(), public.ist_partner(text), public.partner_foto_benutzt(text), public.partner_code_einloesen(text),
  public.partner_aenderung_einreichen(text, text, text, text, text, text[], boolean), public.partner_eintrag_entfernen(text),
  public.partner_anfrage_stellen(text, text, text, text, text, text, text),
  public.verwaltung_aenderung_entscheiden(uuid, boolean, text),
  public.verwaltung_anfrage_entscheiden(uuid, boolean, text, double precision, double precision),
  public.verwaltung_status(text, text), public.verwaltung_zugang_entziehen(text)
to authenticated;

-- 8) DICH als Verwaltung eintragen (einmal, in einer neuen Query, mit der E-Mail deines App-Kontos):
-- insert into public.verwaltung (nutzer_id) select id from auth.users where email = 'DEINE-EMAIL@beispiel.de' on conflict do nothing;
