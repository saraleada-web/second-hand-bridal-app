// Das Grundgerüst der App. Jede Datei im Ordner src/app ist ein Bildschirm.
// Ein "Stack" legt Bildschirme übereinander (z. B. Artikel-Detail über die Startseite).
import { CormorantGaramond_500Medium, CormorantGaramond_600SemiBold } from '@expo-google-fonts/cormorant-garamond';
import { Inter_400Regular, Inter_500Medium } from '@expo-google-fonts/inter';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Image, View } from 'react-native';
import { Anmeldung } from '../components/Anmeldung';
import { PasswortNeu } from '../components/PasswortNeu';
import { StandortStart } from '../components/StandortFrage';
import { AppZustandProvider } from '../appZustand';
import { Anleitung } from '../components/Anleitung';
import { Begruessung } from '../components/Begruessung';
import { ProfilbildFrage } from '../components/ProfilbildFrage';
import { ZustimmungSeite } from '../components/Zustimmung';
import { Rolle, Rollenwahl } from '../components/Rollenwahl';
import { BildRechner } from '../fotosuche/BildRechner';
import { EigeneFotosBeschreiben } from '../fotosuche/EigeneFotosBeschreiben';
import { KontoProvider, useKonto } from '../konto';
import { farben, schrift } from '../theme';

// Den Startbildschirm mit dem Logo zeigen, bis die Schriften geladen sind.
SplashScreen.preventAutoHideAsync();

function LogoBild() {
  return (
    <View style={{ flex: 1, backgroundColor: farben.weiss, alignItems: 'center', justifyContent: 'center' }}>
      <Image
        source={require('../../assets/splash-icon.png')}
        style={{ width: 260, height: 225 }}
        resizeMode="contain"
        accessibilityLabel="Happily Reloved, Preloved Bridal"
      />
    </View>
  );
}

export default function RootLayout() {
  const [schriftenGeladen, fehler] = useFonts({
    CormorantGaramond_500Medium,
    CormorantGaramond_600SemiBold,
    Inter_400Regular,
    Inter_500Medium,
  });

  // Das Logo wird nur beim Öffnen der App gezeigt, gut 1,5 Sekunden lang.
  const [logoSichtbar, setLogoSichtbar] = useState(true);

  useEffect(() => {
    if (schriftenGeladen || fehler) {
      SplashScreen.hideAsync();
      const timer = setTimeout(() => setLogoSichtbar(false), 1600);
      return () => clearTimeout(timer);
    }
  }, [schriftenGeladen, fehler]);

  if (!schriftenGeladen && !fehler) return null;

  return (
    <KontoProvider>
      {logoSichtbar ? <LogoBild /> : <Inhalt />}
    </KontoProvider>
  );
}

// Ablauf nach dem Logo:
// nicht angemeldet → Anmelden/Registrieren (oder "ohne Konto umsehen")
// neues Konto (noch keine Wahl gespeichert) → Kaufen oder Verkaufen? → Sektgläser → Profilbild (optional) → kurze Anleitung
// schon bekanntes Konto → direkt in die App
function Inhalt() {
  const { laedt, session, profil, gast, rolleSpeichern, passwortNeuNoetig, zugestimmt } = useKonto();
  const [rollenwahl, setRollenwahl] = useState(false);
  const [rolle, setRolle] = useState<Rolle>('kaufen');
  const [begruessung, setBegruessung] = useState(false);
  const [anleitung, setAnleitung] = useState(false);
  const [bildFrage, setBildFrage] = useState(false);
  const [ablaufGezeigt, setAblaufGezeigt] = useState(false);
  // läuft gerade Kaufen/Verkaufen → Sektgläser → Anleitung?
  const [ablaufLaeuft, setAblaufLaeuft] = useState(false);

  // Begrüßungs-Ablauf einmal starten: bei neuem Konto oder beim Umsehen ohne Konto
  const brauchtAblauf = (!!session && !!profil && profil.rolle === null) || (!session && gast);
  useEffect(() => {
    if (brauchtAblauf && !ablaufGezeigt) {
      setAblaufGezeigt(true);
      setAblaufLaeuft(true);
      setRollenwahl(true);
    }
  }, [brauchtAblauf, ablaufGezeigt]);
  // Nach dem Abmelden soll ein neues Konto den Ablauf wieder sehen
  useEffect(() => {
    if (!session && !gast) setAblaufGezeigt(false);
  }, [session, gast]);

  if (laedt) return <LogoBild />;
  if (passwortNeuNoetig) return <PasswortNeu />;
  if (!session && !gast) return <Anmeldung />;
  // Ohne gespeicherte Zustimmung zu AGB und Datenschutz (z. B. erste Anmeldung mit Apple) erst zustimmen
  if (session && !zugestimmt) return <ZustimmungSeite />;

  return (
    <AppZustandProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerTintColor: farben.bordeaux,
          headerStyle: { backgroundColor: farben.weiss },
          headerTitleStyle: { color: farben.text, fontFamily: schrift.titel, fontSize: 22 },
          contentStyle: { backgroundColor: farben.hintergrund },
          headerBackTitle: 'Zurück',
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="filter" options={{ title: 'Filter', presentation: 'modal' }} />
        <Stack.Screen name="umkreis" options={{ title: 'Umkreis', presentation: 'modal' }} />
        <Stack.Screen name="artikel/[id]" options={{ title: '' }} />
        <Stack.Screen name="bearbeiten/[id]" options={{ title: 'Anzeige bearbeiten' }} />
        <Stack.Screen name="set/[id]" options={{ title: 'Set', headerTintColor: farben.bordeaux }} />
        <Stack.Screen name="mappe/[id]" options={{ title: 'Mappe' }} />
        <Stack.Screen name="anprobe" options={{ title: 'Virtuelle Anprobe' }} />
        <Stack.Screen name="fotosuche" options={{ title: 'Fotosuche' }} />
        <Stack.Screen name="faq" options={{ title: 'Häufige Fragen' }} />
        <Stack.Screen name="support" options={{ title: 'Support' }} />
        <Stack.Screen name="datenschutz" options={{ title: 'Datenschutz' }} />
        <Stack.Screen name="impressum" options={{ title: 'Impressum' }} />
        <Stack.Screen name="lizenzen" options={{ title: 'Lizenzen' }} />
        <Stack.Screen name="agb" options={{ title: 'Nutzungsbedingungen (AGB)' }} />
        <Stack.Screen name="partner" options={{ title: 'Partnerbereich', presentation: 'modal' }} />
        <Stack.Screen name="passwort-neu" options={{ headerShown: false }} />
        <Stack.Screen name="chat/[id]" options={{ title: 'Chat', headerTintColor: farben.bordeaux }} />
      </Stack>
      <Rollenwahl
        sichtbar={rollenwahl}
        waehlen={(r) => {
          setRolle(r);
          rolleSpeichern(r);
          setRollenwahl(false);
          // kurz warten, bis das erste Fenster zu ist (iOS öffnet sonst kein zweites Fenster)
          setTimeout(() => setBegruessung(true), 450);
        }}
      />
      <Begruessung
        sichtbar={begruessung}
        rolle={rolle}
        schliessen={() => {
          setBegruessung(false);
          // kurz warten, bis das Begrüßungsfenster zu ist (iOS öffnet sonst kein zweites Fenster).
          // Mit Konto kommt erst die Frage nach dem Profilbild, dann die Anleitung.
          setTimeout(() => (session ? setBildFrage(true) : setAnleitung(true)), 450);
        }}
      />
      <ProfilbildFrage
        sichtbar={bildFrage}
        fertig={() => {
          setBildFrage(false);
          setTimeout(() => setAnleitung(true), 450);
        }}
      />
      <Anleitung
        sichtbar={anleitung}
        fertig={() => {
          setAnleitung(false);
          setAblaufLaeuft(false);
        }}
      />
      {/* Danach (oder gleich beim Start) einmal nach dem Standort fragen */}
      <StandortStart bereit={!ablaufLaeuft && (!brauchtAblauf || ablaufGezeigt) && (!session || !!profil)} />
      {/* Fotosuche: rechnet unsichtbar auf dem Handy */}
      <BildRechner />
      <EigeneFotosBeschreiben />
    </AppZustandProvider>
  );
}
