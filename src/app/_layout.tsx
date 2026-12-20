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
import { AppZustandProvider } from '../appZustand';
import { Anleitung } from '../components/Anleitung';
import { Begruessung } from '../components/Begruessung';
import { Rolle, Rollenwahl } from '../components/Rollenwahl';
import { farben, schrift } from '../theme';

// Den Startbildschirm mit dem Logo zeigen, bis die Schriften geladen sind.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [schriftenGeladen, fehler] = useFonts({
    CormorantGaramond_500Medium,
    CormorantGaramond_600SemiBold,
    Inter_400Regular,
    Inter_500Medium,
  });

  // Das Logo wird nur beim Öffnen der App gezeigt, gut 1,5 Sekunden lang.
  const [logoSichtbar, setLogoSichtbar] = useState(true);
  // Begrüßung mit Sektgläsern. Im Prototyp bei jedem Start nach dem Logo,
  // später nur einmal direkt nach der Registrierung.
  const [begruessung, setBegruessung] = useState(false);
  // Vorher die Frage: kaufen oder verkaufen? Davon hängt der Begrüßungstext ab.
  const [rollenwahl, setRollenwahl] = useState(true);
  const [rolle, setRolle] = useState<Rolle>('kaufen');
  // Danach eine kurze Anleitung (Tippen in der Mitte geht weiter)
  const [anleitung, setAnleitung] = useState(false);

  useEffect(() => {
    if (schriftenGeladen || fehler) {
      SplashScreen.hideAsync();
      const timer = setTimeout(() => setLogoSichtbar(false), 1600);
      return () => clearTimeout(timer);
    }
  }, [schriftenGeladen, fehler]);

  if (!schriftenGeladen && !fehler) return null;

  if (logoSichtbar) {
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
        <Stack.Screen name="set/[id]" options={{ title: 'Set', headerTintColor: farben.bordeaux }} />
        <Stack.Screen name="mappe/[id]" options={{ title: 'Mappe' }} />
        <Stack.Screen name="anprobe" options={{ title: 'Virtuelle Anprobe' }} />
        <Stack.Screen name="faq" options={{ title: 'Häufige Fragen' }} />
        <Stack.Screen name="support" options={{ title: 'Support' }} />
        <Stack.Screen name="datenschutz" options={{ title: 'Datenschutz' }} />
        <Stack.Screen name="partner" options={{ title: 'Partnerbereich', presentation: 'modal' }} />
        <Stack.Screen name="chat/[id]" options={{ title: 'Chat', headerTintColor: farben.bordeaux }} />
      </Stack>
      <Rollenwahl
        sichtbar={rollenwahl}
        waehlen={(r) => {
          setRolle(r);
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
          // kurz warten, bis das Begrüßungsfenster zu ist (iOS öffnet sonst kein zweites Fenster)
          setTimeout(() => setAnleitung(true), 450);
        }}
      />
      <Anleitung sichtbar={anleitung} fertig={() => setAnleitung(false)} />
    </AppZustandProvider>
  );
}
