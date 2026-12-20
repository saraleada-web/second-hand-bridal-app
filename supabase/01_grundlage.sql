-- Happily Reloved: Grundlage der Datenbank (Teil 1)
-- So geht's: Supabase → SQL Editor → "New query" → alles hier einfügen → "Run".
-- Man kann die Datei auch ein zweites Mal ausführen, ohne dass etwas kaputtgeht.

-- 1) Profile: zu jedem Konto ein Profil (Name, Ort, kaufen/verkaufen)
create table if not exists public.profile (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  ort text,
  rolle text check (rolle in ('kaufen', 'verkaufen')),
  erstellt_am timestamptz not null default now()
);

-- Profil automatisch anlegen, sobald sich jemand registriert
create or replace function public.profil_anlegen()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profile (id, name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists bei_registrierung on auth.users;
create trigger bei_registrierung
  after insert on auth.users
  for each row execute function public.profil_anlegen();

-- 2) Anzeigen (Artikel). Alle Merkmale (Schnitt, Absatz, Schleierlänge ...) stehen in "details".
create table if not exists public.artikel (
  id uuid primary key default gen_random_uuid(),
  verkaeuferin_id uuid not null default auth.uid() references public.profile (id) on delete cascade,
  kategorie text not null,
  titel text not null default '',
  marke text,
  preis numeric(10, 2) not null check (preis >= 0),
  de_groesse numeric(4, 1),
  zustand text,
  beschreibung text not null default '',
  details jsonb not null default '{}'::jsonb,
  fotos text[] not null default '{}',
  ort text,
  breite double precision,
  laenge double precision,
  status text not null default 'verfuegbar' check (status in ('verfuegbar', 'reserviert', 'verkauft')),
  boost_bis timestamptz,
  erstellt_am timestamptz not null default now()
);
create index if not exists artikel_neueste on public.artikel (erstellt_am desc);

-- 3) Herzen (Likes)
create table if not exists public.likes (
  nutzerin_id uuid not null default auth.uid() references public.profile (id) on delete cascade,
  artikel_id uuid not null references public.artikel (id) on delete cascade,
  erstellt_am timestamptz not null default now(),
  primary key (nutzerin_id, artikel_id)
);

-- 4) Chats: ein Gespräch pro Artikel und Käuferin
create table if not exists public.gespraeche (
  id uuid primary key default gen_random_uuid(),
  artikel_id uuid not null references public.artikel (id) on delete cascade,
  kaeuferin_id uuid not null default auth.uid() references public.profile (id) on delete cascade,
  verkaeuferin_id uuid not null references public.profile (id) on delete cascade,
  erstellt_am timestamptz not null default now(),
  unique (artikel_id, kaeuferin_id)
);

-- 5) Nachrichten: normaler Text, Preisvorschlag oder Reservierungsanfrage
create table if not exists public.nachrichten (
  id uuid primary key default gen_random_uuid(),
  gespraech_id uuid not null references public.gespraeche (id) on delete cascade,
  absender_id uuid not null default auth.uid() references public.profile (id) on delete cascade,
  art text not null default 'text' check (art in ('text', 'angebot', 'reservierung')),
  text text not null default '',
  betrag numeric(10, 2),
  status text check (status in ('offen', 'angenommen', 'abgelehnt')),
  erstellt_am timestamptz not null default now()
);
create index if not exists nachrichten_je_gespraech on public.nachrichten (gespraech_id, erstellt_am);

-- 6) Regeln (Row Level Security): wer darf was sehen und ändern?
alter table public.profile enable row level security;
alter table public.artikel enable row level security;
alter table public.likes enable row level security;
alter table public.gespraeche enable row level security;
alter table public.nachrichten enable row level security;

-- Profile: alle sehen Namen, ändern nur das eigene
drop policy if exists "Profile lesen" on public.profile;
create policy "Profile lesen" on public.profile for select using (true);
drop policy if exists "Eigenes Profil ändern" on public.profile;
create policy "Eigenes Profil ändern" on public.profile for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Anzeigen: alle sehen sie, nur die Verkäuferin legt an, ändert und löscht
drop policy if exists "Anzeigen lesen" on public.artikel;
create policy "Anzeigen lesen" on public.artikel for select using (true);
drop policy if exists "Eigene Anzeige anlegen" on public.artikel;
create policy "Eigene Anzeige anlegen" on public.artikel for insert to authenticated
  with check (verkaeuferin_id = (select auth.uid()));
drop policy if exists "Eigene Anzeige ändern" on public.artikel;
create policy "Eigene Anzeige ändern" on public.artikel for update to authenticated
  using (verkaeuferin_id = (select auth.uid())) with check (verkaeuferin_id = (select auth.uid()));
drop policy if exists "Eigene Anzeige löschen" on public.artikel;
create policy "Eigene Anzeige löschen" on public.artikel for delete to authenticated
  using (verkaeuferin_id = (select auth.uid()));

-- Herzen: alle sehen die Anzahl, jede setzt und entfernt nur ihre eigenen
drop policy if exists "Herzen lesen" on public.likes;
create policy "Herzen lesen" on public.likes for select using (true);
drop policy if exists "Eigenes Herz setzen" on public.likes;
create policy "Eigenes Herz setzen" on public.likes for insert to authenticated
  with check (nutzerin_id = (select auth.uid()));
drop policy if exists "Eigenes Herz entfernen" on public.likes;
create policy "Eigenes Herz entfernen" on public.likes for delete to authenticated
  using (nutzerin_id = (select auth.uid()));

-- Chats: nur die beiden Beteiligten sehen das Gespräch
drop policy if exists "Eigene Gespräche lesen" on public.gespraeche;
create policy "Eigene Gespräche lesen" on public.gespraeche for select to authenticated
  using ((select auth.uid()) in (kaeuferin_id, verkaeuferin_id));
drop policy if exists "Gespräch beginnen" on public.gespraeche;
create policy "Gespräch beginnen" on public.gespraeche for insert to authenticated
  with check (
    kaeuferin_id = (select auth.uid())
    and verkaeuferin_id = (select a.verkaeuferin_id from public.artikel a where a.id = artikel_id)
    and verkaeuferin_id <> (select auth.uid())
  );

-- Nachrichten: nur die beiden Beteiligten lesen und schreiben
create or replace function public.ist_im_gespraech(g uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.gespraeche
    where id = g and (select auth.uid()) in (kaeuferin_id, verkaeuferin_id)
  );
$$;

drop policy if exists "Nachrichten lesen" on public.nachrichten;
create policy "Nachrichten lesen" on public.nachrichten for select to authenticated
  using (public.ist_im_gespraech(gespraech_id));
drop policy if exists "Nachricht schreiben" on public.nachrichten;
create policy "Nachricht schreiben" on public.nachrichten for insert to authenticated
  with check (absender_id = (select auth.uid()) and public.ist_im_gespraech(gespraech_id));
-- Annehmen/Ablehnen (Preisvorschlag, Reservierung) darf nur die andere Person
drop policy if exists "Anfrage beantworten" on public.nachrichten;
create policy "Anfrage beantworten" on public.nachrichten for update to authenticated
  using (public.ist_im_gespraech(gespraech_id) and absender_id <> (select auth.uid()))
  with check (public.ist_im_gespraech(gespraech_id));

-- Neue Nachrichten sofort im Chat anzeigen (Realtime)
do $$
begin
  alter publication supabase_realtime add table public.nachrichten;
exception when duplicate_object then null;
end $$;

-- 7) Foto-Speicher: Bilder der Anzeigen sind öffentlich sichtbar,
--    jede darf nur in ihren eigenen Ordner (= ihre Konto-ID) hochladen und löschen.
insert into storage.buckets (id, name, public)
values ('artikel-fotos', 'artikel-fotos', true)
on conflict (id) do nothing;

drop policy if exists "Fotos hochladen" on storage.objects;
create policy "Fotos hochladen" on storage.objects for insert to authenticated
  with check (bucket_id = 'artikel-fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "Fotos löschen" on storage.objects;
create policy "Fotos löschen" on storage.objects for delete to authenticated
  using (bucket_id = 'artikel-fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- 8) Konto löschen direkt in der App (Apple verlangt das).
--    Löscht das Konto; Profil, Anzeigen, Herzen und Chats verschwinden automatisch mit.
create or replace function public.konto_loeschen()
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'Nicht angemeldet';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;
revoke all on function public.konto_loeschen() from public, anon;
grant execute on function public.konto_loeschen() to authenticated;
