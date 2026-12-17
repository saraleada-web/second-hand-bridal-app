// Das Grundgerüst der App. Jede Datei im Ordner src/app ist ein Bildschirm.
// Ein "Stack" legt Bildschirme übereinander (z. B. Artikel-Detail über die Startseite).
import { CormorantGaramond_500Medium, CormorantGaramond_600SemiBold } from '@expo-google-fonts/cormorant-garamond';
import { Inter_400Regular, Inter_500Medium } from '@expo-google-fonts/inter';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { AppZustandProvider } from '../appZustand';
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

  useEffect(() => {
    if (schriftenGeladen || fehler) SplashScreen.hideAsync();
  }, [schriftenGeladen, fehler]);

  if (!schriftenGeladen && !fehler) return null;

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
      </Stack>
    </AppZustandProvider>
  );
}
