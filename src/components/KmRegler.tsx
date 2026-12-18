// Ein Schieberegler mit einem Knopf, auf den Kilometer genau, plus Eingabefeld.
// Selbst gebaut (wie der Preis-Regler), damit er ohne Zusatz-Paket in Expo Go läuft.
import { useRef, useState } from 'react';
import { LayoutChangeEvent, PanResponder, StyleSheet, Text, TextInput, View } from 'react-native';
import { farben } from '../theme';

const KNOPF = 32;

// Der Regler ist links feiner als rechts (quadratisch): kurze Strecken lassen sich genau einstellen,
// trotzdem reicht er bis 1000 km.
const anteilZuKm = (anteil: number, min: number, max: number) => Math.round(min + anteil * anteil * (max - min));
const kmZuAnteil = (km: number, min: number, max: number) => Math.sqrt((km - min) / (max - min));

type Props = { min: number; max: number; wert: number; aendern: (km: number) => void };

export function KmRegler({ min, max, wert, aendern }: Props) {
  const [breite, setBreite] = useState(0);
  const [text, setText] = useState<string | null>(null);
  const w = useRef({ wert, breite, start: 0, aendern });
  w.current.wert = wert;
  w.current.breite = breite;
  w.current.aendern = aendern;

  const zuPixel = (km: number) => kmZuAnteil(km, min, max) * breite;

  const geste = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        w.current.start = kmZuAnteil(w.current.wert, min, max) * w.current.breite;
      },
      onPanResponderMove: (_, g) => {
        const b = w.current.breite;
        if (!b) return;
        const px = Math.min(Math.max(w.current.start + g.dx, 0), b);
        w.current.aendern(anteilZuKm(px / b, min, max));
      },
    }),
  ).current;

  return (
    <View style={{ gap: 16 }}>
      <View style={styles.bahn} onLayout={(e: LayoutChangeEvent) => setBreite(e.nativeEvent.layout.width - KNOPF)}>
        <View style={styles.linie} />
        <View style={[styles.linieAktiv, { width: zuPixel(wert) }]} />
        <View
          {...geste.panHandlers}
          style={[styles.knopf, { left: zuPixel(wert) }]}
          accessibilityRole="adjustable"
          accessibilityLabel={`Umkreis ${wert} Kilometer`}
          hitSlop={12}
        />
      </View>
      <View style={styles.skala}>
        <Text style={styles.klein}>{min} km</Text>
        <Text style={styles.klein}>{max} km</Text>
      </View>
      <View style={styles.feld}>
        <Text style={styles.klein}>Genau</Text>
        <TextInput
          value={text ?? String(wert)}
          onChangeText={(t) => setText(t.replace(/[^0-9]/g, ''))}
          onEndEditing={() => {
            if (text) aendern(Math.min(Math.max(Number(text), min), max));
            setText(null);
          }}
          keyboardType="number-pad"
          returnKeyType="done"
          accessibilityLabel="Umkreis in Kilometern"
          style={styles.eingabe}
        />
        <Text style={styles.einheit}>km</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bahn: { height: KNOPF, justifyContent: 'center' },
  linie: { position: 'absolute', left: KNOPF / 2, right: KNOPF / 2, height: 4, borderRadius: 2, backgroundColor: farben.linie },
  linieAktiv: { position: 'absolute', left: KNOPF / 2, height: 4, borderRadius: 2, backgroundColor: farben.bordeaux },
  knopf: {
    position: 'absolute', width: KNOPF, height: KNOPF, borderRadius: KNOPF / 2, backgroundColor: farben.weiss,
    borderWidth: 2, borderColor: farben.bordeaux,
    shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 3, shadowOffset: { width: 0, height: 1 }, elevation: 2,
  },
  skala: { flexDirection: 'row', justifyContent: 'space-between', marginTop: -8 },
  klein: { fontSize: 12, color: farben.grau },
  feld: {
    flexDirection: 'row', alignItems: 'center', gap: 8, height: 48, paddingHorizontal: 14, alignSelf: 'center', minWidth: 170,
    borderWidth: 1, borderColor: farben.linie, borderRadius: 12, backgroundColor: farben.weiss,
  },
  eingabe: { flex: 1, fontSize: 18, fontWeight: '600', color: farben.text, textAlign: 'right' },
  einheit: { fontSize: 16, color: farben.text },
});
