// Umkreis wählen: öffnet sich über die Kilometer-Bubble auf der Startseite.
// Mit einer kleinen gezeichneten Karte; die echte Karte mit GPS kommt in Schritt 5.
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Ellipse, Path } from 'react-native-svg';
import { passtZumFilter, useAppZustand } from '../appZustand';
import { preisText } from '../daten';
import { farben, MAX_UMKREIS_KM, schrift } from '../theme';

const OPTIONEN = [
  { km: 10, text: 'Nur hier in meiner Stadt' },
  { km: 25, text: 'Eine kleine Fahrt ist drin' },
  { km: 50, text: 'Für das richtige Kleid gern auch weiter' },
  { km: 100, text: 'Ein Tagesausflug zur Anprobe' },
  { km: MAX_UMKREIS_KM, text: 'Für mein Traumkleid fahre ich weit' },
];
const KARTEN_HOEHE = 240;

export default function Umkreis() {
  const { filter, setFilter, alleArtikel } = useAppZustand();
  const [km, setKm] = useState(filter.umkreisKm);
  const { width } = useWindowDimensions();

  // So viele Artikel würde sie mit dieser Auswahl sehen
  const treffer = alleArtikel.filter((a) => passtZumFilter(a, { ...filter, umkreisKm: km }));

  const mitteX = width / 2;
  const mitteY = KARTEN_HOEHE / 2;
  const maxPixel = KARTEN_HOEHE / 2 - 12;
  const pixel = (k: number) => Math.sqrt(k / MAX_UMKREIS_KM) * maxPixel;
  const kreis = pixel(km) * 2;

  return (
    <View style={styles.seite}>
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <View style={styles.frage}>
          <Text style={styles.titel}>Wie weit würdest du für dein Traumkleid fahren?</Text>
          <Text style={styles.untertitel}>
            Zur Anprobe und zum Abholen. Du siehst nur Artikel in diesem Umkreis, höchstens {MAX_UMKREIS_KM} km.
          </Text>
        </View>

        <View style={{ height: KARTEN_HOEHE, backgroundColor: '#EEF0EA', overflow: 'hidden' }}>
          <Svg width={width} height={KARTEN_HOEHE} style={StyleSheet.absoluteFill}>
            <Path d={`M-10 50 C${width * 0.25} 70 ${width * 0.35} 100 ${mitteX} ${mitteY} S${width * 0.8} 190 ${width + 10} 200`} stroke="#fff" strokeWidth={6} fill="none" />
            <Path d={`M${width * 0.15} -10 C${width * 0.3} 60 ${width * 0.4} 90 ${mitteX} ${mitteY} S${width * 0.6} 220 ${width * 0.55} ${KARTEN_HOEHE + 10}`} stroke="#fff" strokeWidth={5} fill="none" />
            <Path d={`M${width * 0.7} -10 C${width * 0.64} 60 ${width * 0.62} 120 ${width * 0.68} 160 S${width * 0.85} 220 ${width * 0.88} ${KARTEN_HOEHE + 10}`} stroke="#C9DCE6" strokeWidth={5} fill="none" />
            <Ellipse cx={width * 0.25} cy={KARTEN_HOEHE * 0.8} rx={26} ry={14} fill="#C9DCE6" />
          </Svg>
          <View style={[styles.kreis, { width: kreis, height: kreis, borderRadius: kreis / 2, left: mitteX - kreis / 2, top: mitteY - kreis / 2 }]} />
          <View style={[styles.ich, { left: mitteX - 9, top: mitteY - 9 }]} />
          {treffer.map((a) => {
            const winkel = ((Number(a.id) * 137) % 360) * (Math.PI / 180);
            const x = Math.min(width - 64, Math.max(4, mitteX + Math.cos(winkel) * pixel(a.km) - 30));
            const y = Math.min(KARTEN_HOEHE - 30, Math.max(4, mitteY + Math.sin(winkel) * pixel(a.km) - 12));
            return (
              <View key={a.id} style={[styles.pin, { left: x, top: y }]}>
                <Text style={styles.pinText}>{preisText(a.preis)}</Text>
              </View>
            );
          })}
        </View>

        <View style={styles.optionen}>
          {OPTIONEN.map((o) => {
            const aktiv = o.km === km;
            return (
              <Pressable
                key={o.km}
                onPress={() => setKm(o.km)}
                accessibilityRole="radio"
                accessibilityState={{ selected: aktiv }}
                style={[styles.option, aktiv && styles.optionAktiv]}
              >
                <View style={[styles.punkt, aktiv && styles.punktAktiv]} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.km, aktiv && { color: farben.bordeaux }]}>bis {o.km} km</Text>
                  <Text style={styles.optionText}>{o.text}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <View style={styles.fuss}>
        <Pressable
          style={styles.knopf}
          onPress={() => {
            setFilter({ umkreisKm: km });
            router.back();
          }}
        >
          <Text style={styles.knopfText}>{treffer.length} Artikel in {km} km anzeigen</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  seite: { flex: 1, backgroundColor: farben.hintergrund },
  frage: { padding: 20, gap: 8 },
  titel: { fontFamily: schrift.titel, fontSize: 28, lineHeight: 32, color: farben.bordeaux },
  untertitel: { fontSize: 14, lineHeight: 20, color: farben.grau },
  kreis: { position: 'absolute', backgroundColor: 'rgba(92,31,51,0.08)', borderWidth: 2, borderColor: farben.bordeaux },
  ich: { position: 'absolute', width: 18, height: 18, borderRadius: 9, backgroundColor: farben.text, borderWidth: 3, borderColor: farben.weiss },
  pin: {
    position: 'absolute', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999, backgroundColor: farben.weiss,
    shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 3, shadowOffset: { width: 0, height: 1 }, elevation: 2,
  },
  pinText: { fontSize: 11, fontWeight: '600', color: farben.text },
  optionen: { padding: 20, gap: 10 },
  option: {
    flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, minHeight: 60,
    backgroundColor: farben.weiss, borderRadius: 16, borderWidth: 1, borderColor: farben.linie,
  },
  optionAktiv: { borderColor: farben.bordeaux, backgroundColor: farben.bordeauxHell },
  punkt: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: farben.linie, backgroundColor: farben.weiss },
  punktAktiv: { borderColor: farben.bordeaux, borderWidth: 6 },
  km: { fontSize: 16, fontWeight: '600', color: farben.text },
  optionText: { fontSize: 13, color: farben.grau, marginTop: 2 },
  fuss: { padding: 20, paddingBottom: 32, backgroundColor: farben.weiss, borderTopWidth: 1, borderTopColor: farben.linie },
  knopf: { height: 52, borderRadius: 14, backgroundColor: farben.bordeaux, alignItems: 'center', justifyContent: 'center' },
  knopfText: { color: farben.weiss, fontSize: 16, fontWeight: '600' },
});
