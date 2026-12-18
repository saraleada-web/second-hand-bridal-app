// Preis-Schieberegler mit zwei Knöpfen (von / bis) und Eingabefeldern auf den Euro genau.
// Selbst gebaut, damit er ohne Zusatz-Paket auch in Expo Go läuft.
import { useRef, useState } from 'react';
import { LayoutChangeEvent, PanResponder, StyleSheet, Text, TextInput, View } from 'react-native';
import { farben } from '../theme';

const KNOPF = 28;

type Props = { min: number; max: number; von: number; bis: number; aendern: (von: number, bis: number) => void };

export function PreisRegler({ min, max, von, bis, aendern }: Props) {
  const [breite, setBreite] = useState(0);
  // Aktuelle Werte für die Wisch-Gesten merken (die Gesten werden nur einmal angelegt)
  const werte = useRef({ von, bis, breite, start: 0, aendern });
  werte.current.von = von;
  werte.current.bis = bis;
  werte.current.breite = breite;
  werte.current.aendern = aendern;

  const zuPixel = (euro: number) => ((euro - min) / (max - min)) * breite;
  const zuEuro = (pixel: number, b: number) =>
    Math.round(min + (Math.min(Math.max(pixel, 0), b) / b) * (max - min));

  const geste = (welcher: 'von' | 'bis') =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        const w = werte.current;
        w.start = ((w[welcher] - min) / (max - min)) * w.breite;
      },
      onPanResponderMove: (_, g) => {
        const w = werte.current;
        if (!w.breite) return;
        const euro = zuEuro(w.start + g.dx, w.breite);
        if (welcher === 'von') w.aendern(Math.min(euro, w.bis), w.bis);
        else w.aendern(w.von, Math.max(euro, w.von));
      },
    });

  const vonGeste = useRef(geste('von')).current;
  const bisGeste = useRef(geste('bis')).current;

  return (
    <View style={{ gap: 14 }}>
      <View
        style={styles.bahn}
        onLayout={(e: LayoutChangeEvent) => setBreite(e.nativeEvent.layout.width - KNOPF)}
      >
        <View style={styles.linie} />
        <View style={[styles.linieAktiv, { left: KNOPF / 2 + zuPixel(von), width: zuPixel(bis) - zuPixel(von) }]} />
        <View
          {...vonGeste.panHandlers}
          style={[styles.knopf, { left: zuPixel(von) }]}
          accessibilityRole="adjustable"
          accessibilityLabel={`Mindestpreis ${von} Euro`}
          hitSlop={12}
        />
        <View
          {...bisGeste.panHandlers}
          style={[styles.knopf, { left: zuPixel(bis) }]}
          accessibilityRole="adjustable"
          accessibilityLabel={`Höchstpreis ${bis} Euro`}
          hitSlop={12}
        />
      </View>
      <View style={styles.felder}>
        <EuroFeld beschriftung="von" wert={von} fertig={(v) => aendern(Math.min(Math.max(v, min), bis), bis)} />
        <Text style={styles.strich}>–</Text>
        <EuroFeld beschriftung="bis" wert={bis} fertig={(v) => aendern(von, Math.max(Math.min(v, max), von))} />
      </View>
      {bis >= max && <Text style={styles.hinweis}>Ganz rechts heißt: keine Obergrenze.</Text>}
    </View>
  );
}

function EuroFeld({ beschriftung, wert, fertig }: { beschriftung: string; wert: number; fertig: (v: number) => void }) {
  const [text, setText] = useState<string | null>(null);
  return (
    <View style={styles.feld}>
      <Text style={styles.beschriftung}>{beschriftung}</Text>
      <TextInput
        value={text ?? String(wert)}
        onChangeText={(t) => setText(t.replace(/[^0-9]/g, ''))}
        onEndEditing={() => {
          if (text !== null && text !== '') fertig(Number(text));
          setText(null);
        }}
        keyboardType="number-pad"
        returnKeyType="done"
        accessibilityLabel={`Preis ${beschriftung} in Euro`}
        style={styles.eingabe}
      />
      <Text style={styles.euro}>€</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bahn: { height: KNOPF, justifyContent: 'center' },
  linie: { position: 'absolute', left: KNOPF / 2, right: KNOPF / 2, height: 4, borderRadius: 2, backgroundColor: farben.linie },
  linieAktiv: { position: 'absolute', height: 4, borderRadius: 2, backgroundColor: farben.bordeaux },
  knopf: {
    position: 'absolute', width: KNOPF, height: KNOPF, borderRadius: KNOPF / 2, backgroundColor: farben.weiss,
    borderWidth: 2, borderColor: farben.bordeaux,
    shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 3, shadowOffset: { width: 0, height: 1 }, elevation: 2,
  },
  felder: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  strich: { color: farben.grau, fontSize: 16 },
  feld: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, height: 46, paddingHorizontal: 12,
    borderWidth: 1, borderColor: farben.linie, borderRadius: 12, backgroundColor: farben.weiss,
  },
  beschriftung: { fontSize: 12, color: farben.grau },
  eingabe: { flex: 1, fontSize: 16, fontWeight: '600', color: farben.text, textAlign: 'right' },
  euro: { fontSize: 15, color: farben.text },
  hinweis: { fontSize: 12, color: farben.grau },
});
