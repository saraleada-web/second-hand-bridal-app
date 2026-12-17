// Startseite "Entdecken": Suche, Kategorien und alle Artikel in der Nähe.
import { Link } from 'expo-router';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppZustand } from '../../appZustand';
import { ArtikelKarte } from '../../components/ArtikelKarte';
import { Chip } from '../../components/Chip';
import { FilterIcon, PinIcon, SucheIcon } from '../../components/Icons';
import { KATEGORIEN } from '../../daten';
import { APP_NAME, farben, MAX_UMKREIS_KM } from '../../theme';

export default function Entdecken() {
  const { filter, setFilter, gefilterteArtikel } = useAppZustand();

  const kopf = (
    <View style={styles.kopf}>
      <View style={styles.zeile}>
        <Text style={styles.logo}>{APP_NAME}</Text>
        <Link href="/karte" asChild>
          <Pressable style={styles.ort}>
            <PinIcon farbe={farben.beere} groesse={16} />
            <Text style={styles.ortText}>München · {filter.umkreisKm} km</Text>
          </Pressable>
        </Link>
      </View>

      <View style={styles.zeile}>
        <View style={styles.suche}>
          <SucheIcon farbe={farben.grau} groesse={18} />
          <TextInput
            value={filter.suche}
            onChangeText={(t) => setFilter({ suche: t })}
            placeholder="Marke, Stil, Material …"
            placeholderTextColor={farben.grau}
            style={styles.sucheText}
          />
        </View>
        <Link href="/filter" asChild>
          <Pressable style={styles.filterKnopf} accessibilityLabel="Filter öffnen">
            <FilterIcon farbe={farben.weiss} />
          </Pressable>
        </Link>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {(['Alle', ...KATEGORIEN] as const).map((k) => (
          <Chip key={k} text={k} aktiv={filter.kategorie === k} onPress={() => setFilter({ kategorie: k })} />
        ))}
      </ScrollView>

      <View style={styles.hinweis}>
        <Text style={styles.hinweisText}>
          Nur Second-Hand. Du siehst nur Artikel bis max. {MAX_UMKREIS_KM} km entfernt.
        </Text>
      </View>

      <View style={[styles.zeile, { alignItems: 'baseline' }]}>
        <Text style={styles.titel}>In deiner Nähe</Text>
        <Text style={styles.anzahl}>{gefilterteArtikel.length} Artikel</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.seite} edges={['top']}>
      <FlatList
        data={gefilterteArtikel}
        keyExtractor={(a) => a.id}
        numColumns={2}
        ListHeaderComponent={kopf}
        columnWrapperStyle={{ gap: 12 }}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24, gap: 18 }}
        renderItem={({ item }) => <ArtikelKarte artikel={item} />}
        ListEmptyComponent={<Text style={styles.leer}>Keine Artikel gefunden. Probier einen größeren Umkreis oder weniger Filter.</Text>}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  seite: { flex: 1, backgroundColor: farben.hintergrund },
  kopf: { gap: 14, paddingTop: 12 },
  zeile: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  logo: { fontSize: 30, fontWeight: '600', color: farben.beere, fontFamily: 'Georgia' },
  ort: {
    flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 12,
    borderRadius: 999, backgroundColor: farben.beereHell,
  },
  ortText: { color: farben.beere, fontSize: 13, fontWeight: '500' },
  suche: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, height: 48, paddingHorizontal: 14,
    borderRadius: 14, borderWidth: 1, borderColor: farben.linie, backgroundColor: farben.weiss,
  },
  sucheText: { flex: 1, fontSize: 15, color: farben.text },
  filterKnopf: { width: 48, height: 48, borderRadius: 14, backgroundColor: farben.text, alignItems: 'center', justifyContent: 'center' },
  chips: { gap: 8 },
  hinweis: { backgroundColor: farben.salbeiHell, borderRadius: 12, padding: 12 },
  hinweisText: { color: farben.salbeiText, fontSize: 13, lineHeight: 18 },
  titel: { fontSize: 22, fontWeight: '600', color: farben.text, fontFamily: 'Georgia' },
  anzahl: { fontSize: 13, color: farben.grau },
  leer: { color: farben.grau, fontSize: 14, textAlign: 'center', marginTop: 32 },
});
