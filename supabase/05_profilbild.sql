-- Happily Reloved: Profilbild (26.12.2026)
-- So geht's: Supabase → SQL Editor → "New query" → alles hier einfügen → "Run".
-- Jede Nutzerin kann ein Profilbild wählen. Andere sehen es neben ihrem Namen (Anzeigen, Chats).

-- 1) Adresse des Profilbilds im Profil
alter table public.profile add column if not exists bild_url text;

-- 2) Eigener Foto-Speicher für Profilbilder (öffentlich lesbar, wie die Artikelfotos)
insert into storage.buckets (id, name, public)
values ('profilbilder', 'profilbilder', true)
on conflict (id) do nothing;

-- Jede darf nur in ihrem eigenen Ordner (Ordner = ihre Konto-ID) hochladen, ansehen, ersetzen und löschen
drop policy if exists "Profilbild hochladen" on storage.objects;
create policy "Profilbild hochladen" on storage.objects for insert to authenticated
  with check (bucket_id = 'profilbilder' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Profilbild sehen" on storage.objects;
create policy "Profilbild sehen" on storage.objects for select to authenticated
  using (bucket_id = 'profilbilder' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Profilbild ersetzen" on storage.objects;
create policy "Profilbild ersetzen" on storage.objects for update to authenticated
  using (bucket_id = 'profilbilder' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'profilbilder' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Profilbild löschen" on storage.objects;
create policy "Profilbild löschen" on storage.objects for delete to authenticated
  using (bucket_id = 'profilbilder' and (storage.foldername(name))[1] = (select auth.uid())::text);
