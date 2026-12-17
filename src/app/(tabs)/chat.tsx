// Chat: Nachrichten zwischen Käuferinnen und Verkäuferinnen. Kommt richtig in Schritt 6.
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChatIcon } from '../../components/Icons';
import { farben, schrift } from '../../theme';

export default function Chat() {
  return (
    <SafeAreaView style={styles.seite} edges={['top']}>
      <Text style={styles.titel}>Chat</Text>
      <View style={styles.leer}>
        <View style={styles.kreis}>
          <ChatIcon farbe={farben.gold} groesse={36} />
        </View>
        <Text style={styles.leerTitel}>Noch keine Nachrichten</Text>
        <Text style={styles.leerText}>
          Hier schreibst du bald mit anderen Mamas, fragst nach Maßen oder vereinbarst eine Anprobe.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  seite: { flex: 1, backgroundColor: farben.hintergrund, padding: 20 },
  titel: { fontFamily: schrift.titel, fontSize: 32, color: farben.bordeaux },
  leer: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, paddingBottom: 120 },
  kreis: { width: 80, height: 80, borderRadius: 40, borderWidth: 1.5, borderColor: farben.gold, alignItems: 'center', justifyContent: 'center' },
  leerTitel: { fontFamily: schrift.titel, fontSize: 24, color: farben.text },
  leerText: { fontSize: 14, lineHeight: 20, color: farben.grau, textAlign: 'center', maxWidth: 280 },
});
