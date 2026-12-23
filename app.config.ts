// Ergänzt app.json. Für den lokalen Test-Bau mit Xcode und kostenloser Apple-ID:
//   APP_VARIANT=lokal npx expo prebuild -p ios --clean
// Dann bekommt die App eine eigene Test-Kennung, damit com.happilyreloved.app
// für das echte Entwicklerkonto frei bleibt.
import type { ConfigContext, ExpoConfig } from 'expo/config';

const LOKAL = process.env.APP_VARIANT === 'lokal';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...(config as ExpoConfig),
  ios: {
    ...config.ios,
    bundleIdentifier: LOKAL ? 'com.happilyreloved.lokaltest' : config.ios?.bundleIdentifier,
  },
});
