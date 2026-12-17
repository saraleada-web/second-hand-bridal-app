// Karte mit Umkreis. Vorerst eine gezeichnete Karte; die echte Karte mit GPS kommt in Schritt 5.
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Ellipse, Path } from 'react-native-svg';
import { useAppZustand } from '../../appZustand';
import { Chip } from '../../components/Chip';
import { preisText } from '../../daten';
import { farben, MAX_UMKREIS_KM, schrift } from '../../theme';

const UMKREISE = [10, 25, 50, 100, 150];
const KARTEN_HOEHE = 420;

export default function Karte() {
  const { filter, setFilter, gefilterteArtikel } = useAppZustand();
  const { width } = useWindowDimensions();
  const mitteX = width / 2;
  const mitteY = KARTEN_HOEHE / 2;
  // Wurzel-Maßstab: nahe Artikel liegen nicht alle übereinander.
  const maxPixel = Math.min(width, KARTEN_HOEHE) / 2 - 16;
  const pixel = (km: number) => Math.sqrt(km / MAX_UMKREIS_KM) * maxPixel;
  const kreis = pixel(filter.umkreisKm) * 2;

  return (
    <SafeAreaView style={styles.seite} edges={['top']}>
      <View style={{ height: KARTEN_HOEHE, backgroundColor: '#EEF0EA', overflow: 'hidden' }}>
        <Svg width={width} height={KARTEN_HOEHE} style={StyleSheet.absoluteFill}>
          <Path d={`M-10 90 C${width * 0.2} 110 ${width * 0.35} 170 ${mitteX} ${mitteY} S${width * 0.8} 300 ${width + 10} 320`} stroke="#fff" strokeWidth={6} fill="none" />
          <Path d={`M${width * 0.1} -10 C${width * 0.25} 100 ${width * 0.4} 160 ${mitteX} ${mitteY} S${width * 0.6} 360 ${width * 0.55} ${KARTEN_HOEHE + 10}`} stroke="#fff" strokeWidth={5} fill="none" />
          <Path d={`M${width * 0.65} -10 C${width * 0.6} 80 ${width * 0.58} 160 ${width * 0.64} 240 S${width * 0.85} 380 ${width * 0.87} ${KARTEN_HOEHE + 10}`} stroke="#C9DCE6" strokeWidth={5} fill="none" />
          <Ellipse cx={width * 0.3} cy={KARTEN_HOEHE * 0.8} rx={30} ry={18} fill="#C9DCE6" />
        </Svg>
        <View
          style={[styles.kreis, { width: kreis, height: kreis, borderRadius: kreis / 2, left: mitteX - kreis / 2, top: mitteY - kreis / 2 }]}
        />
        <View style={[styles.ich, { left: mitteX - 10, top: mitteY - 10 }]} />
        {gefilterteArtikel.map((a) => {
          // Richtung aus der Artikel-Nummer ableiten, damit jeder Pin einen festen Platz hat.
          const winkel = ((Number(a.id) * 137) % 360) * (Math.PI / 180);
          const x = Math.min(width - 70, Math.max(6, mitteX + Math.cos(winkel) * pixel(a.km) - 32));
          const y = Math.min(KARTEN_HOEHE - 36, Math.max(6, mitteY + Math.sin(winkel) * pixel(a.km) - 15));
          return (
            <Pressable key={a.id} onPress={() => router.push(`/artikel/${a.id}`)} style={[styles.pin, { left: x, top: y }]}>
              <Text style={styles.pinText}>{preisText(a.preis)}</Text>
            </Pressable>
          );
        })}
      </View>

      <ScrollView contentContainerStyle={styles.blatt}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <Text style={styles.titel}>Umkreis</Text>
          <Text style={[styles.titel, { color: farben.bordeaux, fontSize: 18 }]}>{filter.umkreisKm} km</Text>
        </View>
        <View style={styles.chips}>
          {UMKREISE.map((km) => (
            <Chip key={km} text={`${km} km`} aktiv={filter.umkreisKm === km} onPress={() => setFilter({ umkreisKm: km })} />
          ))}
        </View>
        <Text style={styles.text}>
          <Text style={{ fontWeight: '600' }}>{gefilterteArtikel.length} Artikel</Text> im Umkreis um München. Weiter als{' '}
          {MAX_UMKREIS_KM} km wird bewusst nichts angezeigt, damit Anprobe und Abholung möglich sind.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  seite: { flex: 1, backgroundColor: farben.weiss },
  kreis: { position: 'absolute', backgroundColor: 'rgba(92,31,51,0.08)', borderWidth: 2, borderColor: farben.bordeaux },
  ich: { position: 'absolute', width: 20, height: 20, borderRadius: 10, backgroundColor: farben.text, borderWidth: 3, borderColor: farben.weiss },
  pin: {
    position: 'absolute', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, backgroundColor: farben.weiss,
    shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 4, shadowOffset: { width: 0, height: 2 }, elevation: 3,
  },
  pinText: { fontSize: 12, fontWeight: '600', color: farben.text },
  blatt: { padding: 20, gap: 14 },
  titel: { fontSize: 24, fontWeight: '600', color: farben.text, fontFamily: schrift.titel },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  text: { fontSize: 14, lineHeight: 20, color: farben.text },
});
