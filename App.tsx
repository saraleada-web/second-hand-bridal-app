import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { DE_GROESSEN, GROESSENSYSTEME, Groessensystem, inAllenSystemen, vonDE } from './src/groessen';

// Unsere Farben aus dem Entwurf
const FARBEN = {
  hintergrund: '#FBF8F6',
  text: '#2A2326',
  grau: '#6B5F63',
  beere: '#8E3B53',
  linie: '#E8E0E2',
};

export default function App() {
  // "useState" merkt sich Werte, die sich ändern können.
  const [system, setSystem] = useState<Groessensystem>('DE');
  const [deGroesse, setDeGroesse] = useState(38);

  return (
    <View style={styles.seite}>
      <Text style={styles.logo}>Zweites Ja</Text>
      <Text style={styles.untertitel}>Second-Hand-Brautmode in deiner Nähe</Text>

      <Text style={styles.ueberschrift}>Größensystem</Text>
      <View style={styles.reihe}>
        {GROESSENSYSTEME.map((s) => (
          <Pressable key={s} onPress={() => setSystem(s)} style={[styles.knopf, s === system && styles.knopfAktiv]}>
            <Text style={[styles.knopfText, s === system && styles.knopfTextAktiv]}>{s}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.ueberschrift}>Größe</Text>
      <View style={styles.reihe}>
        {DE_GROESSEN.map((de) => (
          <Pressable key={de} onPress={() => setDeGroesse(de)} style={[styles.knopf, de === deGroesse && styles.knopfAktiv]}>
            <Text style={[styles.knopfText, de === deGroesse && styles.knopfTextAktiv]}>{vonDE(de, system)}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.ueberschrift}>Entspricht</Text>
      <View style={styles.reihe}>
        {inAllenSystemen(deGroesse, 'DE').map(({ system: s, groesse }) => (
          <View key={s} style={styles.umrechnung}>
            <Text style={styles.klein}>{s}</Text>
            <Text style={styles.wert}>{groesse}</Text>
          </View>
        ))}
      </View>

      <StatusBar style="dark" />
    </View>
  );
}

const styles = StyleSheet.create({
  seite: { flex: 1, backgroundColor: FARBEN.hintergrund, paddingHorizontal: 20, paddingTop: 80, gap: 12 },
  logo: { fontSize: 36, fontWeight: '600', color: FARBEN.beere },
  untertitel: { fontSize: 15, color: FARBEN.grau, marginBottom: 12 },
  ueberschrift: { fontSize: 15, fontWeight: '600', color: FARBEN.text, marginTop: 12 },
  reihe: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  knopf: { minWidth: 56, height: 44, paddingHorizontal: 12, borderRadius: 12, borderWidth: 1, borderColor: FARBEN.linie, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  knopfAktiv: { backgroundColor: FARBEN.beere, borderColor: FARBEN.beere },
  knopfText: { fontSize: 16, fontWeight: '600', color: FARBEN.text },
  knopfTextAktiv: { color: '#fff' },
  umrechnung: { width: 56, paddingVertical: 8, borderRadius: 10, backgroundColor: '#fff', alignItems: 'center' },
  klein: { fontSize: 11, color: FARBEN.grau },
  wert: { fontSize: 18, fontWeight: '600', color: FARBEN.text },
});
