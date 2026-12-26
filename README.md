# Happily Reloved

App für Second-Hand-Brautmode: Brautkleider, Schuhe und Accessoires, nur gebraucht und nur im selbst gewählten Umkreis (max. 1000 km).

Technik: [Expo](https://expo.dev) (React Native, TypeScript), später [Supabase](https://supabase.com) als Datenbank.

## App auf dem Handy starten (Mac)

Einmalig:

1. [Node.js](https://nodejs.org) installieren (die „LTS“-Version).
2. Auf dem Handy die App **Expo Go** aus dem App Store oder Google Play installieren.
3. Das Projekt herunterladen: Im Programm **Terminal** eingeben:
   ```bash
   git clone https://github.com/saraleada-web/second-hand-bridal-app.git
   cd second-hand-bridal-app
   npm install
   ```

Jedes Mal zum Starten:

```bash
cd second-hand-bridal-app
git pull
npx expo start
```

Dann erscheint ein QR-Code im Terminal. iPhone: mit der Kamera scannen. Android: in Expo Go scannen. Handy und Mac müssen im selben WLAN sein.

## Neue Version holen (ohne git)

1. Expo im Terminal stoppen: `Ctrl + C` drücken.
2. Auf GitHub auf **Code → Download ZIP** klicken.
3. Den alten Ordner `second-hand-bridal-app-main` in Downloads löschen und die neue ZIP entpacken (Doppelklick).
4. Im Terminal:
   ```bash
   cd ~/Downloads/second-hand-bridal-app-main
   npm install
   npx expo start
   ```

## Wo liegt was?

- `src/app/`: alle Bildschirme. Jede Datei ist ein Bildschirm.
  - `(tabs)/_layout.tsx`: die Leiste unten (Entdecken, Tipps, Verkaufen, Chat, Profil)
  - `(tabs)/index.tsx`: Startseite „Entdecken“ (bunt gemischt, Suche, Filter, km-Bubble)
  - `(tabs)/tipps.tsx`: Anzeigen von Hochzeits-Dienstleistern (Arten in `src/dienstleister.ts`, Einträge in `src/dienstleisterSalzburg.ts` und `src/dienstleisterOesterreich.ts`, Texte dort änderbar)
  - `partner.tsx`: Info für Dienstleister mit Link zum Partnerbereich auf der Webseite
  - `mappe/[id].tsx`: Mappe mit Abstimmung, Teilen und Freundinnen einladen
  - `anprobe.tsx`: Virtuelle Anprobe (Vorschau, KI kommt mit dem Server)
  - `faq.tsx`, `support.tsx`, `datenschutz.tsx`: Hilfe & Konto (Fragen und Support-Adresse in `src/hilfe.ts`)
- `web/`: Abstimm-Seite für geteilte Links (mit WhatsApp-Vorschau: Logo + Titel), wird später auf der eigenen Website veröffentlicht
  - `(tabs)/verkaufen.tsx`: Artikel einstellen
  - `(tabs)/chat.tsx`: Nachrichten
  - `(tabs)/profil.tsx`: Profil
  - `umkreis.tsx`: „Wie weit würdest du fahren?“ mit Karte (öffnet sich über die km-Bubble)
  - `filter.tsx`: Filter
  - `artikel/[id].tsx`: Artikel-Detail
- `src/theme.ts`: App-Name, Farben und die Umkreis-Grenzen (Start 150 km, max. 1000 km)
- `src/preise.ts`: alle Preise (Gratis-Tage, Jahresgebühr, Booster) an einer Stelle
- `src/daten.ts`: Beispiel-Artikel (bis die Datenbank kommt)
- `src/appZustand.tsx`: gemeinsame Daten und die Filter-Regeln
- `src/groessen.ts`: Umrechnung der Größen DE / FR / IT / UK / US
- `src/components/`: wiederverwendbare Bausteine (Knöpfe, Icons, Artikel-Kachel)

## Supabase (Server)

- `src/supabase.ts`: Verbindung (Projekt-Adresse + publishable key, beide öffentlich gedacht)
- `src/konto.tsx`: Anmelden, Registrieren, Abmelden, Konto löschen, Profil
- `src/components/Anmeldung.tsx`: Anmelde-/Registrier-Bildschirm nach dem Logo
- `src/dienstleisterDienst.ts`: lädt die Dienstleister für „Tipps“ aus Supabase (in Bildschirmen `useDienstleister()` benutzen)
- `supabase/01_grundlage.sql`: Tabellen, Regeln und Foto-Speicher, im Supabase SQL Editor ausführen
- `supabase/08_absicherung.sql`: Pakete, Anproben, Boosts und das Wochenlimit prüft der Server, die App liest nur (`src/kaeufe.ts`). Zahlen dort und in `src/preise.ts` immer gemeinsam ändern
- `supabase/09_benachrichtigungen.sql` + `supabase/functions/benachrichtigung`: E-Mail an uns bei neuen Meldungen und Einreichungen im Partnerbereich, verschickt über IONOS

## Partnerbereich für Dienstleister

- `supabase/06_partnerbereich.sql`: Tabellen, Regeln und Funktionen (Zugangscodes, Freigabe, Fotos)
- `supabase/07a_…` bis `07d_dienstleister.sql`: die Einträge selbst, erzeugt aus `src/dienstleister*.ts` mit `node skripte/dienstleister-sql.mjs`. Nach neuen Einträgen in den Listen neu erzeugen und in Supabase ausführen. Was ein Betrieb selbst pflegt, wird dabei nie überschrieben.
- `web/partner.html`: Seite für die Betriebe, kommt unverändert auf die Webseite
- `web/partner-freigabe.html`: nur für Sara, auf dem Mac doppelklicken (Freigaben, Codes, Messekarten, Briefe)
- `web/partner-quelle/`: Quelle der beiden Seiten. Nach Änderungen `node skripte/partnerseiten-bauen.mjs`
