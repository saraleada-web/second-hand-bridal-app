// Tipps: Anzeigen von Fotografen, Juwelieren, Planern, Floristen usw. in der Nähe.
import { useMemo, useState } from 'react';
import { Alert, FlatList, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Chip } from '../../components/Chip';
import { useAppZustand } from '../../appZustand';
import { DienstleisterBild } from '../../components/DienstleisterBild';
import { HerzPille } from '../../components/LikePille';
import { KarteUmkreis } from '../../components/KarteUmkreis';
import { MappenAuswahl } from '../../components/MappenAuswahl';
import { KmRegler } from '../../components/KmRegler';
import { OrtAuswahl } from '../../components/OrtAuswahl';
import { entfernungKm, LAENDER, Land, Ort, ORTE } from '../../orte';
import { DIENSTLEISTER_ARTEN, DienstleisterArt, DIVERSES_UNTERARTEN, DiversesUnterart } from '../../dienstleister';
import { useDienstleister } from '../../dienstleisterDienst';
import { farben, PLATZ_FUER_LEISTE, schrift } from '../../theme';

const MAX_KM_TIPPS = 300; // Annahme: weiter fährt für Dienstleister kaum jemand

// Beispiel im Suchfeld je Land
const BEISPIELSTADT: Record<Land, string> = { Österreich: 'Linz', Deutschland: 'München', Schweiz: 'Zürich' };

export default function Tipps() {
  const { favoritenDienstleister, dienstleisterFavoritUmschalten } = useAppZustand();
  const alleDienstleister = useDienstleister();
  // Nur Kategorien zeigen, in denen es auch Einträge gibt
  const artenMitEintrag = useMemo(() => DIENSTLEISTER_ARTEN.filter((a) => alleDienstleister.some((d) => d.art === a)), [alleDienstleister]);
  const [art, setArt] = useState<DienstleisterArt | 'Alle'>('Alle');
  const [unterart, setUnterart] = useState<DiversesUnterart | 'Alle'>('Alle');
  const [land, setLand] = useState<Land>('Österreich');
  const [hochzeitsort, setHochzeitsort] = useState<Ort | null>(null);
  const [km, setKm] = useState(50);
  // Dienstleister, der gerade in eine Mappe gelegt wird (über ••• oder langes Drücken)
  const [ablegen, setAblegen] = useState<{ id: string; name: string } | null>(null);

  // Entfernung jedes Dienstleisters zum Hochzeitsort. Ohne Ort: alle aus dem gewählten Land.
  // Mit Ort zählt nur die Entfernung, also auch Betriebe von jenseits der Grenze.
  const liste = alleDienstleister
    .map((d) => ({ ...d, km: hochzeitsort ? entfernungKm(hochzeitsort, d) : null }))
    .filter((d) => (d.km === null ? (d.land ?? 'Österreich') === land : d.km <= km))
    .filter((d) => art === 'Alle' || d.art === art)
    .filter((d) => art !== 'Diverses' || unterart === 'Alle' || d.unterart === unterart)
    .sort((a, b) => (a.km ?? 0) - (b.km ?? 0));

  return (
    <SafeAreaView style={styles.seite} edges={['top']}>
      <FlatList
        data={liste}
        keyExtractor={(d) => d.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: PLATZ_FUER_LEISTE, gap: 12 }}
        ListHeaderComponent={
          <View style={{ gap: 12, marginBottom: 4 }}>
            <View style={styles.box}>
              <View style={{ gap: 4 }}>
                <Text style={styles.oberzeile}>Dienstleister für deinen großen Tag</Text>
                <Text style={styles.frage}>Wo möchtest du heiraten?</Text>
                <Text style={styles.untertitel}>Wähle deinen Hochzeitsort und finde Locations, Fotografen, Floristik und mehr in der Nähe.</Text>
              </View>
              <View style={styles.chips}>
                {LAENDER.map((l) => (
                  <Chip key={l} text={l} aktiv={land === l} onPress={() => { setLand(l); setHochzeitsort(null); }} />
                ))}
              </View>
              {land !== 'Österreich' && (
                <Text style={styles.untertitel}>Die Dienstleister in {land === 'Schweiz' ? 'der Schweiz' : land} werden nach und nach ergänzt. Wähle deinen Hochzeitsort, dann siehst du alle Tipps in der Nähe.</Text>
              )}
              <OrtAuswahl orte={ORTE[land]} wert={hochzeitsort} aendern={setHochzeitsort} beispiel={BEISPIELSTADT[land]} />
              {hochzeitsort && (
                <>
                  <Text style={styles.frageKlein}>
                    Dienstleister bis <Text style={{ color: farben.bordeaux }}>{km} km</Text> von {hochzeitsort.name}
                  </Text>
                  <KmRegler min={1} max={MAX_KM_TIPPS} wert={km} aendern={setKm} />
                  <KarteUmkreis
                    mitte={hochzeitsort}
                    km={km}
                    punkte={liste.slice(0, 200).map((d) => ({ id: d.id, titel: d.name, breite: d.breite, laenge: d.laenge }))} // höchstens 200 nächste, damit die Karte flüssig bleibt
                  />
                </>
              )}
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {(['Alle', ...artenMitEintrag] as const).map((a) => (
                <Chip key={a} text={a} aktiv={art === a} onPress={() => { setArt(a); setUnterart('Alle'); }} />
              ))}
            </ScrollView>
            {art === 'Diverses' && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                {(['Alle', ...DIVERSES_UNTERARTEN] as const).map((u) => (
                  <Chip key={u} text={u} aktiv={unterart === u} onPress={() => setUnterart(u)} />
                ))}
              </ScrollView>
            )}
          </View>
        }
        renderItem={({ item }) => (
          <Pressable style={styles.karte} onLongPress={() => setAblegen({ id: item.id, name: item.name })} delayLongPress={350}>
            <View>
              <DienstleisterBild art={item.art} uri={item.titelbild} weitere={item.bilder} />
              <HerzPille
                anzahl={(item.likes ?? 0) + (favoritenDienstleister.includes(item.id) ? 1 : 0)}
                gemerkt={favoritenDienstleister.includes(item.id)}
                umschalten={() => dienstleisterFavoritUmschalten(item.id)}
                gross
              />
            </View>
            <View style={styles.inhalt}>
            <View style={{ gap: 2 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={[styles.art, { flex: 1 }]}>{item.unterart ?? item.art}</Text>
                <Pressable onPress={() => setAblegen({ id: item.id, name: item.name })} hitSlop={12} accessibilityLabel="Zu Mappe hinzufügen">
                  <Text style={styles.punkte}>•••</Text>
                </Pressable>
              </View>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.ort}>{item.ort}{item.km !== null ? ` · ${item.km} km` : ''}</Text>
              {(item.likes ?? 0) + (favoritenDienstleister.includes(item.id) ? 1 : 0) > 0 && (
                <Text style={styles.ort}>
                  ♡ {(item.likes ?? 0) + (favoritenDienstleister.includes(item.id) ? 1 : 0)}-mal favorisiert
                </Text>
              )}
            </View>
            <Text style={styles.text}>{item.text}</Text>
            {item.oeffentlich && <Text style={styles.quelle}>ⓘ Eintrag aus öffentlichen Quellen, ohne Gewähr</Text>}
            {item.website && item.preisInfo && <Text style={styles.preis}>{item.preisInfo}</Text>}
            <View style={styles.fuss}>
              {item.website ? (
                <Pressable onPress={() => Linking.openURL(`https://${item.website}`)} hitSlop={8}>
                  <Text style={styles.link}>Website ›</Text>
                </Pressable>
              ) : (
                <Text style={styles.preis}>{item.preisInfo ?? ''}</Text>
              )}
              <Pressable
                style={styles.knopf}
                onPress={() => Alert.alert('Kommt bald', 'Anfragen an Dienstleister kommen zusammen mit dem Chat.')}
              >
                <Text style={styles.knopfText}>Anfragen</Text>
              </Pressable>
            </View>
            <Pressable
              style={styles.partner}
              onPress={() => router.push({ pathname: '/partner', params: { id: item.id } })}
            >
              <Text style={styles.partnerText}>
                Du bietest diese Dienstleistung an? <Text style={styles.link}>Registriere dich im Partnerbereich</Text> und pflege deinen Eintrag.
              </Text>
            </Pressable>
            </View>
          </Pressable>
        )}
        ListEmptyComponent={
          <Text style={styles.untertitel}>
            {hochzeitsort
              ? 'Hier gibt es noch keine Tipps in dieser Entfernung. Probier einen größeren Umkreis. Dieser Bereich wird nach und nach ergänzt.'
              : `Für ${land === 'Schweiz' ? 'die Schweiz' : land} gibt es noch keine Tipps. Wähle deinen Hochzeitsort, dann siehst du Betriebe in der Nähe, auch über die Grenze hinweg. Dieser Bereich wird nach und nach ergänzt.`}
          </Text>
        }
      />
      <MappenAuswahl
        artikelId={ablegen?.id ?? ''}
        titel={ablegen?.name}
        inhalt="dienstleister"
        sichtbar={ablegen !== null}
        schliessen={() => setAblegen(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  seite: { flex: 1, backgroundColor: farben.hintergrund },
  box: { backgroundColor: farben.weiss, borderRadius: 18, padding: 16, gap: 12, borderWidth: 1, borderColor: farben.linie },
  oberzeile: { fontSize: 11, color: farben.gold, fontFamily: schrift.textMittel, textTransform: 'uppercase', letterSpacing: 0.8 },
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
  punkte: { fontSize: 14, color: farben.grau, letterSpacing: 1, paddingHorizontal: 4 },
  quelle: { fontSize: 11, color: farben.grau, fontFamily: schrift.text },
  link: { fontSize: 13, color: farben.bordeaux, fontFamily: schrift.textMittel },
  partner: { borderTopWidth: 1, borderTopColor: farben.linie, paddingTop: 10 },
  partnerText: { fontSize: 12, lineHeight: 17, color: farben.grau, fontFamily: schrift.text },
  knopfText: { color: farben.weiss, fontFamily: schrift.textMittel, fontSize: 13 },
});
