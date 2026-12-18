// Marke auswählen: tippen, aus der Liste wählen oder eine neue Marke anlegen.
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAppZustand } from '../appZustand';
import { MARKEN_LISTEN } from '../daten';
import { farben } from '../theme';
import { Chip } from './Chip';

type Props = {
  /** welche Markenliste, siehe markenListenSchluessel() */
  liste: string;
  wert: string;
  aendern: (marke: string) => void;
  /** true: Nutzerin darf eine neue Marke anlegen (beim Einstellen) */
  neueErlaubt?: boolean;
};

export function MarkenAuswahl({ liste, wert, aendern, neueErlaubt }: Props) {
  const { eigeneMarken, markeAnlegen } = useAppZustand();
  const vorgabe = MARKEN_LISTEN[liste] ?? [];
  const eigene = liste === 'Alle' ? Object.values(eigeneMarken).flat() : eigeneMarken[liste] ?? [];
  const alle = [...new Set([...vorgabe, ...eigene])].filter((m) => m !== 'Unbekannt').sort((a, b) => a.localeCompare(b, 'de'));
  alle.push('Unbekannt');

  const suche = wert.trim().toLowerCase();
  const exakt = alle.some((m) => m.toLowerCase() === suche);
  const vorschlaege = suche ? alle.filter((m) => m.toLowerCase().includes(suche)) : alle;

  return (
    <View style={{ gap: 10 }}>
      <TextInput
        value={wert}
        onChangeText={aendern}
        placeholder="Marke suchen, z. B. Pronovias"
        placeholderTextColor={farben.grau}
        autoCorrect={false}
        style={styles.eingabe}
      />
      {!exakt && (
        <View style={styles.liste}>
          {vorschlaege.slice(0, 12).map((m) => (
            <Chip key={m} text={m} aktiv={false} onPress={() => aendern(m)} />
          ))}
          {vorschlaege.length > 12 && <Text style={styles.klein}>… weitertippen, um mehr zu sehen</Text>}
        </View>
      )}
      {exakt && wert !== '' && (
        <Pressable onPress={() => aendern('')} style={styles.gewaehlt}>
          <Text style={styles.gewaehltText}>Ausgewählt: {wert}</Text>
          <Text style={styles.link}>ändern</Text>
        </Pressable>
      )}
      {neueErlaubt && suche !== '' && !exakt && (
        <Pressable
          onPress={() => {
            const name = wert.trim();
            markeAnlegen(liste, name);
            aendern(name);
          }}
          style={styles.neu}
        >
          <Text style={styles.link}>+ „{wert.trim()}“ als neue Marke anlegen</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  eingabe: {
    minHeight: 46, borderWidth: 1, borderColor: farben.linie, borderRadius: 12, paddingHorizontal: 12,
    backgroundColor: farben.weiss, fontSize: 15, color: farben.text,
  },
  liste: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  klein: { fontSize: 12, color: farben.grau, alignSelf: 'center' },
  gewaehlt: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 44, paddingHorizontal: 12,
    borderRadius: 12, backgroundColor: farben.bordeauxHell,
  },
  gewaehltText: { fontSize: 14, fontWeight: '600', color: farben.bordeaux },
  neu: { minHeight: 44, justifyContent: 'center' },
  link: { color: farben.bordeaux, fontWeight: '600', fontSize: 14 },
});
