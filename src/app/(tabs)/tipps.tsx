// Tipps: Anzeigen von Fotografen, Juwelieren, Planern, Floristen usw. in der Nähe.
import { useState } from 'react';
import { Alert, FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Chip } from '../../components/Chip';
import { useAppZustand } from '../../appZustand';
import { DienstleisterBild } from '../../components/DienstleisterBild';
import { HerzPille } from '../../components/LikePille';
import { KmRegler } from '../../components/KmRegler';
import { OrtAuswahl } from '../../components/OrtAuswahl';
import { entfernungKm, LAENDER, Land, Ort, ORTE } from '../../orte';
import { BEISPIEL_DIENSTLEISTER, DIENSTLEISTER_ARTEN, DienstleisterArt } from '../../dienstleister';
import { farben, PLATZ_FUER_LEISTE, schrift } from '../../theme';

const MAX_KM_TIPPS = 300; // Annahme: weiter fährt für Dienstleister kaum jemand

const geboostet = (d: { boostBis?: number }) => (d.boostBis ?? 0) > Date.now();

export default function Tipps() {
  const { favoritenDienstleister, dienstleisterFavoritUmschalten } = useAppZustand();
  const [art, setArt] = useState<DienstleisterArt | 'Alle'>('Alle');
  const [land, setLand] = useState<Land>('Österreich');
  const [hochzeitsort, setHochzeitsort] = useState<Ort | null>(null);
  const [km, setKm] = useState(50);

  // Entfernung jedes Dienstleisters zum Hochzeitsort; ohne Ort werden alle gezeigt
  const liste = BEISPIEL_DIENSTLEISTER
    .map((d) => ({ ...d, km: hochzeitsort ? entfernungKm(hochzeitsort, d) : null }))
    .filter((d) => d.km === null || d.km <= km)
    .filter((d) => art === 'Alle' || d.art === art)
    // Geboostete Anzeigen zuerst, danach nach Entfernung
    .sort((a, b) => Number(geboostet(b)) - Number(geboostet(a)) || (a.km ?? 0) - (b.km ?? 0));

  return (
    <SafeAreaView style={styles.seite} edges={['top']}>
      <FlatList
        data={liste}
        keyExtractor={(d) => d.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: PLATZ_FUER_LEISTE, gap: 12 }}
        ListHeaderComponent={
          <View style={{ gap: 12, marginBottom: 4 }}>
            <Text style={styles.untertitel}>Dienstleister für deinen großen Tag.</Text>

            <View style={styles.box}>
              <Text style={styles.frage}>Wo möchtest du heiraten?</Text>
              <View style={styles.chips}>
                {LAENDER.map((l) => (
                  <Chip key={l} text={l} aktiv={land === l} onPress={() => { setLand(l); setHochzeitsort(null); }} />
                ))}
              </View>
              <OrtAuswahl orte={ORTE[land]} wert={hochzeitsort} aendern={setHochzeitsort} />
              {hochzeitsort && (
                <>
                  <Text style={styles.frageKlein}>
                    Dienstleister bis <Text style={{ color: farben.bordeaux }}>{km} km</Text> von {hochzeitsort.name}
                  </Text>
                  <KmRegler min={1} max={MAX_KM_TIPPS} wert={km} aendern={setKm} />
                </>
              )}
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {(['Alle', ...DIENSTLEISTER_ARTEN] as const).map((a) => (
                <Chip key={a} text={a} aktiv={art === a} onPress={() => setArt(a)} />
              ))}
            </ScrollView>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.karte}>
            <View>
              <DienstleisterBild art={item.art} uri={item.titelbild} />
              <HerzPille
                anzahl={(item.likes ?? 0) + (favoritenDienstleister.includes(item.id) ? 1 : 0)}
                gemerkt={favoritenDienstleister.includes(item.id)}
                umschalten={() => dienstleisterFavoritUmschalten(item.id)}
                gross
              />
              {geboostet(item) && <Text style={styles.boost}>🚀 Boost</Text>}
            </View>
            <View style={styles.inhalt}>
            <View style={{ gap: 2 }}>
              <Text style={styles.art}>{item.art} · Anzeige</Text>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.ort}>{item.ort}{item.km !== null ? ` · ${item.km} km` : ''}</Text>
              <Text style={styles.ort}>
                ♡ {(item.likes ?? 0) + (favoritenDienstleister.includes(item.id) ? 1 : 0)}-mal favorisiert
              </Text>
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
          </View>
        )}
        ListEmptyComponent={<Text style={styles.untertitel}>Hier gibt es noch keine Tipps in dieser Entfernung. Probier einen größeren Umkreis.</Text>}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  boost: {
    position: 'absolute', right: 16, top: 16, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999,
    overflow: 'hidden', backgroundColor: farben.gold, fontSize: 12, fontWeight: '600', color: farben.weiss,
  },
  seite: { flex: 1, backgroundColor: farben.hintergrund },
  box: { backgroundColor: farben.weiss, borderRadius: 18, padding: 16, gap: 12, borderWidth: 1, borderColor: farben.linie },
  frage: { fontFamily: schrift.titel, fontSize: 22, color: farben.text },
  frageKlein: { fontSize: 14, color: farben.text, fontFamily: schrift.textMittel },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  titel: { fontFamily: schrift.titel, fontSize: 32, color: farben.bordeaux },
  untertitel: { fontSize: 14, color: farben.grau, fontFamily: schrift.text },
  karte: { backgroundColor: farben.weiss, borderRadius: 18, overflow: 'hidden', borderWidth: 1, borderColor: farben.linie },
  inhalt: { padding: 16, gap: 10 },
  art: { fontSize: 11, color: farben.gold, fontFamily: schrift.textMittel, textTransform: 'uppercase', letterSpacing: 0.5 },
  name: { fontFamily: schrift.titel, fontSize: 20, color: farben.text },
  ort: { fontSize: 12, color: farben.grau, fontFamily: schrift.text },
  text: { fontSize: 14, lineHeight: 20, color: farben.text, fontFamily: schrift.text },
  fuss: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  preis: { fontSize: 13, color: farben.bordeaux, fontFamily: schrift.textMittel },
  knopf: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 999, backgroundColor: farben.bordeaux },
  knopfText: { color: farben.weiss, fontFamily: schrift.textMittel, fontSize: 13 },
});
