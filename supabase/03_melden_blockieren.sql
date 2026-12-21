-- Happily Reloved: Melden und Blockieren (21.12.2026)
-- So geht's: Supabase → SQL Editor → "New query" → alles hier einfügen → "Run".
-- Apple und Google verlangen bei Apps mit Inhalten von Nutzerinnen eine Melde- und Blockier-Funktion.

-- 1) Meldungen: landen hier, du siehst sie im Table Editor unter "meldungen".
--    Nutzerinnen dürfen nur melden, aber keine Meldungen lesen.
create table if not exists public.meldungen (
  id uuid primary key default gen_random_uuid(),
  melderin_id uuid not null default auth.uid() references public.profile (id) on delete cascade,
  artikel_id uuid references public.artikel (id) on delete set null,
  gemeldete_id uuid references public.profile (id) on delete set null,
  grund text not null,
  text text not null default '',
  erledigt boolean not null default false,
  erstellt_am timestamptz not null default now()
);
alter table public.meldungen enable row level security;
drop policy if exists "Melden" on public.meldungen;
create policy "Melden" on public.meldungen for insert to authenticated
  with check (melderin_id = (select auth.uid()));

-- 2) Blockieren: wen ich blockiere, sehe ich nicht mehr, und sie kann mir nicht mehr schreiben.
create table if not exists public.blockierungen (
  nutzerin_id uuid not null default auth.uid() references public.profile (id) on delete cascade,
  blockiert_id uuid not null references public.profile (id) on delete cascade,
  erstellt_am timestamptz not null default now(),
  primary key (nutzerin_id, blockiert_id)
);
alter table public.blockierungen enable row level security;
drop policy if exists "Eigene Blockierungen lesen" on public.blockierungen;
create policy "Eigene Blockierungen lesen" on public.blockierungen for select to authenticated
  using (nutzerin_id = (select auth.uid()));
drop policy if exists "Blockieren" on public.blockierungen;
create policy "Blockieren" on public.blockierungen for insert to authenticated
  with check (nutzerin_id = (select auth.uid()) and blockiert_id <> (select auth.uid()));
drop policy if exists "Blockierung aufheben" on public.blockierungen;
create policy "Blockierung aufheben" on public.blockierungen for delete to authenticated
  using (nutzerin_id = (select auth.uid()));

-- Hat mich die andere Person in diesem Chat blockiert (oder ich sie)?
create or replace function public.chat_blockiert(g uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.gespraeche c
    join public.blockierungen b
      on (b.nutzerin_id = c.kaeuferin_id and b.blockiert_id = c.verkaeuferin_id)
      or (b.nutzerin_id = c.verkaeuferin_id and b.blockiert_id = c.kaeuferin_id)
    where c.id = g
  );
$$;

-- Nachrichten schreiben nur, wenn niemand blockiert hat
drop policy if exists "Nachricht schreiben" on public.nachrichten;
create policy "Nachricht schreiben" on public.nachrichten for insert to authenticated
  with check (
    absender_id = (select auth.uid())
    and public.ist_im_gespraech(gespraech_id)
    and not public.chat_blockiert(gespraech_id)
  );

-- Neuen Chat nur beginnen, wenn die Verkäuferin mich nicht blockiert hat
drop policy if exists "Gespräch beginnen" on public.gespraeche;
create policy "Gespräch beginnen" on public.gespraeche for insert to authenticated
  with check (
    kaeuferin_id = (select auth.uid())
    and verkaeuferin_id = (select a.verkaeuferin_id from public.artikel a where a.id = artikel_id)
    and verkaeuferin_id <> (select auth.uid())
    and not exists (
      select 1 from public.blockierungen b
      where (b.nutzerin_id = verkaeuferin_id and b.blockiert_id = (select auth.uid()))
         or (b.nutzerin_id = (select auth.uid()) and b.blockiert_id = verkaeuferin_id)
    )
  );
