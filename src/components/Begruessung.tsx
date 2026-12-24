// Begrüßung nach der Registrierung (Text je nach Kaufen/Verkaufen): zwei gefüllte Sektgläser stoßen an, dann ein Glückwunsch-Fenster.
// Im Prototyp gibt es noch keine Registrierung, darum erscheint die Begrüßung einmal nach dem Logo beim App-Start.
// Mit der echten Anmeldung (Supabase) zeigen wir sie genau einmal, direkt nach der Registrierung.
import { useEffect, useRef } from 'react';
import { Animated, Easing, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { farben, schrift } from '../theme';
import type { Rolle } from './Rollenwahl';

// Texte je nach Wahl am Anfang: Käuferin (heiratet bald) oder Verkäuferin (hat schon geheiratet)
const TEXTE: Record<Rolle, { titel: string; absaetze: string[]; knopf: string }> = {
  kaufen: {
    titel: 'Herzlichen Glückwunsch, du heiratest!',
    absaetze: [
      'Schön, dass du da bist. Entdecke liebevoll getragene Brautkleider, Schuhe und Accessoires und finde dein Traumstück zu einem Bruchteil des Neupreises.',
      'Sammle deine Favoriten, teile deine engere Auswahl mit deinen Brautjungfern und lass sie mit abstimmen.',
    ],
    knopf: 'Jetzt stöbern',
  },
  verkaufen: {
    titel: 'Herzlichen Glückwunsch, du hast geheiratet!',
    absaetze: [
      'Dein Brautkleid, deine Brautschuhe oder Accessoires haben dich an deinem großen Tag begleitet. Jetzt dürfen sie eine andere Braut glücklich machen, und ganz nebenbei freut sich dein Sparschwein.',
      'Stelle deine Lieblingsstücke in wenigen Schritten ein und schau zu, wie die ersten Herzen eintrudeln.',
    ],
    knopf: 'Jetzt einstellen',
  },
};

function Sektglas() {
  return (
    <Svg width={70} height={130} viewBox="0 0 60 112">
      <Defs>
        <LinearGradient id="sekt" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#F3DFA6" />
          <Stop offset="1" stopColor="#D9B45E" />
        </LinearGradient>
      </Defs>
      {/* Sekt im Glas */}
      <Path d="M20.6 14 L39.4 14 L37.3 49 Q30 57 22.7 49 Z" fill="url(#sekt)" opacity={0.9} />
      {/* Bläschen */}
      <Circle cx={27} cy={42} r={1.2} fill="#FFFFFF" opacity={0.9} />
      <Circle cx={32} cy={34} r={1} fill="#FFFFFF" opacity={0.9} />
      <Circle cx={29} cy={25} r={0.9} fill="#FFFFFF" opacity={0.9} />
      <Circle cx={34} cy={20} r={0.8} fill="#FFFFFF" opacity={0.9} />
      {/* Glas, Stiel und Fuß */}
      <Path d="M20 4 L40 4 L37.4 50 Q30 59 22.6 50 Z" fill="none" stroke={farben.gold} strokeWidth={1.6} strokeLinejoin="round" />
      <Path d="M30 56 L30 100 M18 104 Q30 98 42 104" fill="none" stroke={farben.gold} strokeWidth={1.6} strokeLinecap="round" />
      <Path d="M23.5 9 L22.5 40" stroke="#FFFFFF" strokeWidth={1.4} strokeLinecap="round" opacity={0.7} />
    </Svg>
  );
}

function Funkeln() {
  const strahlen = [0, 45, 90, 135, 180, 225, 270, 315];
  return (
    <Svg width={70} height={70} viewBox="-35 -35 70 70">
      {strahlen.map((w) => {
        const r = (w * Math.PI) / 180;
        const innen = w % 90 === 0 ? 10 : 13;
        const aussen = w % 90 === 0 ? 28 : 21;
        return (
          <Path
            key={w}
            d={`M${(Math.cos(r) * innen).toFixed(1)} ${(Math.sin(r) * innen).toFixed(1)} L${(Math.cos(r) * aussen).toFixed(1)} ${(Math.sin(r) * aussen).toFixed(1)}`}
            stroke={farben.gold}
            strokeWidth={1.8}
            strokeLinecap="round"
          />
        );
      })}
    </Svg>
  );
}

export function Begruessung({ sichtbar, schliessen, rolle = 'kaufen' }: { sichtbar: boolean; schliessen: () => void; rolle?: Rolle }) {
  const t = TEXTE[rolle];
  const hinein = useRef(new Animated.Value(0)).current; // Gläser kommen von der Seite
  const anstossen = useRef(new Animated.Value(0)).current; // kurzes Kippen beim Anstoßen
  const funkeln = useRef(new Animated.Value(0)).current;
  const karte = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!sichtbar) return;
    [hinein, anstossen, funkeln, karte].forEach((w) => w.setValue(0));
    Animated.sequence([
      Animated.delay(250),
      Animated.timing(hinein, { toValue: 1, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.parallel([
        Animated.sequence([
          Animated.timing(anstossen, { toValue: 1, duration: 140, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          Animated.spring(anstossen, { toValue: 0, friction: 4, tension: 120, useNativeDriver: true }),
        ]),
        Animated.sequence([
          Animated.delay(100),
          Animated.timing(funkeln, { toValue: 1, duration: 260, useNativeDriver: true }),
          Animated.timing(funkeln, { toValue: 2, duration: 500, useNativeDriver: true }),
        ]),
      ]),
      Animated.timing(karte, { toValue: 1, duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, [sichtbar, hinein, anstossen, funkeln, karte]);

  const glas = (seite: -1 | 1) => ({
    transform: [
      { translateX: hinein.interpolate({ inputRange: [0, 1], outputRange: [seite * 180, seite * 26] }) },
      { translateX: anstossen.interpolate({ inputRange: [0, 1], outputRange: [0, -seite * 6] }) },
      { rotate: hinein.interpolate({ inputRange: [0, 1], outputRange: [`${seite * 30}deg`, `${-seite * 14}deg`] }) },
      { rotate: anstossen.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${-seite * 6}deg`] }) },
    ],
    opacity: hinein.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 1] }),
  });

  return (
    <Modal visible={sichtbar} transparent animationType="fade" onRequestClose={schliessen}>
      <View style={styles.hintergrund}>
        <View style={styles.buehne}>
          <Animated.View style={[styles.glas, glas(-1)]}><Sektglas /></Animated.View>
          <Animated.View style={[styles.glas, glas(1)]}><Sektglas /></Animated.View>
          <Animated.View
            style={[
              styles.funkeln,
              {
                opacity: funkeln.interpolate({ inputRange: [0, 1, 2], outputRange: [0, 1, 0] }),
                transform: [{ scale: funkeln.interpolate({ inputRange: [0, 1, 2], outputRange: [0.4, 1, 1.3] }) }],
              },
            ]}
          >
            <Funkeln />
          </Animated.View>
        </View>

        <Animated.View
          style={[
            styles.karte,
            { opacity: karte, transform: [{ translateY: karte.interpolate({ inputRange: [0, 1], outputRange: [30, 0] }) }] },
          ]}
          pointerEvents="box-none"
        >
          <Text style={styles.titel}>{t.titel}</Text>
          {t.absaetze.map((x) => (
            <Text key={x} style={styles.text}>{x}</Text>
          ))}
          <Pressable style={styles.knopf} onPress={schliessen}>
            <Text style={styles.knopfText}>{t.knopf}</Text>
          </Pressable>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  hintergrund: { flex: 1, backgroundColor: farben.weiss, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  buehne: { height: 170, width: 260, alignItems: 'center', justifyContent: 'flex-end' },
  glas: { position: 'absolute', bottom: 0 },
  funkeln: { position: 'absolute', top: -6 },
  karte: {
    width: '100%', maxWidth: 380, backgroundColor: farben.weiss, borderRadius: 22, padding: 22, gap: 12,
    borderWidth: 1, borderColor: farben.linie,
    shadowColor: '#1E1418', shadowOpacity: 0.08, shadowRadius: 18, shadowOffset: { width: 0, height: 6 },
  },
  titel: { fontFamily: schrift.titel, fontSize: 27, lineHeight: 32, color: farben.bordeaux, textAlign: 'center' },
  text: { fontSize: 15, lineHeight: 22, color: farben.text, textAlign: 'center', fontFamily: schrift.text },
  knopf: { height: 52, borderRadius: 14, backgroundColor: farben.bordeaux, alignItems: 'center', justifyContent: 'center', marginTop: 6 },
  knopfText: { color: farben.weiss, fontSize: 16, fontFamily: schrift.textMittel },
});
