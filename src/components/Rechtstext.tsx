// Zeigt einen rechtlichen Text (Impressum, AGB, Datenschutz).
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Abschnitt } from '../rechtliches';
import { farben, schrift } from '../theme';

export function Rechtstext({ abschnitte }: { abschnitte: Abschnitt[] }) {
  return (
    <ScrollView contentContainerStyle={styles.inhalt}>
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
  titel: { fontFamily: schrift.titel, fontSize: 20, color: farben.text },
  text: { fontSize: 14, lineHeight: 21, color: farben.text },
});
