// Für Dienstleister: kurze Erklärung und der Weg zum Partnerbereich auf der Webseite.
// Dort übernimmt der Betrieb seinen Eintrag und lädt Fotos und Texte hoch (web/partner.html).
import { useLocalSearchParams } from 'expo-router';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useDienstleister } from '../dienstleisterDienst';
import { SUPPORT_EMAIL } from '../hilfe';
import { farben, schrift } from '../theme';

const PARTNER_SEITE = 'https://www.happily-reloved.com/partner.html';

const VORTEILE = [
  'Eigene Fotos, Beschreibung und Preisinfo zeigen',
  'Am Handy oder Computer bearbeiten, ohne App',
  'Eintrag jederzeit ändern oder entfernen',
];

const oeffnen = (adresse: string) =>
  Linking.openURL(adresse).catch(() => Alert.alert('Das hat leider nicht geklappt', `Schreib uns gern an ${SUPPORT_EMAIL}.`));

export default function Partnerbereich() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const eintrag = useDienstleister().find((d) => d.id === id);
  const seite = eintrag ? `${PARTNER_SEITE}?id=${encodeURIComponent(eintrag.id)}` : PARTNER_SEITE;
  const mail = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(`Eintrag ändern oder entfernen${eintrag ? `: ${eintrag.name}, ${eintrag.ort}` : ''}`)}`;

  return (
    <ScrollView contentContainerStyle={styles.seite}>
      <Text style={styles.titel}>Für Dienstleister</Text>
      <Text style={styles.text}>
        Du bietest Leistungen rund um die Hochzeit an? Im Partnerbereich auf unserer Webseite pflegst du deinen Eintrag selbst. Das ist kostenlos.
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

      <Pressable style={styles.knopf} onPress={() => oeffnen(seite)}>
        <Text style={styles.knopfText}>Zum Partnerbereich</Text>
      </Pressable>
      <Pressable style={styles.knopfHell} onPress={() => oeffnen(mail)}>
        <Text style={styles.knopfHellText}>Fehler melden oder Eintrag entfernen lassen</Text>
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
