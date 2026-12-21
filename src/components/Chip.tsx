// Ein Auswahl-Knopf ("Chip"), den wir überall wiederverwenden:
// Kategorien, Größen, Zustand, Umkreis ...
import { Pressable, StyleSheet, Text } from 'react-native';
import { farben } from '../theme';
import { AuswahlSymbol, hatSymbol } from './AuswahlSymbol';
import { Glas } from './Glas';

/** symbol: kleines Symbol (Farbtupfer, Stoff, Schuhspitze ...), wenn es zum Text eines passt. Mit false ausschalten. */
/** glas: Knopf in „Liquid Glass“-Optik (z. B. Kategorien in Entdecken) */
type Props = { text: string; aktiv: boolean; onPress: () => void; rund?: boolean; symbol?: boolean; glas?: boolean };

export function Chip({ text, aktiv, onPress, rund = true, symbol = true, glas = false }: Props) {
  const mitSymbol = symbol && hatSymbol(text);
  if (glas) {
    return (
      <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: aktiv }}>
        <Glas
          style={[styles.glasChip, rund ? styles.rund : styles.eckig, mitSymbol && styles.mitSymbol]}
          farbe={aktiv ? 'rgba(185,76,114,0.85)' : undefined}
          interaktiv
        >
          {mitSymbol && <AuswahlSymbol text={text} aktiv={aktiv} />}
          <Text style={[styles.text, aktiv && styles.textAktiv]}>{text}</Text>
        </Glas>
      </Pressable>
    );
  }
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: aktiv }}
      style={[styles.chip, rund ? styles.rund : styles.eckig, mitSymbol && styles.mitSymbol, aktiv && styles.aktiv]}
    >
      {mitSymbol && <AuswahlSymbol text={text} aktiv={aktiv} />}
      <Text style={[styles.text, aktiv && styles.textAktiv]}>{text}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: farben.linie,
    backgroundColor: farben.weiss,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glasChip: { minHeight: 44, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' },
  rund: { borderRadius: 999 },
  mitSymbol: { flexDirection: 'row', gap: 8, paddingLeft: 10 },
  eckig: { borderRadius: 12, minWidth: 60 },
  aktiv: { backgroundColor: farben.bordeaux, borderColor: farben.bordeaux },
  text: { fontSize: 15, fontWeight: '500', color: farben.text },
  textAktiv: { color: farben.weiss },
});
