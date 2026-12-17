// Die schwebende Leiste unten: Home, Entdecken, Verkaufen (Mitte), Chat, Profil.
import { Tabs } from 'expo-router/tabs';
import { ChatIcon, HausIcon, KachelnIcon, PersonIcon, PlusIcon } from '../../components/Icons';
import { farben, schrift } from '../../theme';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: farben.bordeaux,
        tabBarInactiveTintColor: farben.text,
        tabBarActiveBackgroundColor: farben.bordeauxHell,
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
          backgroundColor: 'rgba(255,255,255,0.97)',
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
        options={{ title: 'Home', tabBarIcon: ({ color, focused }) => <HausIcon farbe={String(color)} gefuellt={focused} /> }}
      />
      <Tabs.Screen name="entdecken" options={{ title: 'Entdecken', tabBarIcon: ({ color }) => <KachelnIcon farbe={String(color)} /> }} />
      <Tabs.Screen name="verkaufen" options={{ title: 'Verkaufen', tabBarIcon: ({ color }) => <PlusIcon farbe={String(color)} /> }} />
      <Tabs.Screen name="chat" options={{ title: 'Chat', tabBarIcon: ({ color }) => <ChatIcon farbe={String(color)} /> }} />
      <Tabs.Screen name="profil" options={{ title: 'Profil', tabBarIcon: ({ color }) => <PersonIcon farbe={String(color)} /> }} />
    </Tabs>
  );
}
