// "Liquid Glass" wie bei Apple (ab iOS 26): Knöpfe und Leisten aus durchscheinendem, leicht gewölbtem Glas.
// Auf iPhones mit iOS 26 nutzt die App das echte Apple-Glas (expo-glass-effect).
// Auf älteren Geräten und Android ein ähnlicher Ersatz: halbdurchsichtiges Weiß mit hellem Rand.
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { ReactNode } from 'react';
import { ColorValue, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

const ECHTES_GLAS = isLiquidGlassAvailable();

type Props = {
  style?: StyleProp<ViewStyle>;
  /** Färbt das Glas ein (z. B. Pink für den gewählten Knopf) */
  farbe?: ColorValue;
  /** Glas reagiert auf Berührung (leichtes Aufleuchten) */
  interaktiv?: boolean;
  children?: ReactNode;
};

export function Glas({ style, farbe, interaktiv, children }: Props) {
  if (ECHTES_GLAS) {
    return (
      <GlassView style={style} glassEffectStyle="regular" tintColor={farbe} isInteractive={interaktiv} colorScheme="light">
        {children}
      </GlassView>
    );
  }
  return (
    <View style={[styles.ersatz, farbe ? { backgroundColor: farbe } : null, style]}>
      {/* heller Lichtschein oben, damit es gewölbt wirkt */}
      <View pointerEvents="none" style={styles.glanz} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  ersatz: {
    backgroundColor: 'rgba(255,255,255,0.72)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.9)',
    overflow: 'hidden',
    shadowColor: '#2A2326',
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  glanz: {
    position: 'absolute', left: 0, right: 0, top: 0, height: '50%',
    backgroundColor: 'rgba(255,255,255,0.28)',
  },
});
