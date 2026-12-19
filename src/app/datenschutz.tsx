// Datenschutz (DSGVO). PLATZHALTER: Der echte Text muss vor dem Start rechtlich geprüft werden
// (z. B. mit einem Datenschutz-Generator oder einer Anwältin) und Firmenname, Adresse und Kontakt enthalten.
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SUPPORT_EMAIL } from '../hilfe';
import { farben, schrift } from '../theme';

const ABSCHNITTE = [
  { titel: 'Wer ist verantwortlich?', text: '[Name, Anschrift und Kontakt des Unternehmens folgen.]' },
  { titel: 'Welche Daten wir verarbeiten', text: 'Kontodaten (Name, E-Mail), deine Anzeigen und Fotos, Nachrichten, Mappen, Favoriten und, nur mit deiner Zustimmung, deinen Standort für die Entfernung.' },
  { titel: 'Wofür wir sie nutzen', text: 'Um den Marktplatz zu betreiben: Anzeigen zeigen, Nachrichten zustellen, Entfernungen berechnen und Zahlungen abwickeln.' },
  { titel: 'Fotos für die virtuelle Anprobe', text: 'Dein Foto wird nur für deine Anprobe verwendet, nicht veröffentlicht und auf Wunsch sofort gelöscht.' },
  { titel: 'Deine Rechte', text: `Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung, Datenübertragbarkeit und Widerspruch. Schreib uns an ${SUPPORT_EMAIL}. Außerdem kannst du dich bei der Datenschutzbehörde beschweren.` },
  { titel: 'Konto löschen', text: 'Du kannst dein Konto jederzeit im Profil löschen. Dabei werden deine Daten entfernt, sofern wir sie nicht gesetzlich aufbewahren müssen.' },
];

export default function DatenschutzSeite() {
  return (
    <ScrollView contentContainerStyle={styles.inhalt}>
      <View style={styles.hinweis}>
        <Text style={styles.hinweisText}>Entwurf: Dieser Text wird vor dem Start rechtlich geprüft und vervollständigt.</Text>
      </View>
      {ABSCHNITTE.map((a) => (
        <View key={a.titel} style={{ gap: 4 }}>
          <Text style={styles.titel}>{a.titel}</Text>
          <Text style={styles.text}>{a.text}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  inhalt: { padding: 20, gap: 16, paddingBottom: 48 },
  hinweis: { backgroundColor: farben.goldHell, borderRadius: 12, padding: 12 },
  hinweisText: { fontSize: 13, color: farben.text },
  titel: { fontFamily: schrift.titel, fontSize: 20, color: farben.text },
  text: { fontSize: 14, lineHeight: 21, color: farben.text },
});
