// Fenster zum Preis vorschlagen: Betrag eingeben oder einen Vorschlag antippen, dann senden.
import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Artikel, preisText } from '../daten';
import { farben, schrift } from '../theme';
import { Chip } from './Chip';

type Props = {
  artikel: Artikel;
  sichtbar: boolean;
  schliessen: () => void;
  senden: (betrag: number) => void;
};

const RABATTE = [5, 10, 15, 20];

export function PreisVorschlag({ artikel, sichtbar, schliessen, senden }: Props) {
  const [text, setText] = useState('');
  const betrag = Number(text.replace(',', '.'));
  const gueltig = betrag > 0 && betrag < artikel.preis;

  return (
    <Modal visible={sichtbar} transparent animationType="slide" onRequestClose={schliessen}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.hintergrund}>
        <Pressable style={{ flex: 1 }} onPress={schliessen} />
        <View style={styles.blatt}>
          <Text style={styles.titel}>Preis vorschlagen</Text>
          <Text style={styles.grau}>Aktueller Preis: {preisText(artikel.preis)}. Dein Vorschlag landet im Chat mit {artikel.verkaeuferin}.</Text>
          <View style={styles.chips}>
            {RABATTE.map((r) => {
              const wert = Math.round(artikel.preis * (1 - r / 100));
              return <Chip key={r} text={`${preisText(wert)} (−${r} %)`} aktiv={betrag === wert} onPress={() => setText(String(wert))} />;
            })}
          </View>
          <View style={styles.feld}>
            <TextInput
              value={text}
              onChangeText={(t) => setText(t.replace(/[^0-9,.]/g, ''))}
              keyboardType="decimal-pad"
              placeholder="Dein Preis"
              placeholderTextColor={farben.grau}
              style={styles.eingabe}
            />
            <Text style={styles.euro}>€</Text>
          </View>
          {text !== '' && !gueltig && <Text style={styles.warnung}>Der Vorschlag muss unter dem aktuellen Preis liegen.</Text>}
          <Pressable
            style={[styles.knopf, !gueltig && { opacity: 0.4 }]}
            disabled={!gueltig}
            onPress={() => {
              senden(betrag);
              setText('');
            }}
          >
            <Text style={styles.knopfText}>Vorschlag senden</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  hintergrund: { flex: 1, backgroundColor: 'rgba(30,20,24,0.35)' },
  blatt: { backgroundColor: farben.weiss, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 36, gap: 14 },
  titel: { fontFamily: schrift.titel, fontSize: 26, color: farben.bordeaux },
  grau: { fontSize: 13, color: farben.grau, fontFamily: schrift.text },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  feld: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: farben.linie, borderRadius: 14, paddingHorizontal: 14 },
  eingabe: { flex: 1, height: 52, fontSize: 18, color: farben.text },
  euro: { fontSize: 18, color: farben.grau },
  warnung: { fontSize: 12, color: farben.warnung },
  knopf: { height: 52, borderRadius: 14, backgroundColor: farben.bordeaux, alignItems: 'center', justifyContent: 'center' },
  knopfText: { color: farben.weiss, fontSize: 15, fontWeight: '600' },
});
