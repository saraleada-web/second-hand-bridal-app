// Fotos zum Artikel: aus der Galerie wählen oder direkt mit der Kamera aufnehmen.
// Nur Fotos (keine Videos), höchstens MAX_FOTOS Stück. Das erste Foto ist das Titelbild.
import * as ImagePicker from 'expo-image-picker';
import { Alert, Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { farben, schrift } from '../theme';
import { KameraIcon } from './Icons';

export const MAX_FOTOS = 30;

type Props = {
  fotos: string[];
  aendern: (fotos: string[]) => void;
  /** ohne den Hinweis auf KI-Vorschläge (z. B. bei Set-Teilen) */
  ohneKi?: boolean;
};

export function FotoAuswahl({ fotos, aendern, ohneKi }: Props) {
  const frei = MAX_FOTOS - fotos.length;

  function keineErlaubnis(was: string) {
    Alert.alert(
      `Kein Zugriff auf ${was}`,
      `Damit du Fotos hinzufügen kannst, erlaube Happily Reloved bitte den Zugriff auf ${was} in den Einstellungen.`,
      [
        { text: 'Abbrechen', style: 'cancel' },
        { text: 'Einstellungen öffnen', onPress: () => Linking.openSettings() },
      ],
    );
  }

  async function ausGalerie() {
    if (frei <= 0) return;
    // Erst um Zustimmung fragen, dann die Galerie öffnen
    const erlaubnis = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!erlaubnis.granted) return keineErlaubnis('deine Fotos');
    const ergebnis = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: frei,
      quality: 0.8,
    });
    if (!ergebnis.canceled) aendern([...fotos, ...ergebnis.assets.map((a) => a.uri)].slice(0, MAX_FOTOS));
  }

  async function mitKamera() {
    if (frei <= 0) return;
    const erlaubnis = await ImagePicker.requestCameraPermissionsAsync();
    if (!erlaubnis.granted) return keineErlaubnis('die Kamera');
    const ergebnis = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.8 });
    if (!ergebnis.canceled) aendern([...fotos, ergebnis.assets[0].uri].slice(0, MAX_FOTOS));
  }

  // Tippen auf die Kachel: erst wählen, ob Kamera oder Galerie
  function hinzufuegen() {
    if (frei <= 0) return;
    Alert.alert('Foto hinzufügen', undefined, [
      { text: 'Foto aufnehmen', onPress: mitKamera },
      { text: 'Aus Galerie auswählen', onPress: ausGalerie },
      { text: 'Abbrechen', style: 'cancel' },
    ]);
  }

  function entfernen(i: number) {
    aendern(fotos.filter((_, j) => j !== i));
  }

  function alsTitelbild(i: number) {
    aendern([fotos[i], ...fotos.filter((_, j) => j !== i)]);
  }

  return (
    <View style={{ gap: 10 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {frei > 0 && (
          <Pressable style={styles.kachel} onPress={hinzufuegen} accessibilityLabel="Foto hinzufügen">
            <KameraIcon farbe={farben.bordeaux} />
            <Text style={styles.kachelText}>Foto hinzufügen</Text>
          </Pressable>
        )}
        {fotos.map((uri, i) => (
          <Pressable key={uri + i} onPress={() => alsTitelbild(i)}>
            <Image source={{ uri }} style={styles.foto} />
            {i === 0 && <Text style={styles.titelbild}>Titelbild</Text>}
            <Pressable onPress={() => entfernen(i)} hitSlop={8} style={styles.weg} accessibilityLabel="Foto entfernen">
              <Text style={styles.wegText}>×</Text>
            </Pressable>
          </Pressable>
        ))}
      </ScrollView>
      <Text style={styles.klein}>
        {fotos.length} von {MAX_FOTOS} Fotos · nur Fotos, keine Videos
        {fotos.length > 1 ? ' · tippe ein Foto an, um es zum Titelbild zu machen' : ''}
      </Text>
      {!ohneKi && <View style={styles.ki}>
        <Text style={styles.kiTitel}>✨ Bald: Vorschläge aus deinen Fotos</Text>
        <Text style={styles.klein}>
          Später erkennt die App auf deinen Fotos zum Beispiel Marke, Kategorie und Farbe (etwa die Marke auf einer Schmuckschachtel) und
          füllt sie dir als Vorschlag vor.
        </Text>
      </View>}
    </View>
  );
}

const styles = StyleSheet.create({
  kachel: {
    width: 120, height: 160, borderRadius: 14, borderWidth: 1.5, borderStyle: 'dashed', borderColor: farben.bordeaux,
    backgroundColor: farben.bordeauxHell, alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  kachelText: { color: farben.bordeaux, fontFamily: schrift.textMittel, fontSize: 13 },
  klein: { color: farben.grau, fontFamily: schrift.text, fontSize: 12 },
  foto: { width: 120, height: 160, borderRadius: 10, backgroundColor: farben.flaeche },
  titelbild: {
    position: 'absolute', left: 4, bottom: 4, backgroundColor: farben.bordeaux, color: farben.weiss,
    fontFamily: schrift.textMittel, fontSize: 10, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6, overflow: 'hidden',
  },
  weg: {
    position: 'absolute', top: 4, right: 4, width: 22, height: 22, borderRadius: 11,
    backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center',
  },
  wegText: { color: farben.weiss, fontSize: 15, lineHeight: 17 },
  ki: { backgroundColor: farben.goldHell, borderRadius: 12, padding: 12, gap: 4 },
  kiTitel: { color: farben.text, fontFamily: schrift.textMittel, fontSize: 13 },
});
