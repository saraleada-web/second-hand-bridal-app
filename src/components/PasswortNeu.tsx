// Neues Passwort wählen, nachdem man auf den Link in der "Passwort vergessen"-Mail getippt hat.
import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useKonto } from '../konto';
import { farben, schrift } from '../theme';
import { LogoZeichen } from './Logo';

export function PasswortNeu() {
  const { passwortNeuSetzen } = useKonto();
  const [passwort, setPasswort] = useState('');
  const [fehler, setFehler] = useState<string | null>(null);
  const [laeuft, setLaeuft] = useState(false);

  const speichern = async () => {
    setFehler(null);
    if (passwort.length < 8) return setFehler('Das neue Passwort braucht mindestens 8 Zeichen.');
    setLaeuft(true);
    const f = await passwortNeuSetzen(passwort);
    setLaeuft(false);
    if (f) setFehler(f);
  };

  return (
    <SafeAreaView style={styles.seite}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.inhalt}>
          <LogoZeichen groesse={58} />
          <Text style={styles.titel}>Neues Passwort</Text>
          <Text style={styles.untertitel}>Wähle ein neues Passwort mit mindestens 8 Zeichen.</Text>
          <TextInput
            style={styles.feld}
            placeholder="Neues Passwort"
            placeholderTextColor={farben.grau}
            value={passwort}
            onChangeText={setPasswort}
            secureTextEntry
            autoComplete="new-password"
            textContentType="newPassword"
            onSubmitEditing={speichern}
          />
          {fehler && <Text style={styles.fehler}>{fehler}</Text>}
          <Pressable style={[styles.knopf, laeuft && { opacity: 0.7 }]} onPress={speichern} disabled={laeuft}>
            {laeuft ? <ActivityIndicator color={farben.weiss} /> : <Text style={styles.knopfText}>Passwort speichern</Text>}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  seite: { flex: 1, backgroundColor: farben.weiss },
  inhalt: { flex: 1, justifyContent: 'center', padding: 24, gap: 12 },
  titel: { fontFamily: schrift.titel, fontSize: 28, color: farben.bordeaux, textAlign: 'center', marginTop: 6 },
  untertitel: { fontFamily: schrift.text, fontSize: 15, lineHeight: 21, color: farben.grau, textAlign: 'center', marginBottom: 8 },
  feld: {
    height: 52, borderRadius: 14, borderWidth: 1, borderColor: farben.linie, paddingHorizontal: 16,
    fontSize: 16, fontFamily: schrift.text, color: farben.text, backgroundColor: farben.hintergrund,
  },
  fehler: { color: farben.warnung, fontSize: 14, fontFamily: schrift.text, textAlign: 'center' },
  knopf: { height: 52, borderRadius: 14, backgroundColor: farben.bordeaux, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  knopfText: { color: farben.weiss, fontSize: 16, fontFamily: schrift.textMittel },
});
