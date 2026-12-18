// Partnerbereich (Vorschau). Hier können Dienstleister später ihren Eintrag übernehmen,
// ändern oder löschen lassen. Der echte, eigene Zugang kommt mit der Datenbank (Supabase).
import { useLocalSearchParams } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ALLE_DIENSTLEISTER } from '../dienstleister';
import { farben, schrift } from '../theme';

const VORTEILE = [
  'Eigene Texte, Preise und echte Fotos hochladen',
  'Anfragen von Brautpaaren direkt in der App beantworten',
  'Sehen, wie oft dein Eintrag favorisiert wurde',
  'Eintrag jederzeit ändern oder löschen lassen',
];

export default function Partnerbereich() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const eintrag = ALLE_DIENSTLEISTER.find((d) => d.id === id);

  const kommtBald = () =>
    Alert.alert('Kommt bald', 'Der Partnerbereich mit eigenem Zugang kommt im nächsten großen Schritt zusammen mit der Anmeldung.');

  return (
    <ScrollView contentContainerStyle={styles.seite}>
      <Text style={styles.titel}>Für Dienstleister</Text>
      <Text style={styles.text}>
        Du bietest Leistungen rund um die Hochzeit an? Registriere dich im Partnerbereich und pflege deinen Eintrag selbst.
      </Text>

      {eintrag && (
        <View style={styles.box}>
          <Text style={styles.klein}>Dein Eintrag</Text>
          <Text style={styles.name}>{eintrag.name}</Text>
          <Text style={styles.klein}>{eintrag.art} · {eintrag.ort}</Text>
          {eintrag.oeffentlich && (
            <Text style={styles.hinweis}>
              Dieser Eintrag wurde aus öffentlichen Quellen erstellt. Wenn etwas nicht stimmt oder du nicht in der App erscheinen möchtest, sag uns Bescheid.
            </Text>
          )}
        </View>
      )}

      <View style={styles.box}>
        {VORTEILE.map((v) => (
          <Text key={v} style={styles.text}>✓  {v}</Text>
        ))}
      </View>

      <Pressable style={styles.knopf} onPress={kommtBald}>
        <Text style={styles.knopfText}>Als Partner registrieren</Text>
      </Pressable>
      <Pressable style={styles.knopfHell} onPress={kommtBald}>
        <Text style={styles.knopfHellText}>Eintrag ändern oder löschen lassen</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  seite: { padding: 20, gap: 14 },
  titel: { fontFamily: schrift.titel, fontSize: 26, color: farben.bordeaux },
  text: { fontSize: 14, lineHeight: 21, color: farben.text, fontFamily: schrift.text },
  box: { backgroundColor: farben.weiss, borderRadius: 18, padding: 16, gap: 8, borderWidth: 1, borderColor: farben.linie },
  klein: { fontSize: 12, color: farben.grau, fontFamily: schrift.text },
  name: { fontFamily: schrift.titel, fontSize: 20, color: farben.text },
  hinweis: { fontSize: 13, lineHeight: 19, color: farben.text, fontFamily: schrift.text, marginTop: 4 },
  knopf: { paddingVertical: 14, borderRadius: 999, backgroundColor: farben.bordeaux, alignItems: 'center' },
  knopfText: { color: farben.weiss, fontFamily: schrift.textMittel, fontSize: 15 },
  knopfHell: { paddingVertical: 14, borderRadius: 999, borderWidth: 1, borderColor: farben.bordeaux, alignItems: 'center' },
  knopfHellText: { color: farben.bordeaux, fontFamily: schrift.textMittel, fontSize: 15 },
});
