// Anprobe-Pakete: weitere virtuelle Anproben kaufen, wenn das Guthaben aufgebraucht ist (Preise in preise.ts).
// Die echte Bezahlung kommt später als In-App-Kauf (siehe kaeufe.ts).
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppZustand } from '../appZustand';
import { ANPROBE_BUNDLES, euro } from '../preise';
import { farben, schrift } from '../theme';

export function AnprobenPakete({ sichtbar, schliessen }: { sichtbar: boolean; schliessen: () => void }) {
  const { anprobenGuthaben, anprobenKaufen } = useAppZustand();
  const [kauft, setKauft] = useState(false);
  const leer = anprobenGuthaben <= 0;

  return (
    <Modal visible={sichtbar} transparent animationType="slide" onRequestClose={schliessen}>
      <View style={styles.hintergrund}>
        <View style={styles.karte}>
          <Text style={styles.titel}>{leer ? 'Deine Anproben sind aufgebraucht 💍' : 'Weitere Anproben'}</Text>
          <Text style={styles.text}>
            {leer
              ? 'Hol dir neue und probier weiter, bis es Klick macht.'
              : `Du hast noch ${anprobenGuthaben} ${anprobenGuthaben === 1 ? 'Anprobe' : 'Anproben'}. Hol dir gern noch mehr dazu.`}
          </Text>
          <View style={styles.raster}>
            {ANPROBE_BUNDLES.map((b) => (
              <Pressable
                key={b.anzahl}
                style={styles.paket}
                disabled={kauft}
                onPress={async () => {
                  setKauft(true);
                  const ok = await anprobenKaufen(b.anzahl);
                  setKauft(false);
                  if (ok) schliessen();
                }}
              >
                <Text style={styles.anzahl}>{b.anzahl}</Text>
                <Text style={styles.einheit}>Anproben</Text>
                <Text style={styles.preis}>{euro(b.euro)}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.klein}>Einmal zahlen, kein Abo. Deine Anproben verfallen nicht.</Text>
          <Pressable onPress={schliessen} style={styles.spaeter}>
            <Text style={styles.spaeterText}>Vielleicht später</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  hintergrund: { flex: 1, backgroundColor: 'rgba(30,20,24,0.45)', justifyContent: 'flex-end' },
  karte: { backgroundColor: farben.weiss, borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 22, paddingBottom: 34, gap: 14 },
  titel: { fontFamily: schrift.titel, fontSize: 26, lineHeight: 31, color: farben.bordeaux, textAlign: 'center' },
  text: { fontFamily: schrift.text, fontSize: 15, lineHeight: 21, color: farben.text, textAlign: 'center' },
  raster: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  paket: {
    width: '48%',
    flexGrow: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: farben.gold,
    backgroundColor: farben.bordeauxHell,
  },
  anzahl: { fontFamily: schrift.titel, fontSize: 30, color: farben.bordeaux },
  einheit: { fontFamily: schrift.text, fontSize: 13, color: farben.grau },
  preis: { fontFamily: schrift.textMittel, fontSize: 16, color: farben.text, marginTop: 4 },
  klein: { fontFamily: schrift.text, fontSize: 12, color: farben.grau, textAlign: 'center' },
  spaeter: { alignItems: 'center', padding: 4 },
  spaeterText: { fontFamily: schrift.text, fontSize: 14, color: farben.grau },
});
