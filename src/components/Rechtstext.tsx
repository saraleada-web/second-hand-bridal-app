// Zeigt einen rechtlichen Text (Impressum, AGB, Datenschutz) mit Entwurfs-Hinweis.
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Abschnitt } from '../rechtliches';
import { farben, schrift } from '../theme';

export function Rechtstext({ abschnitte }: { abschnitte: Abschnitt[] }) {
  return (
    <ScrollView contentContainerStyle={styles.inhalt}>
      <View style={styles.hinweis}>
        <Text style={styles.hinweisText}>Entwurf: Dieser Text wird vor dem Start rechtlich geprüft und vervollständigt.</Text>
      </View>
      {abschnitte.map((a) => (
        <View key={a.titel} style={{ gap: 4 }}>
          <Text style={styles.titel}>{a.titel}</Text>
          <Text style={styles.text}>{a.text}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  inhalt: { padding: 20, gap: 16, paddingBottom: 48 },
  hinweis: { backgroundColor: farben.goldHell, borderRadius: 12, padding: 12 },
  hinweisText: { fontSize: 13, color: farben.text },
  titel: { fontFamily: schrift.titel, fontSize: 20, color: farben.text },
  text: { fontSize: 14, lineHeight: 21, color: farben.text },
});
