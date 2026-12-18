// Tipps: Anzeigen von Fotografen, Juwelieren, Planern, Floristen usw. in der Nähe.
import { useState } from 'react';
import { Alert, FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppZustand } from '../../appZustand';
import { Chip } from '../../components/Chip';
import { UmkreisBubble } from '../../components/UmkreisBubble';
import { BEISPIEL_DIENSTLEISTER, DIENSTLEISTER_ARTEN, DienstleisterArt } from '../../dienstleister';
import { farben, MAX_UMKREIS_KM, PLATZ_FUER_LEISTE, schrift } from '../../theme';

export default function Tipps() {
  const { filter } = useAppZustand();
  const [art, setArt] = useState<DienstleisterArt | 'Alle'>('Alle');

  const liste = BEISPIEL_DIENSTLEISTER
    .filter((d) => d.km <= MAX_UMKREIS_KM && d.km <= filter.umkreisKm)
    .filter((d) => art === 'Alle' || d.art === art)
    .sort((a, b) => a.km - b.km);

  return (
    <SafeAreaView style={styles.seite} edges={['top']}>
      <FlatList
        data={liste}
        keyExtractor={(d) => d.id}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: PLATZ_FUER_LEISTE, gap: 12 }}
        ListHeaderComponent={
          <View style={{ gap: 12, marginBottom: 4 }}>
            <View style={styles.zeile}>
              <Text style={styles.titel}>Tipps</Text>
              <UmkreisBubble />
            </View>
            <Text style={styles.untertitel}>Dienstleister für deinen großen Tag, in deiner Nähe.</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {(['Alle', ...DIENSTLEISTER_ARTEN] as const).map((a) => (
                <Chip key={a} text={a} aktiv={art === a} onPress={() => setArt(a)} />
              ))}
            </ScrollView>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.karte}>
            <View style={styles.kopf}>
              <View style={styles.kreis}>
                <Text style={styles.initial}>{item.name[0]}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.art}>{item.art} · Anzeige</Text>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.ort}>{item.ort} · {item.km} km</Text>
              </View>
            </View>
            <Text style={styles.text}>{item.text}</Text>
            <View style={styles.fuss}>
              <Text style={styles.preis}>{item.preisInfo ?? ''}</Text>
              <Pressable
                style={styles.knopf}
                onPress={() => Alert.alert('Kommt bald', 'Anfragen an Dienstleister kommen zusammen mit dem Chat.')}
              >
                <Text style={styles.knopfText}>Anfragen</Text>
              </Pressable>
            </View>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.untertitel}>Hier gibt es noch keine Tipps in deiner Nähe.</Text>}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  seite: { flex: 1, backgroundColor: farben.hintergrund },
  zeile: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  titel: { fontFamily: schrift.titel, fontSize: 32, color: farben.bordeaux },
  untertitel: { fontSize: 14, color: farben.grau, fontFamily: schrift.text },
  karte: { backgroundColor: farben.weiss, borderRadius: 18, padding: 16, gap: 10, borderWidth: 1, borderColor: farben.linie },
  kopf: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  kreis: { width: 48, height: 48, borderRadius: 24, backgroundColor: farben.goldHell, alignItems: 'center', justifyContent: 'center' },
  initial: { fontFamily: schrift.titel, fontSize: 22, color: farben.gold },
  art: { fontSize: 11, color: farben.gold, fontFamily: schrift.textMittel, textTransform: 'uppercase', letterSpacing: 0.5 },
  name: { fontFamily: schrift.titel, fontSize: 20, color: farben.text },
  ort: { fontSize: 12, color: farben.grau, fontFamily: schrift.text },
  text: { fontSize: 14, lineHeight: 20, color: farben.text, fontFamily: schrift.text },
  fuss: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  preis: { fontSize: 13, color: farben.bordeaux, fontFamily: schrift.textMittel },
  knopf: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 999, backgroundColor: farben.bordeaux },
  knopfText: { color: farben.weiss, fontFamily: schrift.textMittel, fontSize: 13 },
});
