// Macht aus den Listen in src/dienstleister*.ts die SQL-Dateien supabase/07a_..., 07b_... für Supabase.
// Aufruf im Projektordner: node skripte/dienstleister-sql.mjs
// Einträge, die ein Betrieb selbst pflegt oder entfernt hat, werden beim Ausführen nie überschrieben.
import { readdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import ts from 'typescript';

const LISTEN = ['Salzburg', 'Oesterreich', 'Autos', 'Schneiderei', 'Deutschland'];
const JE_DATEI = 600; // so bleibt jede Datei klein genug für den SQL Editor
const SPALTEN = ['id', 'art', 'unterart', 'name', 'ort', 'land', 'breite', 'laenge', 'text', 'website'];

const alle = [];
for (const l of LISTEN) {
  const quelle = readFileSync(`src/dienstleister${l}.ts`, 'utf8');
  const js = ts.transpileModule(quelle, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ESNext } }).outputText;
  const modul = await import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`);
  alle.push(...Object.values(modul).flat());
}
if (new Set(alle.map((d) => d.id)).size !== alle.length) throw new Error('Eine id kommt doppelt vor');

const wert = (w) => (w === undefined || w === null ? 'null' : typeof w === 'number' ? String(w) : `'${String(w).replaceAll("'", "''")}'`);

for (const f of readdirSync('supabase')) if (/^07[a-z]_dienstleister\.sql$/.test(f)) unlinkSync(`supabase/${f}`);
const teile = Math.ceil(alle.length / JE_DATEI);
for (let i = 0; i < teile; i++) {
  const stueck = alle.slice(i * JE_DATEI, (i + 1) * JE_DATEI);
  const zeilen = stueck.map((d) => `(${SPALTEN.map((s) => wert(s === 'land' ? d.land ?? 'Österreich' : d[s])).join(',')})`);
  const sql = `-- Happily Reloved: Dienstleister Teil ${i + 1} von ${teile} (${stueck.length} Einträge), erzeugt mit skripte/dienstleister-sql.mjs
-- Vorher einmal 06_partnerbereich.sql ausführen. Diese Datei darf man beliebig oft ausführen.
insert into public.dienstleister as d (${SPALTEN.join(', ')}, text_original, website_original)
select v.*, v.text, v.website from (values
${zeilen.join(',\n')}
) as v (${SPALTEN.join(', ')})
on conflict (id) do update set
  art = excluded.art, unterart = excluded.unterart, name = excluded.name, ort = excluded.ort, land = excluded.land,
  breite = excluded.breite, laenge = excluded.laenge, text = excluded.text, website = excluded.website,
  text_original = excluded.text_original, website_original = excluded.website_original
where d.oeffentlich and d.status = 'sichtbar'
  and not exists (select 1 from public.dienstleister_partner p where p.dienstleister_id = d.id)
  and (d.art, d.unterart, d.name, d.ort, d.land, d.breite, d.laenge, d.text, d.website)
    is distinct from (excluded.art, excluded.unterart, excluded.name, excluded.ort, excluded.land, excluded.breite, excluded.laenge, excluded.text, excluded.website);
`;
  writeFileSync(`supabase/07${String.fromCharCode(97 + i)}_dienstleister.sql`, sql);
}
console.log(`${alle.length} Einträge in ${teile} Dateien`);
