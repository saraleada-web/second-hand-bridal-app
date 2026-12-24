// Kleines Fenster mit dem Anprobe-Clip, z. B. aus den Paketen heraus: "So könnte es an dir aussehen".
// Nach dem Schließen landet man wieder dort, wo man herkam.
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { farben, schrift } from '../theme';
import { AnprobeShow } from './AnprobeShow';

export function AnprobeVorschau({ sichtbar, schliessen, zurueckText = 'Zurück' }: { sichtbar: boolean; schliessen: () => void; zurueckText?: string }) {
  return (
    <Modal visible={sichtbar} animationType="fade" onRequestClose={schliessen}>
      <View style={styles.seite}>
        <Text style={styles.titel}>Virtuelle Anprobe</Text>
        {sichtbar && <AnprobeShow />}
        <Text style={styles.text}>Foto hochladen, Kleid, Schuhe oder Schmuck wählen und in Sekunden sehen, wie alles an dir aussieht.</Text>
        <Pressable style={styles.knopf} onPress={schliessen} accessibilityRole="button">
          <Text style={styles.knopfText}>{zurueckText}</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

/** Der kleine Link, der das Fenster öffnet */
export function AnprobeVorschauLink({ onPress }: { onPress: () => void }) {
  return (
    <Pressable onPress={onPress} hitSlop={8} accessibilityRole="button" style={styles.link}>
      <Text style={styles.linkText}>▶ So könnte die virtuelle Anprobe an dir aussehen. Schau dir den Clip an!</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  seite: { flex: 1, backgroundColor: farben.bordeauxHell, alignItems: 'center', justifyContent: 'center', gap: 14, padding: 28 },
  titel: { fontFamily: schrift.titel, fontSize: 28, lineHeight: 33, color: farben.bordeaux, textAlign: 'center' },
  text: { fontSize: 15, lineHeight: 22, color: farben.text, textAlign: 'center', fontFamily: schrift.text, maxWidth: 320 },
  knopf: { marginTop: 6, paddingVertical: 13, paddingHorizontal: 26, borderRadius: 26, backgroundColor: farben.bordeaux },
  knopfText: { color: farben.weiss, fontSize: 15, fontFamily: schrift.textMittel },
  link: { alignSelf: 'center', paddingVertical: 2 },
  linkText: { textAlign: 'center', lineHeight: 20, color: farben.bordeaux, fontSize: 14, fontFamily: schrift.textMittel, textDecorationLine: 'underline' },
});
