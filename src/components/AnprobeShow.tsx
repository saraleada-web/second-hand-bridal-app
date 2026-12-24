// Kleine Diashow für die Anleitung: vom eigenen Foto zur virtuellen Anprobe in wenigen Sekunden.
// Läuft automatisch in Schleife: 1. Dein Foto → 2. Kleid wählen → 3. ✨ Zauber → Ergebnis.
// Bis echte Bilder da sind, zeichnen wir Platzhalter. Echte Bilder einfach über die Props
// `vorher` (eigenes Foto) und `nachher` (Ergebnis der Anprobe) übergeben, z. B. require('../../assets/anprobe-vorher.jpg').
import { useEffect, useRef } from 'react';
import { Animated, Easing, Image, ImageSourcePropType, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { farben, schrift } from '../theme';

const DAUER = 7000; // eine Runde in Millisekunden
const B = 230; // Breite der Bildkarte
const H = 300; // Höhe der Bildkarte

/** Kopf der gezeichneten, erfundenen Person: Haare hinten, Gesicht, Pony */
function Kopf() {
  return (
    <>
      <Path d="M44 30c0-14 8-20 16-20s16 6 16 20c0 10 2 16 4 20-6 2-12 1-14-2H54c-2 3-8 4-14 2 2-4 4-10 4-20z" fill="#6B4A3A" />
      <Circle cx={60} cy={30} r={12} fill="#EBD3C4" />
      <Path d="M48 27c2-9 8-12 12-12s10 3 12 12c-4-4-9-6-12-6s-8 2-12 6z" fill="#6B4A3A" />
      <Circle cx={55.5} cy={30} r={0.9} fill="#5A4036" />
      <Circle cx={64.5} cy={30} r={0.9} fill="#5A4036" />
      <Path d="M56.5 35c2 1.6 5 1.6 7 0" stroke="#B06A6A" strokeWidth={0.9} fill="none" strokeLinecap="round" />
    </>
  );
}

/** Gezeichnete Frau im Alltagsoutfit (Platzhalter für das eigene Foto) */
function Vorher() {
  return (
    <Svg width={B} height={H} viewBox="0 0 120 156">
      <Rect width={120} height={156} fill="#EDE6DF" />
      <Kopf />
      <Path d="M56 43h8v6h-8z" fill="#E9CFC0" />
      <Path d="M40 52c6-4 34-4 40 0l4 40H36z" fill="#C9B8AC" stroke="#8A6F62" strokeWidth={1} />
      <Path d="M38 92h44l-4 60h-14l-4-46-4 46H42z" fill="#7E8CA3" stroke="#5F6B80" strokeWidth={1} />
    </Svg>
  );
}

/** Gezeichnetes Ergebnis: dieselbe Frau im Brautkleid (Platzhalter für das Anprobe-Ergebnis) */
function Nachher() {
  return (
    <Svg width={B} height={H} viewBox="0 0 120 156">
      <Defs>
        <LinearGradient id="satin" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="0.55" stopColor="#F6EFE6" />
          <Stop offset="1" stopColor="#E8DCCB" />
        </LinearGradient>
      </Defs>
      <Rect width={120} height={156} fill="#EDE6DF" />
      {/* Schleier */}
      <Path d="M50 22c-14 18-20 60-22 96 10-8 18-12 32-14l2-80z" fill="#FFFFFF" opacity={0.55} />
      <Kopf />
      <Path d="M56 43h8v8h-8z" fill="#E9CFC0" />
      {/* Brautkleid in A-Linie mit Herzausschnitt */}
      <Path
        d="M46 52c4 3 8 3 14 1 6 2 10 2 14-1l-2 22 22 74c-10 5-24 6-34 6s-24-1-34-6l22-74z"
        fill="url(#satin)"
        stroke={farben.gold}
        strokeWidth={1}
      />
      <Path d="M48 74h24" stroke={farben.goldHell} strokeWidth={1.2} />
      <Path d="M36 112c8 3 16-3 24 0s16 3 24 0" stroke={farben.goldHell} strokeWidth={0.8} fill="none" />
      <Path d="M30 132c10 3 20-3 30 0s20 3 30 0" stroke={farben.goldHell} strokeWidth={0.8} fill="none" />
    </Svg>
  );
}

/** Kleine Kleid-Kachel, die ins Bild fliegt */
function KleidKachel() {
  return (
    <View style={styles.kachel}>
      <Svg width={46} height={58} viewBox="0 0 46 58">
        <Path d="M17 4c2 2 4 2 6 1 2 1 4 1 6-1l-1 12 12 38c-6 3-12 3-17 3s-11 0-17-3l12-38z" fill="#FFFFFF" stroke={farben.gold} strokeWidth={1.2} />
      </Svg>
      <Text style={styles.kachelText}>Dein Kleid</Text>
    </View>
  );
}

type Props = { vorher?: ImageSourcePropType; nachher?: ImageSourcePropType };

export function AnprobeShow({ vorher, nachher }: Props) {
  const t = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const schleife = Animated.loop(Animated.timing(t, { toValue: 1, duration: DAUER, easing: Easing.linear, useNativeDriver: true }));
    schleife.start();
    return () => schleife.stop();
  }, [t]);

  // Zeitplan (Anteile einer Runde)
  const zwischen = (a: number, b: number, c: number, d: number) =>
    t.interpolate({ inputRange: [0, a, b, c, d, 1], outputRange: [0, 0, 1, 1, 0, 0], extrapolate: 'clamp' });
  const vorherSicht = t.interpolate({ inputRange: [0, 0.6, 0.66, 0.97, 1], outputRange: [1, 1, 0, 0, 1] });
  const blitz = t.interpolate({ inputRange: [0, 0.04, 0.08, 0.14, 1], outputRange: [0, 0, 0.9, 0, 0] });
  const kachelX = t.interpolate({ inputRange: [0, 0.22, 0.32, 0.5, 0.58, 1], outputRange: [180, 180, 0, 0, -60, -60] });
  const kachelSicht = zwischen(0.22, 0.3, 0.5, 0.58);
  const glanzX = t.interpolate({ inputRange: [0, 0.46, 0.64, 1], outputRange: [-B, -B, B + 80, B + 80] });
  const glanzSicht = zwischen(0.45, 0.47, 0.63, 0.65);
  const funkeln = zwischen(0.46, 0.52, 0.66, 0.72);
  const nachherSicht = t.interpolate({ inputRange: [0, 0.6, 0.68, 0.97, 1], outputRange: [0, 0, 1, 1, 0] });
  const nachherZoom = t.interpolate({ inputRange: [0, 0.6, 0.75, 1], outputRange: [1.06, 1.06, 1, 1] });

  const etikett = (text: string, a: number, b: number, c: number, d: number) => (
    <Animated.Text style={[styles.etikett, { opacity: zwischen(a, b, c, d) }]}>{text}</Animated.Text>
  );

  return (
    <View style={{ alignItems: 'center', gap: 10 }}>
      <View style={styles.karte}>
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: vorherSicht }]}>
          {vorher ? <Image source={vorher} style={styles.bild} resizeMode="cover" /> : <Vorher />}
        </Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: nachherSicht, transform: [{ scale: nachherZoom }] }]}>
          {nachher ? <Image source={nachher} style={styles.bild} resizeMode="cover" /> : <Nachher />}
        </Animated.View>

        {/* Kamera-Blitz beim Foto */}
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#FFFFFF', opacity: blitz }]} />

        {/* Goldener Glanz, der über das Bild streicht */}
        <Animated.View pointerEvents="none" style={[styles.glanz, { opacity: glanzSicht, transform: [{ translateX: glanzX }, { rotate: '18deg' }] }]} />
        <Animated.Text pointerEvents="none" style={[styles.funken, { opacity: funkeln }]}>✨</Animated.Text>
        <Animated.Text pointerEvents="none" style={[styles.funken, styles.funken2, { opacity: funkeln }]}>✨</Animated.Text>

        {/* Kleid fliegt herein */}
        <Animated.View style={[styles.kachelPlatz, { opacity: kachelSicht, transform: [{ translateX: kachelX }] }]}>
          <KleidKachel />
        </Animated.View>
      </View>

      <View style={styles.etiketten}>
        {etikett('1 · Dein Foto', 0.02, 0.06, 0.2, 0.24)}
        {etikett('2 · Kleid wählen', 0.24, 0.3, 0.44, 0.48)}
        {etikett('3 · ✨ Einen Moment …', 0.48, 0.52, 0.62, 0.66)}
        {etikett('In Sekunden angeprobiert 💍', 0.66, 0.7, 0.94, 0.99)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  karte: {
    width: B,
    height: H,
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: farben.goldHell,
    backgroundColor: '#EDE6DF',
  },
  bild: { width: B, height: H },
  glanz: { position: 'absolute', top: -40, width: 60, height: H + 80, backgroundColor: 'rgba(255,240,210,0.55)' },
  funken: { position: 'absolute', top: 30, right: 28, fontSize: 30 },
  funken2: { top: 190, right: undefined, left: 26, fontSize: 22 },
  kachelPlatz: { position: 'absolute', right: 12, bottom: 12 },
  kachel: {
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 14,
    backgroundColor: farben.weiss,
    borderWidth: 1,
    borderColor: farben.goldHell,
    shadowColor: '#1E1418',
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  kachelText: { fontSize: 11, color: farben.text, fontFamily: schrift.textMittel },
  etiketten: { height: 26, width: B + 60, alignItems: 'center', justifyContent: 'center' },
  etikett: { position: 'absolute', fontSize: 16, color: farben.weiss, fontFamily: schrift.textMittel },
});
