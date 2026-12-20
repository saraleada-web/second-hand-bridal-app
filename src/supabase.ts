// Verbindung zu unserer Supabase-Datenbank (Konten, Anzeigen, Fotos, Chat).
// Die Adresse und der "publishable key" dürfen in der App stehen: Sie sind öffentlich gedacht.
// Was jemand lesen oder ändern darf, regeln die Regeln in supabase/01_grundlage.sql.
// Niemals den "secret key" oder das Datenbank-Passwort hier eintragen!
import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

export const SUPABASE_URL = 'https://pqelsnhecnnvzuzyfzho.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_O0LxHYd4odfNHx9yPILZNQ_d1Pe-5hF';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    // Auf dem Handy merkt sich die App die Anmeldung, damit man nicht jedes Mal neu einloggen muss
    ...(Platform.OS !== 'web' ? { storage: AsyncStorage } : {}),
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Die Anmeldung nur erneuern, solange die App im Vordergrund ist
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (zustand) => {
    if (zustand === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}
