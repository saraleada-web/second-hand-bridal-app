// Marke auswählen: tippen, aus der Liste wählen oder eine neue Marke anlegen.
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAppZustand } from '../appZustand';
import { MARKEN_LISTEN } from '../daten';
import { farben } from '../theme';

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
  // Vorschläge erst beim Tippen, passende Anfänge zuerst
  const vorschlaege = suche
    ? alle
        .filter((m) => m.toLowerCase().includes(suche))
        .sort((a, b) => Number(!a.toLowerCase().startsWith(suche)) - Number(!b.toLowerCase().startsWith(suche)))
        .slice(0, 8)
    : [];
  const klappeOffen = suche !== '' && !exakt;

  return (
    <View style={{ gap: 8 }}>
      <View>
        <TextInput
          value={wert}
          onChangeText={aendern}
          placeholder="Marke eintippen, z. B. Pronovias"
          placeholderTextColor={farben.grau}
          autoCorrect={false}
          style={[styles.eingabe, klappeOffen && styles.eingabeOffen]}
        />
        {klappeOffen && (
          <View style={styles.klappe}>
            {vorschlaege.map((m, i) => (
              <Pressable key={m} onPress={() => aendern(m)} style={[styles.zeile, i > 0 && styles.trenner]}>
                <Text style={styles.zeileText}>{m}</Text>
              </Pressable>
            ))}
            {vorschlaege.length === 0 && !neueErlaubt && (
              <View style={styles.zeile}>
                <Text style={styles.klein}>Keine Marke gefunden</Text>
              </View>
            )}
            {neueErlaubt && (
              <Pressable
                onPress={() => {
                  const name = wert.trim();
                  markeAnlegen(liste, name);
                  aendern(name);
                }}
                style={[styles.zeile, vorschlaege.length > 0 && styles.trenner]}
              >
                <Text style={styles.link}>+ „{wert.trim()}“ als neue Marke anlegen</Text>
              </Pressable>
            )}
          </View>
        )}
      </View>
      {exakt && wert !== '' && (
        <Pressable onPress={() => aendern('')} style={styles.gewaehlt}>
          <Text style={styles.gewaehltText}>Ausgewählt: {wert}</Text>
          <Text style={styles.link}>ändern</Text>
        </Pressable>
      )}
      {wert === '' && neueErlaubt && (
        <Pressable onPress={() => aendern('Unbekannt')} hitSlop={6}>
          <Text style={styles.klein}>Marke nicht bekannt? <Text style={styles.link}>„Unbekannt“ wählen</Text></Text>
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
  eingabeOffen: { borderBottomLeftRadius: 0, borderBottomRightRadius: 0, borderColor: farben.bordeaux },
  klappe: {
    borderWidth: 1, borderTopWidth: 0, borderColor: farben.bordeaux, borderBottomLeftRadius: 12, borderBottomRightRadius: 12,
    backgroundColor: farben.weiss, overflow: 'hidden',
  },
  zeile: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 12 },
  trenner: { borderTopWidth: 1, borderTopColor: farben.flaeche },
  zeileText: { fontSize: 15, color: farben.text },
  klein: { fontSize: 13, color: farben.grau },
  gewaehlt: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 44, paddingHorizontal: 12,
    borderRadius: 12, backgroundColor: farben.bordeauxHell,
  },
  gewaehltText: { fontSize: 14, fontWeight: '600', color: farben.bordeaux },
  link: { color: farben.bordeaux, fontWeight: '600', fontSize: 14 },
});
