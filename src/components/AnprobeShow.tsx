// Kleine Diashow für die Anleitung: vom eigenen Foto zur virtuellen Anprobe in wenigen Sekunden.
// Läuft automatisch in Schleife: 1. Dein Foto → 2. Kleid, Schuhe & Co. wählen → 3. ✨ Einen Moment … → Ergebnis.
// Die Bilder zeigen eine erfundene, KI-generierte Person (Sara, 24.12.); Hinweis „KI-generiert“ im Bild.
import { useEffect, useRef } from 'react';
import { Animated, Easing, Image, StyleSheet, Text, View } from 'react-native';
import { farben, schrift } from '../theme';

const VORHER = require('../../assets/anprobe/vorher.jpg');
const KLEID = require('../../assets/anprobe/kleid.jpg');
const NACHHER = require('../../assets/anprobe/nachher.jpg');

const DAUER = 7500; // eine Runde in Millisekunden
const B = 210; // Breite der Bildkarte (Format 2:3)
const H = 315;

export function AnprobeShow() {
  const t = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const schleife = Animated.loop(Animated.timing(t, { toValue: 1, duration: DAUER, easing: Easing.linear, useNativeDriver: true }));
    schleife.start();
    return () => schleife.stop();
  }, [t]);

  // Sichtbar zwischen a–b (einblenden) und c–d (ausblenden)
  const zwischen = (a: number, b: number, c: number, d: number) =>
    t.interpolate({ inputRange: [0, a, b, c, d, 1], outputRange: [0, 0, 1, 1, 0, 0], extrapolate: 'clamp' });

  // 1. Foto mit Kamera-Blitz
  const blitz = t.interpolate({ inputRange: [0, 0.02, 0.05, 0.12, 1], outputRange: [0, 0, 0.9, 0, 0] });
  // 2. Kleid fliegt herein und „springt“ dann ins Bild
  const kleidX = t.interpolate({ inputRange: [0, 0.2, 0.3, 1], outputRange: [160, 160, 0, 0] });
  const kleidZoom = t.interpolate({ inputRange: [0, 0.44, 0.52, 1], outputRange: [1, 1, 0.4, 0.4] });
  const kleidSicht = zwischen(0.2, 0.27, 0.46, 0.52);
  // 3. Wisch-Übergang: das Ergebnis wird von links nach rechts aufgedeckt, ein Glanz läuft an der Kante mit
  const wisch = t.interpolate({ inputRange: [0, 0.5, 0.66, 0.97, 1], outputRange: [-B, -B, 0, 0, -B], extrapolate: 'clamp' });
  const wischGegen = Animated.multiply(wisch, -1);
  const glanzSicht = zwischen(0.49, 0.51, 0.65, 0.67);
  const funkeln = zwischen(0.5, 0.56, 0.72, 0.78);
  // Ergebnis leicht heranzoomen
  const zoom = t.interpolate({ inputRange: [0, 0.66, 0.95, 1], outputRange: [1, 1, 1.05, 1.05] });

  const etikett = (text: string, a: number, b: number, c: number, d: number) => (
    <Animated.Text style={[styles.etikett, { opacity: zwischen(a, b, c, d) }]}>{text}</Animated.Text>
  );

  return (
    <View style={{ alignItems: 'center', gap: 10 }}>
      <View style={styles.karte}>
        <Image source={VORHER} style={styles.bild} />

        {/* Ergebnis, per Wisch von links aufgedeckt */}
        <Animated.View style={[styles.wischRahmen, { transform: [{ translateX: wisch }] }]}>
          <Animated.View style={{ transform: [{ translateX: wischGegen }] }}>
            <Animated.Image source={NACHHER} style={[styles.bild, { transform: [{ scale: zoom }] }]} />
          </Animated.View>
        </Animated.View>

        {/* Glanzkante, die mit dem Wisch läuft */}
        <Animated.View pointerEvents="none" style={[styles.glanz, { opacity: glanzSicht, transform: [{ translateX: Animated.add(wisch, B - 14) }] }]} />

        {/* Kamera-Blitz */}
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#FFFFFF', opacity: blitz }]} />

        <Animated.Text pointerEvents="none" style={[styles.funken, { opacity: funkeln }]}>✨</Animated.Text>
        <Animated.Text pointerEvents="none" style={[styles.funken, styles.funken2, { opacity: funkeln }]}>✨</Animated.Text>

        {/* Kleid-Kachel */}
        <Animated.View style={[styles.kachelPlatz, { opacity: kleidSicht, transform: [{ translateX: kleidX }, { scale: kleidZoom }] }]}>
          <View style={styles.kachel}>
            <Image source={KLEID} style={styles.kleidBild} />
            <Text style={styles.kachelText}>Dein Kleid</Text>
          </View>
        </Animated.View>

        <View style={styles.ki} pointerEvents="none">
          <Text style={styles.kiText}>KI-generiert</Text>
        </View>
      </View>

      <View style={styles.etiketten}>
        {etikett('1 · Lade ein Foto von dir hoch', 0.0, 0.04, 0.18, 0.22)}
        {etikett('2 · Wähle Kleid, Schuhe & Co.', 0.22, 0.26, 0.44, 0.48)}
        {etikett('3 · ✨ Einen Moment …', 0.48, 0.52, 0.64, 0.68)}
        {etikett('In Sekunden angeprobiert 💍', 0.68, 0.72, 0.95, 0.99)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  karte: { width: B, height: H, borderRadius: 22, overflow: 'hidden', borderWidth: 2, borderColor: farben.weiss, backgroundColor: '#EDE6DF', shadowColor: '#B94C72', shadowOpacity: 0.18, shadowRadius: 16, shadowOffset: { width: 0, height: 6 } },
  bild: { width: B, height: H },
  wischRahmen: { position: 'absolute', left: 0, top: 0, width: B, height: H, overflow: 'hidden' },
  glanz: { position: 'absolute', left: 0, top: 0, width: 14, height: H, backgroundColor: 'rgba(255,240,205,0.85)', shadowColor: '#F3D9A4', shadowOpacity: 1, shadowRadius: 12 },
  funken: { position: 'absolute', top: 26, right: 22, fontSize: 28 },
  funken2: { top: 170, right: undefined, left: 20, fontSize: 20 },
  kachelPlatz: { position: 'absolute', right: 10, bottom: 34 },
  kachel: {
    alignItems: 'center',
    gap: 4,
    padding: 6,
    borderRadius: 14,
    backgroundColor: farben.weiss,
    borderWidth: 1,
    borderColor: farben.goldHell,
    shadowColor: '#1E1418',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  kleidBild: { width: 64, height: 96, borderRadius: 8 },
  kachelText: { fontSize: 11, color: farben.text, fontFamily: schrift.textMittel },
  ki: { position: 'absolute', left: 8, bottom: 8, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 8, backgroundColor: 'rgba(30,20,24,0.45)' },
  kiText: { fontSize: 10, color: farben.weiss, fontFamily: schrift.text },
  etiketten: { height: 26, width: B + 130, alignItems: 'center', justifyContent: 'center' },
  etikett: { position: 'absolute', fontSize: 16, color: farben.bordeaux, fontFamily: schrift.textMittel },
});
