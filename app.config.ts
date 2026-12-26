// Ergänzt app.json. Für den lokalen Test-Bau mit Xcode und kostenloser Apple-ID:
//   APP_VARIANT=lokal npx expo prebuild -p ios --clean
// Dann bekommt die App eine eigene Test-Kennung, damit com.happilyreloved.app
// für das echte Entwicklerkonto frei bleibt.
//
// „Mit Apple anmelden“ braucht die Berechtigung „Sign in with Apple“. Die gibt es mit einer
// kostenlosen Apple-ID (Personal Team) nicht, darum bleibt sie im lokalen Test-Bau aus und der
// Apple-Knopf wird dort nicht gezeigt. In Expo Go und im echten Bau ist sie an.
import type { ConfigContext, ExpoConfig } from 'expo/config';
import { withEntitlementsPlist, type ConfigPlugin } from 'expo/config-plugins';

const LOKAL = process.env.APP_VARIANT === 'lokal';

// Im lokalen Test-Bau die Apple-Anmelde-Berechtigung sicher entfernen (Expo fügt sie sonst automatisch hinzu)
const ohneAppleAnmeldung: ConfigPlugin = (c) =>
  withEntitlementsPlist(c, (m) => {
    delete m.modResults['com.apple.developer.applesignin'];
    return m;
  });

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...(config as ExpoConfig),
  ios: {
    ...config.ios,
    bundleIdentifier: LOKAL ? 'com.happilyreloved.lokaltest' : config.ios?.bundleIdentifier,
    usesAppleSignIn: !LOKAL,
  },
  plugins: [...(config.plugins ?? []), ...(LOKAL ? [ohneAppleAnmeldung] : ['expo-apple-authentication'])] as ExpoConfig['plugins'],
  extra: { ...config.extra, appleAnmeldung: !LOKAL },
});
