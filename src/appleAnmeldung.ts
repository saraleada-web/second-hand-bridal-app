// „Mit Apple anmelden“ (nur iPhone): Apple bestätigt die Person, Supabase legt das Konto an bzw. meldet an.
// Kein geheimer Apple-Schlüssel nötig: Supabase prüft nur, dass das Zeichen von Apple für unsere App ausgestellt wurde.
import * as AppleAuthentication from 'expo-apple-authentication';
import Constants from 'expo-constants';
import * as Crypto from 'expo-crypto';
import { Platform } from 'react-native';
import { supabase } from './supabase';

/** Ob der Apple-Knopf gezeigt werden soll (iPhone, und nicht im lokalen Test-Bau mit kostenloser Apple-ID) */
export async function appleVerfuegbar(): Promise<boolean> {
  if (Platform.OS !== 'ios') return false;
  if (Constants.expoConfig?.extra?.appleAnmeldung === false) return false;
  try {
    return await AppleAuthentication.isAvailableAsync();
  } catch {
    return false;
  }
}

/** Gibt eine Fehlermeldung zurück, null bei Erfolg, oder 'abgebrochen', wenn die Nutzerin abgebrochen hat */
export async function mitAppleAnmelden(): Promise<string | null> {
  // Einmal-Zahl gegen Missbrauch: Apple bekommt sie verschlüsselt, Supabase im Klartext und vergleicht
  const roh = Crypto.randomUUID();
  const verschluesselt = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, roh);
  let nachweis: AppleAuthentication.AppleAuthenticationCredential;
  try {
    nachweis = await AppleAuthentication.signInAsync({
      requestedScopes: [AppleAuthentication.AppleAuthenticationScope.FULL_NAME, AppleAuthentication.AppleAuthenticationScope.EMAIL],
      nonce: verschluesselt,
    });
  } catch (e) {
    if (e && typeof e === 'object' && 'code' in e && e.code === 'ERR_REQUEST_CANCELED') return 'abgebrochen';
    console.log('Apple-Anmeldung fehlgeschlagen:', e instanceof Error ? e.message : e);
    return 'Die Anmeldung mit Apple hat leider nicht geklappt. Bitte probiere es noch einmal.';
  }
  if (!nachweis.identityToken) return 'Die Anmeldung mit Apple hat leider nicht geklappt. Bitte probiere es noch einmal.';

  const { data, error } = await supabase.auth.signInWithIdToken({ provider: 'apple', token: nachweis.identityToken, nonce: roh });
  if (error || !data.user) {
    console.log('Supabase Apple-Anmeldung:', error?.message);
    return 'Die Anmeldung mit Apple hat leider nicht geklappt. Bitte probiere es noch einmal.';
  }

  // Apple schickt den Vornamen nur beim allerersten Mal. Dann gleich ins Profil übernehmen.
  const vorname = nachweis.fullName?.givenName?.trim();
  if (vorname) {
    await supabase.auth.updateUser({ data: { name: vorname } });
    await supabase.from('profile').update({ name: vorname }).eq('id', data.user.id).eq('name', '');
  }
  return null;
}
