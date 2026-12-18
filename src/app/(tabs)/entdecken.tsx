// Entdecken: bunt gemischte Artikel aus allen Kategorien, wie ein Schaufenster.
// Nur der Umkreis zählt (nie mehr als 150 km), die übrigen Filter der Startseite nicht.
import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { passtZumFilter, STANDARD_FILTER, useAppZustand } from '../../appZustand';
import { ArtikelKarte } from '../../components/ArtikelKarte';
import { UmkreisBubble } from '../../components/UmkreisBubble';
import { Artikel } from '../../daten';
import { farben, PLATZ_FUER_LEISTE, schrift } from '../../theme';

// Liste zufällig mischen (jede Reihenfolge gleich wahrscheinlich)
function mischen(liste: Artikel[]): Artikel[] {
  const kopie = [...liste];
  for (let i = kopie.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [kopie[i], kopie[j]] = [kopie[j], kopie[i]];
  }
  return kopie;
}

export default function Entdecken() {
  const { filter, alleArtikel } = useAppZustand();
  const [runde, setRunde] = useState(0); // zum neu Mischen beim Herunterziehen

  const gemischt = useMemo(
    () => mischen(alleArtikel.filter((a) => passtZumFilter(a, { ...STANDARD_FILTER, umkreisKm: filter.umkreisKm }))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [alleArtikel, filter.umkreisKm, runde],
  );

  return (
    <SafeAreaView style={styles.seite} edges={['top']}>
      <FlatList
        data={gemischt}
        keyExtractor={(a) => a.id}
        numColumns={2}
        refreshing={false}
        onRefresh={() => setRunde((r) => r + 1)}
        ListHeaderComponent={
          <>
            <View style={styles.zeile}>
              <Text style={styles.titel}>Entdecken</Text>
              <UmkreisBubble />
            </View>
            <Text style={styles.untertitel}>Von allem ein bisschen, alles in {filter.umkreisKm} km Umkreis.</Text>
          </>
        }
        columnWrapperStyle={{ gap: 12 }}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: PLATZ_FUER_LEISTE, gap: 18 }}
        renderItem={({ item }) => <ArtikelKarte artikel={item} />}
        ListEmptyComponent={<Text style={styles.untertitel}>Gerade gibt es hier nichts in deiner Nähe.</Text>}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  seite: { flex: 1, backgroundColor: farben.hintergrund },
  zeile: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  titel: { fontFamily: schrift.titel, fontSize: 32, color: farben.bordeaux },
  untertitel: { fontSize: 14, color: farben.grau, marginTop: 4, marginBottom: 4 },
});
