// Goldener Ring mit Kleiderhaken wie im Logo. Darin liegt das Foto der Traumfinder-Suche.
import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { farben } from '../theme';

export function BuegelRing({ groesse, children }: { groesse: number; children?: ReactNode }) {
  const hoehe = groesse * 1.2;
  const innen = groesse * 0.88;
  return (
    <View style={{ width: groesse, height: hoehe }}>
      <View style={[styles.innen, { width: innen, height: innen, borderRadius: innen / 2, left: (groesse - innen) / 2, bottom: (groesse - innen) / 2 }]}>
        {children}
      </View>
      <Svg width={groesse} height={hoehe} viewBox="0 0 100 120" fill="none" style={StyleSheet.absoluteFill} pointerEvents="none">
        <Circle cx={50} cy={70} r={48} stroke={farben.gold} strokeWidth={1.6} />
        <Path d="M50 22v-6c0-3 6-3.5 6-8a6 6 0 0 0-12 0" stroke={farben.gold} strokeWidth={1.6} strokeLinecap="round" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  innen: { position: 'absolute', overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: farben.weiss },
});
