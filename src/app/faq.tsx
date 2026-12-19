// Häufige Fragen. Die Fragen und Antworten stehen in src/hilfe.ts.
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FAQ } from '../hilfe';
import { farben } from '../theme';

export default function FaqSeite() {
  const [offen, setOffen] = useState<number | null>(0);
  return (
    <ScrollView contentContainerStyle={styles.inhalt}>
      {FAQ.map((f, i) => (
        <Pressable key={f.frage} style={styles.karte} onPress={() => setOffen(offen === i ? null : i)}>
          <View style={styles.zeile}>
            <Text style={styles.frage}>{f.frage}</Text>
            <Text style={styles.zeichen}>{offen === i ? '−' : '+'}</Text>
          </View>
          {offen === i && <Text style={styles.antwort}>{f.antwort}</Text>}
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  inhalt: { padding: 20, gap: 10, paddingBottom: 48 },
  karte: { backgroundColor: farben.weiss, borderRadius: 14, borderWidth: 1, borderColor: farben.linie, padding: 14, gap: 8 },
  zeile: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  frage: { flex: 1, fontSize: 15, fontWeight: '600', color: farben.text },
  zeichen: { fontSize: 20, color: farben.bordeaux },
  antwort: { fontSize: 14, lineHeight: 21, color: farben.text },
});
