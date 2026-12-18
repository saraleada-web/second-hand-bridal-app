// Ein Auswahl-Knopf ("Chip"), den wir überall wiederverwenden:
// Kategorien, Größen, Zustand, Umkreis ...
import { Pressable, StyleSheet, Text } from 'react-native';
import { farben } from '../theme';
import { AuswahlSymbol, hatSymbol } from './AuswahlSymbol';

/** symbol: kleines Symbol (Farbtupfer, Stoff, Schuhspitze ...), wenn es zum Text eines passt. Mit false ausschalten. */
type Props = { text: string; aktiv: boolean; onPress: () => void; rund?: boolean; symbol?: boolean };

export function Chip({ text, aktiv, onPress, rund = true, symbol = true }: Props) {
  const mitSymbol = symbol && hatSymbol(text);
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
  rund: { borderRadius: 999 },
  mitSymbol: { flexDirection: 'row', gap: 8, paddingLeft: 10 },
  eckig: { borderRadius: 12, minWidth: 60 },
  aktiv: { backgroundColor: farben.bordeaux, borderColor: farben.bordeaux },
  text: { fontSize: 15, fontWeight: '500', color: farben.text },
  textAktiv: { color: farben.weiss },
});
