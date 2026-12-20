// Frage direkt nach dem Logo: Ist die Userin hier, um zu kaufen oder um zu verkaufen?
// Danach kommt die passende Begrüßung mit den Sektgläsern (siehe Begruessung.tsx).
// Im Prototyp bei jedem Start, später einmal bei der Registrierung (und im Profil änderbar).
import { useEffect, useRef } from 'react';
import { Animated, Easing, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { farben, schrift } from '../theme';
import { LogoZeichen } from './Logo';

export type Rolle = 'kaufen' | 'verkaufen';

export function Rollenwahl({ sichtbar, waehlen }: { sichtbar: boolean; waehlen: (r: Rolle) => void }) {
  const ein = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!sichtbar) return;
    ein.setValue(0);
    Animated.timing(ein, { toValue: 1, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [sichtbar, ein]);

  const karte = (rolle: Rolle, titel: string, text: string) => (
    <Pressable
      style={({ pressed }) => [styles.wahl, pressed && styles.wahlGedrueckt]}
      onPress={() => waehlen(rolle)}
      accessibilityRole="button"
      accessibilityLabel={titel}
    >
      <Text style={styles.wahlTitel}>{titel}</Text>
      <Text style={styles.wahlText}>{text}</Text>
    </Pressable>
  );

  return (
    <Modal visible={sichtbar} transparent animationType="fade">
      <View style={styles.hintergrund}>
        <Animated.View
          style={[styles.inhalt, { opacity: ein, transform: [{ translateY: ein.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }] }]}
        >
          <LogoZeichen groesse={64} />
          <Text style={styles.titel}>Schön, dass du da bist!</Text>
          <Text style={styles.frage}>Was führt dich zu uns?</Text>
          {karte('kaufen', 'Ich suche mein Traumkleid', 'Brautkleider, Schuhe und Accessoires in deiner Nähe entdecken')}
          {karte('verkaufen', 'Ich möchte verkaufen', 'Mein Brautkleid, meine Schuhe oder Accessoires weitergeben')}
          <Text style={styles.hinweis}>Du kannst natürlich beides tun, jederzeit.</Text>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  hintergrund: { flex: 1, backgroundColor: farben.weiss, alignItems: 'center', justifyContent: 'center', padding: 24 },
  inhalt: { width: '100%', maxWidth: 380, alignItems: 'center', gap: 12 },
  titel: { fontFamily: schrift.titel, fontSize: 30, lineHeight: 36, color: farben.bordeaux, textAlign: 'center', marginTop: 8 },
  frage: { fontFamily: schrift.text, fontSize: 16, color: farben.grau, textAlign: 'center', marginBottom: 8 },
  wahl: {
    width: '100%', borderRadius: 18, borderWidth: 1, borderColor: farben.linie, backgroundColor: farben.weiss,
    paddingVertical: 18, paddingHorizontal: 20, gap: 4,
    shadowColor: '#1E1418', shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 4 },
  },
  wahlGedrueckt: { borderColor: farben.bordeaux, backgroundColor: farben.bordeauxHell },
  wahlTitel: { fontFamily: schrift.titel, fontSize: 22, color: farben.text },
  wahlText: { fontFamily: schrift.text, fontSize: 14, lineHeight: 20, color: farben.grau },
  hinweis: { fontFamily: schrift.text, fontSize: 13, color: farben.grau, marginTop: 6, textAlign: 'center' },
});
