// Support-Anfrage: Thema wählen, Nachricht schreiben, dann öffnet sich die Mail-App mit fertiger E-Mail an SUPPORT_EMAIL.
// Später (mit dem Server) kann die Anfrage auch direkt aus der App verschickt werden.
import { useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Chip } from '../components/Chip';
import { SUPPORT_EMAIL, SUPPORT_THEMEN } from '../hilfe';
import { farben } from '../theme';

export default function SupportSeite() {
  const [thema, setThema] = useState<string>(SUPPORT_THEMEN[0]);
  const [text, setText] = useState('');

  const senden = async () => {
    const url = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Support: ' + thema)}&body=${encodeURIComponent(text)}`;
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('Keine Mail-App gefunden', `Schreib uns gerne direkt an ${SUPPORT_EMAIL}.`);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.inhalt} keyboardShouldPersistTaps="handled">
      <Text style={styles.text}>Wir helfen dir gerne. Deine Anfrage geht direkt an unser Team.</Text>
      <Text style={styles.label}>Worum geht es?</Text>
      <View style={styles.chips}>
        {SUPPORT_THEMEN.map((t) => (
          <Chip key={t} text={t} aktiv={thema === t} onPress={() => setThema(t)} />
        ))}
      </View>
      <Text style={styles.label}>Deine Nachricht</Text>
      <TextInput
        value={text}
        onChangeText={setText}
        multiline
        placeholder="Beschreib kurz dein Anliegen …"
        placeholderTextColor={farben.grau}
        style={styles.eingabe}
      />
      <Pressable style={[styles.knopf, !text.trim() && { opacity: 0.4 }]} disabled={!text.trim()} onPress={senden}>
        <Text style={styles.knopfText}>Anfrage senden</Text>
      </Pressable>
      <Text style={styles.klein}>Es öffnet sich deine Mail-App mit der fertigen Nachricht an {SUPPORT_EMAIL}.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  inhalt: { padding: 20, gap: 12, paddingBottom: 48 },
  text: { fontSize: 15, lineHeight: 22, color: farben.text },
  label: { fontSize: 14, fontWeight: '600', color: farben.text, marginTop: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  eingabe: {
    minHeight: 140, borderRadius: 14, borderWidth: 1, borderColor: farben.linie, backgroundColor: farben.weiss,
    padding: 12, fontSize: 15, color: farben.text, textAlignVertical: 'top',
  },
  knopf: { height: 52, borderRadius: 14, backgroundColor: farben.bordeaux, alignItems: 'center', justifyContent: 'center' },
  knopfText: { color: farben.weiss, fontSize: 16, fontWeight: '600' },
  klein: { fontSize: 12, color: farben.grau, textAlign: 'center' },
});
