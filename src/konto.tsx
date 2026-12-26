// Das Konto der Nutzerin: angemeldet oder nicht, Profil (Name, Rolle), Anmelden, Registrieren, Abmelden.
import type { Session } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';
import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import type { Rolle } from './components/Rollenwahl';
import { Alert } from 'react-native';
import { alleArtikelFotosLoeschen } from './anzeigen';
import { partnerEintraegeEntfernen } from './dienstleisterDienst';
import { mitAppleAnmelden } from './appleAnmeldung';
import { profilbildAusGalerie, profilbilderLoeschen, profilbildEntfernen, profilbildHochladen } from './profilbild';
import { RECHTSTEXTE_FASSUNG } from './rechtliches';
import { supabase } from './supabase';

export type Profil = { id: string; name: string; ort: string | null; rolle: Rolle | null; bild_url?: string | null };

type KontoWert = {
  /** true, solange beim Start noch geprüft wird, ob jemand angemeldet ist */
  laedt: boolean;
  session: Session | null;
  email: string | null;
  profil: Profil | null;
  /** Gibt eine Fehlermeldung zurück (oder null, wenn alles geklappt hat) */
  anmelden: (email: string, passwort: string) => Promise<string | null>;
  /** bestaetigen = true heißt: Supabase hat eine Bestätigungs-Mail geschickt */
  registrieren: (name: string, email: string, passwort: string) => Promise<{ fehler: string | null; bestaetigen: boolean }>;
  abmelden: () => Promise<void>;
  /** true, wenn das Konto der aktuellen Fassung von AGB und Datenschutz zugestimmt hat */
  zugestimmt: boolean;
  /** Zustimmung (Zeitpunkt + Fassung) beim Konto speichern. Gibt eine Fehlermeldung zurück oder null. */
  zustimmungSpeichern: () => Promise<string | null>;
  /** „Mit Apple anmelden“: Fehlermeldung, 'abgebrochen' oder null bei Erfolg */
  appleAnmelden: () => Promise<string | null>;
  /** Passwort vergessen: schickt eine E-Mail mit Link, der die App öffnet. Gibt eine Fehlermeldung oder null zurück. */
  passwortVergessen: (email: string) => Promise<string | null>;
  /** true, wenn die App über den Link aus der Mail geöffnet wurde: jetzt ein neues Passwort wählen */
  passwortNeuNoetig: boolean;
  /** Neues Passwort speichern (nach dem Link aus der Mail) */
  passwortNeuSetzen: (passwort: string) => Promise<string | null>;
  rolleSpeichern: (rolle: Rolle) => Promise<void>;
  kontoLoeschen: () => Promise<string | null>;
  /** Galerie öffnen und das gewählte Foto als Profilbild speichern. true = hat geklappt */
  profilbildWaehlen: () => Promise<boolean>;
  profilbildLoeschen: () => Promise<void>;
  /** "Ohne Konto umsehen": die App mit Beispieldaten ansehen, ohne Anmeldung */
  gast: boolean;
  setGast: (g: boolean) => void;
};

const KontoKontext = createContext<KontoWert | null>(null);

// Fehlermeldungen von Supabase auf Deutsch
function aufDeutsch(meldung: string): string {
  const m = meldung.toLowerCase();
  if (m.includes('invalid login credentials')) return 'E-Mail oder Passwort stimmt nicht.';
  if (m.includes('email not confirmed')) return 'Bitte bestätige zuerst deine E-Mail-Adresse (Link in der Mail).';
  if (m.includes('already registered') || m.includes('already been registered')) return 'Mit dieser E-Mail gibt es schon ein Konto. Melde dich einfach an.';
  if (m.includes('password should be') || m.includes('weak')) return 'Das Passwort ist zu kurz oder zu einfach (mindestens 8 Zeichen).';
  if (m.includes('invalid') && m.includes('email')) return 'Bitte prüfe deine E-Mail-Adresse.';
  if (m.includes('rate limit') || m.includes('too many')) return 'Zu viele Versuche. Bitte warte kurz und probiere es dann noch einmal.';
  if (m.includes('network') || m.includes('fetch')) return 'Keine Verbindung. Bitte prüfe dein Internet.';
  if (m.includes('should be different')) return 'Bitte wähle ein anderes Passwort als bisher.';
  return meldung;
}

export function KontoProvider({ children }: { children: ReactNode }) {
  const [laedt, setLaedt] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [profil, setProfil] = useState<Profil | null>(null);
  const [gast, setGast] = useState(false);
  const [passwortNeuNoetig, setPasswortNeuNoetig] = useState(false);

  const profilLaden = useCallback(async (id: string) => {
    let { data, error } = await supabase.from('profile').select('id, name, ort, rolle, bild_url').eq('id', id).maybeSingle();
    // Falls die Spalte bild_url (05_profilbild.sql) noch fehlt: ohne Bild laden
    if (error) ({ data } = await supabase.from('profile').select('id, name, ort, rolle').eq('id', id).maybeSingle());
    setProfil(data ? (data as Profil) : null);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLaedt(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_ereignis, neu) => setSession(neu));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session?.user.id) profilLaden(session.user.id);
    else setProfil(null);
  }, [session?.user.id, profilLaden]);

  const anmelden = async (email: string, passwort: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: passwort });
    return error ? aufDeutsch(error.message) : null;
  };

  const registrieren = async (name: string, email: string, passwort: string) => {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password: passwort,
      options: {
        // Zustimmung zu AGB und Datenschutz (Pflicht-Häkchen beim Registrieren): Zeitpunkt und Fassung
        data: { name: name.trim(), agb_zugestimmt_am: new Date().toISOString(), agb_fassung: RECHTSTEXTE_FASSUNG },
        // Nach dem Klick auf den Bestätigungslink erscheint diese schlichte Seite unserer Webseite
        // („E-Mail bestätigt, öffne jetzt die App“), egal ob am Handy oder am Computer geöffnet.
        emailRedirectTo: 'https://www.happily-reloved.com/willkommen',
      },
    });
    if (error) return { fehler: aufDeutsch(error.message), bestaetigen: false };
    // Ohne Sitzung wartet Supabase auf die Bestätigung per E-Mail
    return { fehler: null, bestaetigen: !data.session };
  };

  // Der Link in der Mail führt zurück in die App (Adresse "…/passwort-neu").
  // Supabase hängt die Anmeldedaten hinten an (#access_token=…&refresh_token=…&type=recovery).
  const passwortVergessen = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: Linking.createURL('passwort-neu') });
    return error ? aufDeutsch(error.message) : null;
  };

  const passwortNeuSetzen = async (passwort: string) => {
    const { error } = await supabase.auth.updateUser({ password: passwort });
    if (error) return aufDeutsch(error.message);
    setPasswortNeuNoetig(false);
    return null;
  };

  // Wird die App über den Link aus der Mail geöffnet: Anmeldedaten übernehmen
  useEffect(() => {
    const pruefen = async (url: string | null) => {
      if (!url || !url.includes('access_token')) return;
      const teil = url.split('#')[1] ?? url.split('?')[1] ?? '';
      const werte = Object.fromEntries(teil.split('&').map((p) => p.split('=').map(decodeURIComponent)));
      if (!werte.access_token || !werte.refresh_token) return;
      const { error } = await supabase.auth.setSession({ access_token: werte.access_token, refresh_token: werte.refresh_token });
      if (!error && werte.type === 'recovery') setPasswortNeuNoetig(true);
    };
    Linking.getInitialURL().then(pruefen);
    const abo = Linking.addEventListener('url', ({ url }) => pruefen(url));
    return () => abo.remove();
  }, []);

  const appleAnmelden = async () => {
    const f = await mitAppleAnmelden();
    if (!f) {
      // Profil neu laden, damit der Vorname von Apple gleich zu sehen ist
      const { data } = await supabase.auth.getUser();
      if (data.user) await profilLaden(data.user.id);
    }
    return f;
  };

  const zugestimmt = session?.user.user_metadata?.agb_fassung === RECHTSTEXTE_FASSUNG;
  const zustimmungSpeichern = async () => {
    const { error } = await supabase.auth.updateUser({ data: { agb_zugestimmt_am: new Date().toISOString(), agb_fassung: RECHTSTEXTE_FASSUNG } });
    return error ? aufDeutsch(error.message) : null;
  };

  const abmelden = async () => {
    await supabase.auth.signOut();
  };

  const rolleSpeichern = async (rolle: Rolle) => {
    if (!session) return;
    await supabase.from('profile').update({ rolle }).eq('id', session.user.id);
    setProfil((p) => (p ? { ...p, rolle } : p));
  };

  const profilbildWaehlen = async () => {
    if (!session) return false;
    const uri = await profilbildAusGalerie();
    if (!uri) return false;
    try {
      const url = await profilbildHochladen(session.user.id, uri);
      setProfil((p) => (p ? { ...p, bild_url: url } : p));
      return true;
    } catch (e) {
      console.log('Profilbild hochladen fehlgeschlagen:', e instanceof Error ? e.message : e);
      Alert.alert('Das hat leider nicht geklappt', 'Dein Profilbild konnte nicht gespeichert werden. Bitte probiere es später noch einmal.');
      return false;
    }
  };

  const profilbildLoeschen = async () => {
    if (!session) return;
    await profilbildEntfernen(session.user.id);
    setProfil((p) => (p ? { ...p, bild_url: null } : p));
  };

  const kontoLoeschen = async () => {
    // Profilbild und Artikelfotos zuerst aus dem Foto-Speicher löschen (das geht nur, solange das Konto noch besteht)
    if (session) {
      await profilbilderLoeschen(session.user.id).catch(() => {});
      await alleArtikelFotosLoeschen(session.user.id).catch(() => {});
      await partnerEintraegeEntfernen(session.user.id).catch(() => {});
    }
    const { error } = await supabase.rpc('konto_loeschen');
    if (error) return aufDeutsch(error.message);
    await supabase.auth.signOut();
    return null;
  };

  return (
    <KontoKontext.Provider
      value={{ laedt, session, email: session?.user.email ?? null, profil, anmelden, registrieren, abmelden, appleAnmelden, zugestimmt, zustimmungSpeichern, passwortVergessen, passwortNeuSetzen, passwortNeuNoetig, rolleSpeichern, kontoLoeschen, profilbildWaehlen, profilbildLoeschen, gast, setGast }}
    >
      {children}
    </KontoKontext.Provider>
  );
}

export function useKonto() {
  const wert = useContext(KontoKontext);
  if (!wert) throw new Error('useKonto nur innerhalb von KontoProvider verwenden');
  return wert;
}
