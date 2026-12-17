# Zweites Ja

App für Second-Hand-Brautmode: Brautkleider, Schuhe und Accessoires, nur gebraucht und nur im Umkreis von max. 150 km.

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

## Wo liegt was?

- `App.tsx`: der Bildschirm, den man gerade sieht
- `src/groessen.ts`: Umrechnung der Größen DE / FR / IT / UK / US
- `app.json`: Name und Einstellungen der App
