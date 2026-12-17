// Das Logo von Happily Reloved: Kleid am Bügel-Ring, darunter oder daneben der Name.
// Die Formen stammen aus branding/happily-reloved-logo.svg.
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { APP_NAME, farben, schrift } from '../theme';

/** Nur das Bildzeichen (Ring mit Bügel und Kleid). */
export function LogoZeichen({ groesse = 40, farbe = farben.gold }: { groesse?: number; farbe?: string }) {
  return (
    <Svg width={groesse} height={groesse * (172 / 154)} viewBox="123 22 154 172" accessibilityLabel={APP_NAME}>
      <Circle cx={200} cy={115} r={74.5} fill="none" stroke={farbe} strokeWidth={2} />
      <Path
        transform="translate(189 25)"
        d="M11 17 C 11 12, 16 11, 16 6.5 C 16 3, 13.5 1, 11 1 C 8.5 1, 6.5 2.6, 6.5 5"
        fill="none" stroke={farbe} strokeWidth={2} strokeLinecap="round"
      />
      <G transform="translate(160 55)" fill="none" stroke={farbe} strokeLinejoin="round" strokeLinecap="round">
        <Path
          d="M29 15 C 31 11.5, 37.5 11.5, 40 17 C 42.5 11.5, 49 11.5, 51 15 C 50 24, 47.5 30, 47 36 C 60 44, 72 70, 77 111 Q 71 107 65 111.5 Q 59 107 53 112 Q 47 107.5 40 112 Q 33 107.5 27 112 Q 21 107 15 111.5 Q 9 107 3 111 C 8 70, 20 44, 33 36 C 32.5 30, 30 24, 29 15 Z"
          strokeWidth={2.2} fill={farbe} fillOpacity={0.07}
        />
        <Path d="M14 64 Q 20.5 69 27 64.5 Q 33.5 69.5 40 65 Q 46.5 69.5 53 64.5 Q 59.5 69 66 64" strokeWidth={1.2} opacity={0.6} />
        <Path d="M7 88 Q 13.5 93 20 88.5 Q 26.5 93.5 33 89 Q 40 94 47 89 Q 53.5 93.5 60 88.5 Q 66.5 93 73 88" strokeWidth={1.2} opacity={0.6} />
        <Path d="M37 38 Q 33 70, 26 111 M43 38 Q 47 70, 54 111" strokeWidth={1.2} opacity={0.6} />
      </G>
    </Svg>
  );
}

/** Quer-Logo für die Kopfzeile: Zeichen links, Name und „Preloved Bridal“ rechts. */
export function LogoQuer() {
  return (
    <View style={styles.quer} accessibilityRole="header">
      <LogoZeichen groesse={38} />
      <View>
        <Text style={styles.name}>{APP_NAME.toUpperCase()}</Text>
        <Text style={styles.zusatz}>PRELOVED BRIDAL</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  quer: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  name: { fontFamily: schrift.logo, fontSize: 19, letterSpacing: 3, color: farben.bordeaux },
  zusatz: { fontFamily: schrift.text, fontSize: 9, letterSpacing: 2.6, color: farben.grau, marginTop: 1 },
});
