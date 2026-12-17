// Das Grundgerüst der App. Jede Datei im Ordner src/app ist ein Bildschirm.
// Ein "Stack" legt Bildschirme übereinander (z. B. Artikel-Detail über die Startseite).
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AppZustandProvider } from '../appZustand';
import { farben } from '../theme';

export default function RootLayout() {
  return (
    <AppZustandProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerTintColor: farben.beere,
          headerStyle: { backgroundColor: farben.weiss },
          headerTitleStyle: { color: farben.text },
          contentStyle: { backgroundColor: farben.hintergrund },
          headerBackTitle: 'Zurück',
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="filter" options={{ title: 'Filter', presentation: 'modal' }} />
        <Stack.Screen name="artikel/[id]" options={{ title: '' }} />
      </Stack>
    </AppZustandProvider>
  );
}
