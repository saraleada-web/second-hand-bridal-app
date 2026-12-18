// Entdecken: nach Kategorien stöbern. Ein Tipp filtert die Startseite.
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { passtZumFilter, useAppZustand } from '../../appZustand';
import { ArtikelZeichnung } from '../../components/Icons';
import { Kategorie, KATEGORIEN } from '../../daten';
import { farben, PLATZ_FUER_LEISTE, schrift } from '../../theme';

const BESCHREIBUNG: Record<Kategorie, string> = {
  Brautkleider: 'Alle Schnitte und Stile',
  Brautschuhe: 'Pumps, Sandaletten, Ballerinas',
  Schleier: 'Kurz, lang, Kathedrale',
  Schmuck: 'Haarschmuck, Ohrringe, Ketten',
  Accessoires: 'Haarschmuck, Jacken, Taschen, Lingerie',
};
const HINTERGRUND = ['#F4E9EC', '#F5EFE6', '#F1ECE4', '#F3EDEE', '#F7F3EC'];

export default function Entdecken() {
  const { filter, setFilter, alleArtikel } = useAppZustand();

  return (
    <SafeAreaView style={styles.seite} edges={['top']}>
      <ScrollView contentContainerStyle={styles.inhalt}>
        <Text style={styles.titel}>Entdecken</Text>
        <Text style={styles.untertitel}>Stöbere nach Kategorien, alles in {filter.umkreisKm} km Umkreis.</Text>

        <View style={styles.raster}>
          {KATEGORIEN.map((k, i) => {
            const anzahl = alleArtikel.filter((a) => passtZumFilter(a, { ...filter, kategorie: k })).length;
            return (
              <Pressable
                key={k}
                onPress={() => {
                  setFilter({ kategorie: k });
                  router.navigate('/');
                }}
                style={[styles.kachel, i === 0 && styles.kachelGross, { backgroundColor: HINTERGRUND[i % HINTERGRUND.length] }]}
              >
                <ArtikelZeichnung kategorie={k} farbe={farben.gold} groesse={i === 0 ? 110 : 70} />
                <View style={{ alignSelf: 'stretch' }}>
                  <Text style={styles.kachelTitel}>{k}</Text>
                  <Text style={styles.kachelText}>{BESCHREIBUNG[k]}</Text>
                  <Text style={styles.anzahl}>{anzahl} in deiner Nähe</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  seite: { flex: 1, backgroundColor: farben.hintergrund },
  inhalt: { padding: 20, gap: 8, paddingBottom: PLATZ_FUER_LEISTE },
  titel: { fontFamily: schrift.titel, fontSize: 32, color: farben.bordeaux },
  untertitel: { fontSize: 14, color: farben.grau, marginBottom: 12 },
  raster: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  kachel: { width: '47%', flexGrow: 1, borderRadius: 18, padding: 16, gap: 12, alignItems: 'center', minHeight: 190 },
  kachelGross: { width: '100%', minHeight: 230 },
  kachelTitel: { fontFamily: schrift.titel, fontSize: 22, color: farben.text },
  kachelText: { fontSize: 12, color: farben.grau, marginTop: 2 },
  anzahl: { fontSize: 12, fontWeight: '600', color: farben.bordeaux, marginTop: 6 },
});
