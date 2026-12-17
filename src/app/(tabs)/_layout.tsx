// Die Leiste unten mit den vier Bereichen der App.
import { Tabs } from 'expo-router/tabs';
import { PersonIcon, PinIcon, PlusIcon, SucheIcon } from '../../components/Icons';
import { farben } from '../../theme';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: farben.bordeaux,
        tabBarInactiveTintColor: farben.grau,
        tabBarStyle: { backgroundColor: farben.weiss, borderTopColor: farben.linie },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Entdecken', tabBarIcon: ({ color }) => <SucheIcon farbe={String(color)} /> }} />
      <Tabs.Screen name="karte" options={{ title: 'Karte', tabBarIcon: ({ color }) => <PinIcon farbe={String(color)} /> }} />
      <Tabs.Screen name="verkaufen" options={{ title: 'Verkaufen', tabBarIcon: ({ color }) => <PlusIcon farbe={String(color)} /> }} />
      <Tabs.Screen name="profil" options={{ title: 'Profil', tabBarIcon: ({ color }) => <PersonIcon farbe={String(color)} /> }} />
    </Tabs>
  );
}
