-- Happily Reloved: echte virtuelle Anprobe (25.12.2026)
-- So geht's: Supabase → SQL Editor → "New query" → alles hier einfügen → "Run".
--
-- Das Anproben-Guthaben liegt auf dem Server, nicht im Handy. Nutzerinnen können es nur LESEN.
-- Ändern darf es nur die Server-Funktion "anprobe" (beim Anprobieren -1) und später der echte In-App-Kauf.

-- 1) Guthaben je Konto
create table if not exists public.anprobe_guthaben (
  nutzerin_id uuid primary key references public.profile (id) on delete cascade,
  guthaben integer not null default 0 check (guthaben >= 0),
  aktualisiert_am timestamptz not null default now()
);
alter table public.anprobe_guthaben enable row level security;
drop policy if exists "Eigenes Guthaben lesen" on public.anprobe_guthaben;
create policy "Eigenes Guthaben lesen" on public.anprobe_guthaben for select to authenticated
  using (nutzerin_id = (select auth.uid()));

-- 2) Protokoll der Anproben (ohne Fotos!), für die Tagesgrenze und zur Kontrolle der Kosten
create table if not exists public.anproben (
  id uuid primary key default gen_random_uuid(),
  nutzerin_id uuid not null references public.profile (id) on delete cascade,
  artikel_id uuid references public.artikel (id) on delete set null,
  status text not null default 'laeuft' check (status in ('laeuft', 'fertig', 'fehler')),
  fehler text,
  erstellt_am timestamptz not null default now()
);
create index if not exists anproben_je_nutzerin on public.anproben (nutzerin_id, erstellt_am desc);
alter table public.anproben enable row level security;
drop policy if exists "Eigene Anproben lesen" on public.anproben;
create policy "Eigene Anproben lesen" on public.anproben for select to authenticated
  using (nutzerin_id = (select auth.uid()));

-- 3) Eine Anprobe abbuchen (nur wenn noch Guthaben da ist). Gibt das neue Guthaben zurück, sonst null.
create or replace function public.anprobe_abbuchen(uid uuid)
returns integer language sql security definer set search_path = '' as $$
  update public.anprobe_guthaben
     set guthaben = guthaben - 1, aktualisiert_am = now()
   where nutzerin_id = uid and guthaben > 0
  returning guthaben;
$$;

-- 4) Eine Anprobe zurückbuchen (wenn sie fehlgeschlagen ist)
create or replace function public.anprobe_gutschreiben(uid uuid, anzahl integer default 1)
returns integer language sql security definer set search_path = '' as $$
  insert into public.anprobe_guthaben (nutzerin_id, guthaben) values (uid, anzahl)
  on conflict (nutzerin_id) do update
    set guthaben = public.anprobe_guthaben.guthaben + excluded.guthaben, aktualisiert_am = now()
  returning guthaben;
$$;

-- Nur der Server (secret key) darf diese beiden Funktionen aufrufen, nicht die App
revoke all on function public.anprobe_abbuchen(uuid) from public, anon, authenticated;
revoke all on function public.anprobe_gutschreiben(uuid, integer) from public, anon, authenticated;
grant execute on function public.anprobe_abbuchen(uuid) to service_role;
grant execute on function public.anprobe_gutschreiben(uuid, integer) to service_role;

-- 5) ZUM TESTEN: dir selbst Anproben gutschreiben.
--    Die E-Mail unten durch die E-Mail deines Test-Kontos in der App ersetzen, die Zahl nach Wunsch.
--    (Später schreibt der echte In-App-Kauf das Guthaben automatisch gut.)
-- select public.anprobe_gutschreiben(id, 10) from auth.users where email = 'DEINE-TEST-EMAIL@beispiel.de';
