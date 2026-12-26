// Startseite "Entdecken": Suche, Filter, Kategorien und Artikel in der Nähe.
// Ohne Filter: bunt gemischt aus allen Kategorien. Mit Filter: nach Entfernung sortiert. Booster immer oben.
import { Link } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { istGeboostet, STANDARD_FILTER, useAppZustand } from '../../appZustand';
import { ArtikelKarte } from '../../components/ArtikelKarte';
import { TraumfinderBanner } from '../../components/TraumfinderBanner';
import { UmkreisBubble } from '../../components/UmkreisBubble';
import { Chip } from '../../components/Chip';
import { Glas } from '../../components/Glas';
import { FilterIcon, SucheIcon } from '../../components/Icons';
import { KATEGORIEN } from '../../daten';
import { farben, PLATZ_FUER_LEISTE, schrift } from '../../theme';

export default function Entdecken() {
  const { filter, setFilter, gefilterteArtikel, anzeigenNeuLaden, laedtAnzeigen } = useAppZustand();
  const [runde, setRunde] = useState(0); // Herunterziehen mischt neu

  // Ist außer dem Umkreis noch kein Filter gesetzt? Dann bunt gemischt anzeigen.
  const ohneFilter = JSON.stringify({ ...filter, umkreisKm: 0 }) === JSON.stringify({ ...STANDARD_FILTER, umkreisKm: 0 });
  // Jeder Artikel bekommt eine zufällige Reihenfolge-Zahl, die bleibt, bis man herunterzieht.
  // So springt nichts herum, wenn man z. B. ein Herz setzt.
  const reihenfolge = useRef(new Map<string, number>());
  const letzteRunde = useRef(runde);
  if (letzteRunde.current !== runde) {
    reihenfolge.current = new Map();
    letzteRunde.current = runde;
  }
  const platz = (id: string) => {
    if (!reihenfolge.current.has(id)) reihenfolge.current.set(id, Math.random());
    return reihenfolge.current.get(id)!;
  };
  const liste = useMemo(
    () => {
      // Geboostete Artikel stehen immer oben. Untereinander wechseln sie sich fair ab: bei jedem Laden
      // (und jedem Herunterziehen) bekommen sie eine neue zufällige Reihenfolge, damit nicht immer dieselbe vorne steht.
      if (!ohneFilter) {
        // Mit Filter: Booster zuerst (abwechselnd), der Rest wie gehabt nach Entfernung
        const boost = gefilterteArtikel.filter(istGeboostet).sort((x, y) => platz(x.id) - platz(y.id));
        return [...boost, ...gefilterteArtikel.filter((x) => !istGeboostet(x))];
      }
      // Ohne Filter: bunter Mix, Booster trotzdem oben
      return [...gefilterteArtikel].sort((x, y) => Number(istGeboostet(y)) - Number(istGeboostet(x)) || platz(x.id) - platz(y.id));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [gefilterteArtikel, ohneFilter, runde],
  );

  const kopf = (
    <View style={styles.kopf}>
      <View style={{ alignItems: 'center' }}>
        <UmkreisBubble />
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
          <Pressable accessibilityLabel="Filter öffnen">
            <Glas style={styles.filterKnopf} farbe="rgba(42,35,38,0.82)" interaktiv>
              <FilterIcon farbe={farben.weiss} />
            </Glas>
          </Pressable>
        </Link>
      </View>

      <TraumfinderBanner />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {(['Alle', ...KATEGORIEN] as const).map((k) => (
          <Chip key={k} text={k} glas aktiv={filter.kategorie === k} onPress={() => setFilter({ kategorie: k })} />
        ))}
      </ScrollView>


      <View style={[styles.zeile, { alignItems: 'baseline' }]}>
        <Text style={styles.titel}>{ohneFilter ? 'Von allem ein bisschen' : 'In deiner Nähe'}</Text>
        <Text style={styles.anzahl}>{gefilterteArtikel.length} Artikel</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.seite} edges={['top']}>
      <FlatList
        // Bei ungerader Anzahl ein leerer Platzhalter, damit alle Kacheln gleich groß sind
        data={liste.length % 2 ? [...liste, null] : liste}
        keyExtractor={(a) => a?.id ?? 'platzhalter'}
        // Herunterziehen: neue Anzeigen laden und neu mischen
        refreshing={laedtAnzeigen}
        onRefresh={() => {
          setRunde((r) => r + 1);
          anzeigenNeuLaden();
        }}
        numColumns={2}
        ListHeaderComponent={kopf}
        columnWrapperStyle={{ gap: 12 }}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: PLATZ_FUER_LEISTE, gap: 18 }}
        renderItem={({ item }) => (item ? <ArtikelKarte artikel={item} /> : <View style={{ flex: 1 }} />)}
        ListEmptyComponent={<Text style={styles.leer}>Keine Artikel gefunden. Probier einen größeren Umkreis oder weniger Filter.</Text>}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  seite: { flex: 1, backgroundColor: farben.hintergrund },
  kopf: { gap: 14, paddingTop: 12 },
  zeile: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  suche: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, height: 48, paddingHorizontal: 14,
    borderRadius: 14, borderWidth: 1, borderColor: farben.linie, backgroundColor: farben.weiss,
  },
  sucheText: { flex: 1, fontSize: 15, color: farben.text },
  filterKnopf: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  chips: { gap: 8 },
  titel: { fontSize: 22, fontWeight: '600', color: farben.text, fontFamily: schrift.titel },
  anzahl: { fontSize: 13, color: farben.grau },
  leer: { color: farben.grau, fontSize: 14, textAlign: 'center', marginTop: 32 },
});
