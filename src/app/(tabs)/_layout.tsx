// Die schwebende Leiste unten: Entdecken, Tipps, Verkaufen (Mitte), Chat, Profil.
import { Tabs } from 'expo-router/tabs';
import { StyleSheet } from 'react-native';
import { Glas } from '../../components/Glas';
import { ChatIcon, FunkelnIcon, HausIcon, PersonIcon, PlusIcon } from '../../components/Icons';
import { useAppZustand } from '../../appZustand';
import { farben, schrift } from '../../theme';

export default function TabsLayout() {
  // Kleine Zahl am Chat-Knopf: ungelesene Nachrichten + Benachrichtigungen
  const { ungelesenNachrichten, ungelesenBenachrichtigungen } = useAppZustand();
  const ungelesen = ungelesenNachrichten + ungelesenBenachrichtigungen;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: farben.bordeaux,
        tabBarInactiveTintColor: farben.text,
        tabBarActiveBackgroundColor: 'rgba(185,76,114,0.13)',
        // Leiste aus „Liquid Glass“: Inhalte schimmern beim Scrollen durch
        tabBarBackground: () => <Glas style={[StyleSheet.absoluteFill, { borderRadius: 34 }]} />,
        tabBarLabelStyle: { fontFamily: schrift.textMittel, fontSize: 11 },
        tabBarItemStyle: { borderRadius: 26, marginHorizontal: 2, marginVertical: 6 },
        tabBarStyle: {
          position: 'absolute',
          left: 16,
          right: 16,
          bottom: 24,
          height: 68,
          paddingBottom: 0,
          paddingHorizontal: 6,
          borderRadius: 34,
          borderTopWidth: 0,
          backgroundColor: 'transparent',
          shadowColor: '#2A2326',
          shadowOpacity: 0.12,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 6 },
          elevation: 8,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Entdecken', tabBarIcon: ({ color, focused }) => <HausIcon farbe={String(color)} gefuellt={focused} /> }}
      />
      <Tabs.Screen name="tipps" options={{ title: 'Tipps', tabBarIcon: ({ color }) => <FunkelnIcon farbe={String(color)} /> }} />
      <Tabs.Screen name="verkaufen" options={{ title: 'Verkaufen', tabBarIcon: ({ color }) => <PlusIcon farbe={String(color)} /> }} />
      <Tabs.Screen name="chat" options={{ title: 'Chat', tabBarBadge: ungelesen || undefined, tabBarBadgeStyle: { backgroundColor: farben.bordeaux }, tabBarIcon: ({ color }) => <ChatIcon farbe={String(color)} /> }} />
      <Tabs.Screen name="profil" options={{ title: 'Profil', tabBarIcon: ({ color }) => <PersonIcon farbe={String(color)} /> }} />
    </Tabs>
  );
}
