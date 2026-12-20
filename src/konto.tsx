// Das Konto der Nutzerin: angemeldet oder nicht, Profil (Name, Rolle), Anmelden, Registrieren, Abmelden.
import type { Session } from '@supabase/supabase-js';
import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import type { Rolle } from './components/Rollenwahl';
import { supabase } from './supabase';

export type Profil = { id: string; name: string; ort: string | null; rolle: Rolle | null };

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
  rolleSpeichern: (rolle: Rolle) => Promise<void>;
  kontoLoeschen: () => Promise<string | null>;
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
  return meldung;
}

export function KontoProvider({ children }: { children: ReactNode }) {
  const [laedt, setLaedt] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [profil, setProfil] = useState<Profil | null>(null);
  const [gast, setGast] = useState(false);

  const profilLaden = useCallback(async (id: string) => {
    const { data } = await supabase.from('profile').select('id, name, ort, rolle').eq('id', id).maybeSingle();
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
      options: { data: { name: name.trim() } },
    });
    if (error) return { fehler: aufDeutsch(error.message), bestaetigen: false };
    // Ohne Sitzung wartet Supabase auf die Bestätigung per E-Mail
    return { fehler: null, bestaetigen: !data.session };
  };

  const abmelden = async () => {
    await supabase.auth.signOut();
  };

  const rolleSpeichern = async (rolle: Rolle) => {
    if (!session) return;
    await supabase.from('profile').update({ rolle }).eq('id', session.user.id);
    setProfil((p) => (p ? { ...p, rolle } : p));
  };

  const kontoLoeschen = async () => {
    const { error } = await supabase.rpc('konto_loeschen');
    if (error) return aufDeutsch(error.message);
    await supabase.auth.signOut();
    return null;
  };

  return (
    <KontoKontext.Provider
      value={{ laedt, session, email: session?.user.email ?? null, profil, anmelden, registrieren, abmelden, rolleSpeichern, kontoLoeschen, gast, setGast }}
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
