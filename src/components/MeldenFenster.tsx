// Anzeige oder Person melden: Grund wählen, optional ein paar Worte dazu.
// Die Meldung landet in Supabase (Tabelle "meldungen"), dort prüft das Team sie.
import { useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useKonto } from '../konto';
import { MELDE_GRUENDE, meldungSenden } from '../sicherheit';
import { farben, schrift } from '../theme';
import { Chip } from './Chip';

type Props = {
  sichtbar: boolean;
  schliessen: () => void;
  /** echte Anzeige (Nummer aus Supabase) */
  artikelId?: string;
  /** echte Person (Konto-Nummer) */
  personId?: string;
  /** Überschrift, z. B. "Anzeige melden" */
  titel: string;
};

export function MeldenFenster({ sichtbar, schliessen, artikelId, personId, titel }: Props) {
  const { session } = useKonto();
  const [grund, setGrund] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [laeuft, setLaeuft] = useState(false);

  const fertig = () => {
    setGrund(null);
    setText('');
    schliessen();
  };

  async function senden() {
    if (!grund) return;
    // Beispiel-Anzeigen aus dem Prototyp gibt es nicht in Supabase: nur bedanken
    if (session && (artikelId || personId)) {
      setLaeuft(true);
      const f = await meldungSenden({ artikelId, personId, grund, text });
      setLaeuft(false);
      if (f) return Alert.alert('Das hat leider nicht geklappt', f);
    }
    fertig();
    Alert.alert('Danke für deine Meldung', 'Wir schauen uns das so schnell wie möglich an. Die gemeldete Person erfährt nicht, wer gemeldet hat.');
  }

  return (
    <Modal visible={sichtbar} transparent animationType="slide" onRequestClose={fertig}>
      <KeyboardAvoidingView style={styles.hintergrund} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.karte}>
          <ScrollView contentContainerStyle={{ gap: 12 }} keyboardShouldPersistTaps="handled">
            <Text style={styles.titel}>{titel}</Text>
            <Text style={styles.text}>Was stimmt nicht? Deine Meldung ist vertraulich.</Text>
            <View style={styles.gruende}>
              {MELDE_GRUENDE.map((g) => (
                <Chip key={g} text={g} symbol={false} aktiv={grund === g} onPress={() => setGrund(g)} />
              ))}
            </View>
            <TextInput
              style={styles.feld}
              placeholder="Möchtest du etwas ergänzen? (optional)"
              placeholderTextColor={farben.grau}
              value={text}
              onChangeText={setText}
              multiline
            />
            <Pressable style={[styles.knopf, !grund && { opacity: 0.5 }]} onPress={senden} disabled={!grund || laeuft}>
              {laeuft ? <ActivityIndicator color={farben.weiss} /> : <Text style={styles.knopfText}>Meldung senden</Text>}
            </Pressable>
            <Pressable onPress={fertig} style={{ alignItems: 'center', padding: 6 }}>
              <Text style={styles.abbrechen}>Abbrechen</Text>
            </Pressable>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  hintergrund: { flex: 1, backgroundColor: 'rgba(30,20,24,0.45)', justifyContent: 'flex-end' },
  karte: { backgroundColor: farben.weiss, borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 22, paddingBottom: 34, maxHeight: '88%' },
  titel: { fontFamily: schrift.titel, fontSize: 26, color: farben.bordeaux },
  text: { fontFamily: schrift.text, fontSize: 14, color: farben.grau },
  gruende: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  feld: {
    minHeight: 80, borderRadius: 14, borderWidth: 1, borderColor: farben.linie, padding: 12,
    fontSize: 15, fontFamily: schrift.text, color: farben.text, backgroundColor: farben.hintergrund, textAlignVertical: 'top',
  },
  knopf: { height: 52, borderRadius: 26, backgroundColor: farben.bordeaux, alignItems: 'center', justifyContent: 'center' },
  knopfText: { color: farben.weiss, fontSize: 16, fontFamily: schrift.textMittel },
  abbrechen: { fontFamily: schrift.text, fontSize: 14, color: farben.grau },
});
