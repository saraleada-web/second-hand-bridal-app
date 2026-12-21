-- Happily Reloved: Foto-Rechte ergänzen (21.12.2026)
-- So geht's: Supabase → SQL Editor → "New query" → alles hier einfügen → "Run".
-- Jede darf ihre eigenen Fotos (Ordner = ihre Konto-ID) auch ansehen und ersetzen.

drop policy if exists "Eigene Fotos sehen" on storage.objects;
create policy "Eigene Fotos sehen" on storage.objects for select to authenticated
  using (bucket_id = 'artikel-fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Eigene Fotos ersetzen" on storage.objects;
create policy "Eigene Fotos ersetzen" on storage.objects for update to authenticated
  using (bucket_id = 'artikel-fotos' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'artikel-fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);
