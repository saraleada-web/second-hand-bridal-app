// Kurze Anleitung nach der Begrüßung: Die App wird leicht ausgegraut, ein Rahmen und ein Pfeil zeigen
// auf die wichtige Stelle. Zum Weitermachen tippt man auf den Kreis in der Mitte des Bildschirms.
// Die Positionen passen zur schwebenden Leiste unten (siehe src/app/(tabs)/_layout.tsx).
import { useEffect, useRef, useState } from 'react';
import { Animated, Modal, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { farben, schrift } from '../theme';
import { AnprobeShow } from './AnprobeShow';
import { PremiumFenster } from './PremiumFenster';

type Ziel = { x: number; y: number; breite: number; hoehe: number };
type Schritt = { titel: string; text: string; ziel: (w: number, h: number, oben: number) => Ziel | null; anprobeShow?: boolean };

// Mitte eines Reiters in der Leiste (5 Reiter: Entdecken, Tipps, Verkaufen, Chat, Profil)
const reiter = (i: number) => (w: number, h: number): Ziel => {
  const innen = w - 32 - 12;
  return { x: 22 + (innen * (i + 0.5)) / 5, y: h - 24 - 34, breite: innen / 5 + 6, hoehe: 62 };
};

const SCHRITTE: Schritt[] = [
  {
    titel: 'Entdecken',
    text: 'Hier stöberst du in allen Brautkleidern, Schuhen und Accessoires. Oben stellst du ein, wie weit du für eine mögliche Anprobe fahren möchtest.',
    ziel: (w, _h, oben) => ({ x: w / 2, y: oben + 34, breite: 190, hoehe: 58 }),
  },
  {
    titel: 'Merken und sammeln',
    text: 'Tippe auf das Herz, um Lieblingsstücke zu speichern. Halte einen Artikel lange gedrückt, um ihn in eine deiner Mappen zu legen.',
    ziel: () => null,
  },
  { titel: 'Verkaufen', text: 'Hier stellst du dein eigenes Brautkleid oder Accessoire ein, in nur wenigen Schritten.', ziel: (w, h) => reiter(2)(w, h) },
  { titel: 'Tipps', text: 'Finde Locations, Fotografen, Floristik und mehr rund um deinen Hochzeitsort.', ziel: (w, h) => reiter(1)(w, h) },
  {
    titel: 'Deine Mappen',
    text: 'Im Profil sammelst du Lieblingsstücke in Mappen. Lege auch gemeinsame Mappen an, in die deine Freundinnen mit hineinlegen. Abgestimmt wird in deiner engeren Auswahl: Teile sie mit Familie und Brautjungfern und stimme selbst mit ab.',
    ziel: (w, h) => reiter(4)(w, h),
  },
  {
    titel: 'Virtuelle Anprobe',
    text: 'Foto hochladen, Kleid, Schuhe, Schleier oder Schmuck wählen und in Sekunden sehen, wie alles an dir aussieht. Mit Premium oder Gold.',
    ziel: () => null,
    anprobeShow: true,
  },
  {
    titel: 'Dein Profil',
    text: 'Hier findest du außerdem deine Anzeigen, die virtuelle Anprobe und alles rund um dein Konto.',
    ziel: (w, h) => reiter(4)(w, h),
  },
];

/** Pfeil, der nach unten zeigt (für oben gedreht) */
function Pfeil() {
  return (
    <Svg width={34} height={56} viewBox="0 0 34 56">
      <Path d="M17 2 C 8 16, 26 30, 17 50" stroke={farben.weiss} strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <Path d="M9 42 L17 52 L25 42" stroke={farben.weiss} strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function Anleitung({ sichtbar, fertig }: { sichtbar: boolean; fertig: () => void }) {
  const { width: w, height: h } = useWindowDimensions();
  const { top } = useSafeAreaInsets();
  const [nr, setNr] = useState(0);
  const puls = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!sichtbar) return;
    setNr(0);
    const schleife = Animated.loop(
      Animated.sequence([
        Animated.timing(puls, { toValue: 1, duration: 900, useNativeDriver: true }),
        Animated.timing(puls, { toValue: 0, duration: 900, useNativeDriver: true }),
      ]),
    );
    schleife.start();
    return () => schleife.stop();
  }, [sichtbar, puls]);

  const schritt = SCHRITTE[nr];
  const ziel = schritt.ziel(w, h, top);
  const zielUnten = ziel ? ziel.y > h / 2 : false;

  const weiter = () => (nr < SCHRITTE.length - 1 ? setNr(nr + 1) : fertig());

  // Die Anprobe-Show steht auf zartem Rosa statt auf Grau, passend zur Marke
  const hell = !!schritt.anprobeShow;
  const [premiumOffen, setPremiumOffen] = useState(false);

  return (
    <Modal visible={sichtbar} transparent animationType="fade" onRequestClose={fertig}>
      <View style={[styles.grau, hell && styles.hellGrund]}>
        {/* Rahmen um die erklärte Stelle */}
        {ziel && (
          <View
            pointerEvents="none"
            style={[styles.rahmen, { left: ziel.x - ziel.breite / 2, top: ziel.y - ziel.hoehe / 2, width: ziel.breite, height: ziel.hoehe }]}
          />
        )}
        {/* Pfeil zur Stelle */}
        {ziel && (
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: ziel.x - 17,
              top: zielUnten ? ziel.y - ziel.hoehe / 2 - 62 : ziel.y + ziel.hoehe / 2 + 6,
              transform: [{ rotate: zielUnten ? '0deg' : '180deg' }],
            }}
          >
            <Pfeil />
          </View>
        )}

        {/* Erklärung und Tipp-Kreis in der Mitte */}
        <View style={styles.mitte} pointerEvents="box-none">
          <Text style={[styles.zaehler, hell && styles.hellGrau]}>{nr + 1} von {SCHRITTE.length}</Text>
          <Text style={[styles.titel, hell && styles.hellTitel]}>{schritt.titel}</Text>
          {nr === 1 && <Text style={styles.herz}>♡</Text>}
          {schritt.anprobeShow && <AnprobeShow />}
          <Text style={[styles.text, hell && styles.hellText]}>{schritt.text}</Text>
          {hell && (
            <Pressable style={styles.cta} onPress={() => setPremiumOffen(true)} accessibilityRole="button">
              <Text style={styles.ctaText}>✨ Hol dir Premium oder Gold und entdecke es an dir</Text>
            </Pressable>
          )}
          <Pressable onPress={weiter} accessibilityRole="button" accessibilityLabel="Weiter">
            <Animated.View style={[styles.tippKreis, hell && styles.hellKreis, { transform: [{ scale: puls.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] }) }] }]}>
              <Text style={[styles.tippText, hell && styles.hellKreisText]}>{nr < SCHRITTE.length - 1 ? 'Weiter' : 'Los geht’s'}</Text>
            </Animated.View>
          </Pressable>
          {nr < SCHRITTE.length - 1 && !hell && <Text style={[styles.tippHinweis, hell && styles.hellGrau]}>Tippen, um fortzufahren</Text>}
        </View>

        <Pressable onPress={fertig} style={[styles.ueberspringen, { top: top + 12 }]} hitSlop={10}>
          <Text style={[styles.ueberspringenText, hell && styles.hellGrau]}>Überspringen</Text>
        </Pressable>
        <PremiumFenster sichtbar={premiumOffen} schliessen={() => setPremiumOffen(false)} grund="anprobe" />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  grau: { flex: 1, backgroundColor: 'rgba(30,20,24,0.55)' },
  rahmen: { position: 'absolute', borderRadius: 32, borderWidth: 2, borderColor: farben.weiss, backgroundColor: 'rgba(255,255,255,0.12)' },
  mitte: { position: 'absolute', left: 32, right: 32, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', gap: 10 },
  zaehler: { fontSize: 12, color: 'rgba(255,255,255,0.8)', fontFamily: schrift.textMittel, letterSpacing: 1 },
  titel: { fontFamily: schrift.titel, fontSize: 30, color: farben.weiss, textAlign: 'center' },
  herz: { fontSize: 34, color: farben.weiss },
  text: { fontSize: 16, lineHeight: 23, color: farben.weiss, textAlign: 'center', fontFamily: schrift.text, maxWidth: 320 },
  tippKreis: {
    width: 92, height: 92, borderRadius: 46, marginTop: 14, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)', borderWidth: 2, borderColor: farben.weiss,
  },
  tippHinweis: { fontSize: 12, color: 'rgba(255,255,255,0.8)', fontFamily: schrift.text },
  tippText: { color: farben.weiss, fontSize: 14, fontFamily: schrift.textMittel },
  cta: { marginTop: 4, paddingVertical: 12, paddingHorizontal: 18, borderRadius: 24, backgroundColor: farben.weiss, borderWidth: 1.5, borderColor: farben.gold },
  ctaText: { color: farben.gold, fontSize: 14, fontFamily: schrift.textMittel, textAlign: 'center' },
  hellGrund: { backgroundColor: 'rgba(249,233,239,0.98)' },
  hellTitel: { color: farben.bordeaux },
  hellText: { color: farben.text },
  hellGrau: { color: farben.grau },
  hellKreis: { backgroundColor: farben.bordeaux, borderColor: farben.bordeaux },
  hellKreisText: { color: farben.weiss },
  ueberspringen: { position: 'absolute', right: 20 },
  ueberspringenText: { color: 'rgba(255,255,255,0.85)', fontSize: 14, fontFamily: schrift.textMittel },
});
