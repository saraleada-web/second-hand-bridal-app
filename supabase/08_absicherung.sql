-- Happily Reloved: Absicherung (26.12.2026)
-- So geht's: Supabase → SQL Editor → "New query" → alles hier einfügen → "Run".
-- Man kann die Datei auch ein zweites Mal ausführen, ohne dass etwas kaputtgeht.
--
-- Pakete, Anproben, Boosts und die 2 Verkäuferinnen pro Woche prüft ab jetzt der Server.
-- Die App darf den Stand nur LESEN. Ändern können ihn nur:
--   kauf_verbuchen   der Server nach einem echten Kauf (kommt mit den App-Store-Käufen) oder du hier im SQL Editor
--   test_kauf        die Kauf-Knöpfe in der App, aber nur für Konten aus der Tabelle "test_konten"
--
-- Die Preise stehen in src/preise.ts. Ändern sich dort Anproben je Paket, Boost-Stufen oder die Wochenregel,
-- müssen die Zahlen hier mitgeändert werden.

-- 1) Tabellen ---------------------------------------------------------------
-- Paket je Konto. Kein Eintrag = Basis.
create table if not exists public.pakete (
  nutzerin_id uuid primary key references public.profile (id) on delete cascade,
  plan text not null check (plan in ('premium', 'gold')),
  seit timestamptz not null default now()
);

-- Jeder Kauf genau einmal. Die Zeile bleibt ohne Person stehen, wenn ein Konto gelöscht wird:
-- Sonst könnte man denselben Kauf mit einem neuen Konto noch einmal einlösen.
create table if not exists public.kaeufe (
  id uuid primary key default gen_random_uuid(),
  nutzerin_id uuid references public.profile (id) on delete set null,
  produkt text not null,
  transaktion text not null unique,       -- Kaufnummer von Apple/Google, bei Testkäufen "test-..."
  artikel_id uuid references public.artikel (id) on delete set null, -- nur beim Boost
  erstellt_am timestamptz not null default now()
);

-- Konten, die in der App ohne Bezahlung kaufen dürfen (zum Testen)
create table if not exists public.test_konten (
  nutzerin_id uuid primary key references public.profile (id) on delete cascade
);

-- Bis zu welchem Verkaufspreis gilt der laufende Boost? (leer = jeder Preis)
alter table public.artikel add column if not exists boost_max_preis numeric(10, 2);

-- Versteckt nach Meldungen (siehe 09_benachrichtigungen.sql). geprueft_am = zuletzt von dir entschieden.
alter table public.artikel add column if not exists versteckt boolean not null default false;
alter table public.artikel add column if not exists geprueft_am timestamptz;

alter table public.pakete enable row level security;
alter table public.kaeufe enable row level security;
alter table public.test_konten enable row level security;
revoke all on public.pakete, public.kaeufe, public.test_konten from anon, authenticated;
revoke insert, update, delete, truncate on public.anprobe_guthaben, public.anproben from anon, authenticated;

-- 2) Mein Stand für die App ---------------------------------------------------
create or replace function public.mein_stand()
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'plan', coalesce((select plan from public.pakete where nutzerin_id = auth.uid()), 'basis'),
    'guthaben', coalesce((select guthaben from public.anprobe_guthaben where nutzerin_id = auth.uid()), 0));
$$;

-- 3) Kauf verbuchen -----------------------------------------------------------
-- Produkte: premium, gold, anproben_10, anproben_20, anproben_50, anproben_100, boost_200, boost_800, boost_max
-- Gibt true zurück, wenn neu verbucht, und false, wenn es diesen Kauf schon gab.
create or replace function public.kauf_verbuchen(uid uuid, p_produkt text, p_transaktion text, p_artikel_id uuid default null)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  a public.artikel;
  grenze numeric;
begin
  if uid is null or coalesce(p_transaktion, '') = '' then raise exception 'angaben_fehlen'; end if;
  insert into public.kaeufe (nutzerin_id, produkt, transaktion, artikel_id)
  values (uid, p_produkt, p_transaktion, p_artikel_id)
  on conflict (transaktion) do nothing;
  if not found then return false; end if;

  if p_produkt in ('premium', 'gold') then
    insert into public.pakete (nutzerin_id, plan) values (uid, p_produkt)
    on conflict (nutzerin_id) do update
      set plan = case when public.pakete.plan = 'gold' then 'gold' else excluded.plan end; -- Gold bleibt Gold
    perform public.anprobe_gutschreiben(uid, case p_produkt when 'gold' then 20 else 10 end);
  elsif p_produkt in ('anproben_10', 'anproben_20', 'anproben_50', 'anproben_100') then
    perform public.anprobe_gutschreiben(uid, substr(p_produkt, 10)::integer);
  elsif p_produkt in ('boost_200', 'boost_800', 'boost_max') then
    grenze := case p_produkt when 'boost_200' then 200 when 'boost_800' then 800 end;
    select * into a from public.artikel where id = p_artikel_id and verkaeuferin_id = uid for update;
    if not found then raise exception 'artikel_fehlt'; end if;
    if a.preis > grenze then raise exception 'falsche_boost_stufe'; end if;
    -- 7 Tage ab jetzt, bei laufendem Boost ab dessen Ende
    update public.artikel
       set boost_bis = greatest(now(), coalesce(boost_bis, now())) + interval '7 days', boost_max_preis = grenze
     where id = a.id;
  else
    raise exception 'produkt_unbekannt';
  end if;
  return true;
end;
$$;

-- Die Kauf-Knöpfe in der App, solange es noch keine echten Käufe gibt
create or replace function public.test_kauf(p_produkt text, p_artikel_id uuid default null)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.test_konten where nutzerin_id = auth.uid()) then
    raise exception 'kauf_nicht_moeglich';
  end if;
  perform public.kauf_verbuchen(auth.uid(), p_produkt, 'test-' || gen_random_uuid(), p_artikel_id);
end;
$$;

-- 4) 2 neue Verkäuferinnen pro Woche in der Basis -------------------------------
create or replace function public.gespraech_pruefen()
returns trigger language plpgsql security definer set search_path = '' as $$
declare ich uuid := auth.uid();
begin
  if ich is null then return new; end if; -- SQL Editor und Server
  new.erstellt_am := now();
  -- Anfragen desselben Kontos nacheinander prüfen, sonst rutschen zwei gleichzeitige durch
  perform pg_advisory_xact_lock(hashtextextended('gespraech:' || ich::text, 0));
  if exists (select 1 from public.pakete where nutzerin_id = ich)
     or exists (select 1 from public.gespraeche where kaeuferin_id = ich and verkaeuferin_id = new.verkaeuferin_id) then
    return new;
  end if;
  if (select count(*) from (
        select 1 from public.gespraeche where kaeuferin_id = ich
        group by verkaeuferin_id having min(erstellt_am) > now() - interval '7 days') neue) >= 2 then
    raise exception 'Du hast diese Woche schon 2 Verkäuferinnen angeschrieben. Mit Premium oder Gold schreibst du so viele an, wie du möchtest.'
      using hint = 'wochenlimit';
  end if;
  return new;
end;
$$;
drop trigger if exists gespraech_pruefen on public.gespraeche;
create trigger gespraech_pruefen before insert on public.gespraeche for each row execute function public.gespraech_pruefen();

-- 5) Anzeigen: Boost, Einstell-Datum und "versteckt" kann niemand selbst setzen ----------------
-- current_user ist nur bei direkten Anfragen "authenticated" oder "anon". In den Funktionen oben nicht.
create or replace function public.artikel_schuetzen()
returns trigger language plpgsql set search_path = '' as $$
begin
  if current_user not in ('authenticated', 'anon') then return new; end if;
  if tg_op = 'INSERT' then
    new.boost_bis := null;
    new.boost_max_preis := null;
    new.versteckt := false;
    new.geprueft_am := null;
    new.erstellt_am := now();
    return new;
  end if;
  new.boost_bis := old.boost_bis;
  new.boost_max_preis := old.boost_max_preis;
  new.erstellt_am := old.erstellt_am;
  new.versteckt := old.versteckt;
  new.geprueft_am := old.geprueft_am;
  -- Kleinen Boost kaufen und danach den Preis hochsetzen geht nicht
  if old.boost_bis > now() and new.preis > old.boost_max_preis and new.preis > old.preis then
    raise exception 'Solange dein Boost läuft, kann der Preis höchstens % € sein.', round(old.boost_max_preis);
  end if;
  return new;
end;
$$;
drop trigger if exists artikel_schuetzen on public.artikel;
create trigger artikel_schuetzen before insert or update on public.artikel for each row execute function public.artikel_schuetzen();

-- 6) Nachrichten: Beträge und Texte der anderen kann niemand umschreiben -----------
create or replace function public.nachricht_schuetzen()
returns trigger language plpgsql set search_path = '' as $$
declare antwort text := new.status;
begin
  if current_user not in ('authenticated', 'anon') then return new; end if;
  if tg_op = 'INSERT' then
    new.erstellt_am := now();
    new.status := case when new.art = 'text' then null else 'offen' end; -- niemand nimmt den eigenen Vorschlag selbst an
    return new;
  end if;
  if old.status is distinct from 'offen' then raise exception 'Diese Anfrage ist schon beantwortet.'; end if;
  new := old;
  new.status := antwort;
  return new;
end;
$$;
drop trigger if exists nachricht_schuetzen on public.nachrichten;
create trigger nachricht_schuetzen before insert or update on public.nachrichten for each row execute function public.nachricht_schuetzen();

-- 7) Wer darf welche Funktion aufrufen? -------------------------------------------
revoke all on function
  public.mein_stand(), public.kauf_verbuchen(uuid, text, text, uuid), public.test_kauf(text, uuid),
  public.gespraech_pruefen(), public.artikel_schuetzen(), public.nachricht_schuetzen()
from public, anon, authenticated;
grant execute on function public.mein_stand(), public.test_kauf(text, uuid) to authenticated;
grant execute on function public.kauf_verbuchen(uuid, text, text, uuid) to service_role;

-- 8) ZUM TESTEN (in einer neuen Query, mit der E-Mail deines App-Kontos)
-- Kauf-Knöpfe in der App für dich freischalten, ohne Bezahlung:
-- insert into public.test_konten (nutzerin_id) select id from auth.users where email = 'DEINE-EMAIL@beispiel.de' on conflict do nothing;
-- Zurück auf Basis, um die Wochenregel zu testen:
-- delete from public.pakete where nutzerin_id = (select id from auth.users where email = 'DEINE-EMAIL@beispiel.de');
