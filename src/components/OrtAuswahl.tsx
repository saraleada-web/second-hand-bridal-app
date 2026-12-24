// Ort auswählen: tippen, aus der Liste wählen (wie bei der Marke).
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Ort } from '../orte';
import { farben } from '../theme';
import { Chip } from './Chip';

type Props = { orte: Ort[]; wert: Ort | null; aendern: (o: Ort | null) => void; beispiel?: string };

export function OrtAuswahl({ orte, wert, aendern, beispiel = 'Linz' }: Props) {
  const [suche, setSuche] = useState('');

  if (wert) {
    return (
      <View style={styles.gewaehlt}>
        <Text style={styles.gewaehltText}>📍 {wert.name}</Text>
        <Text style={styles.aendern} onPress={() => aendern(null)}>ändern</Text>
      </View>
    );
  }

  const s = suche.trim().toLowerCase();
  // Vorschläge erst beim Tippen, damit die Liste keinen Platz wegnimmt
  const treffer = s ? orte.filter((o) => o.name.toLowerCase().includes(s)).sort((a, b) => Number(!a.name.toLowerCase().startsWith(s)) - Number(!b.name.toLowerCase().startsWith(s))) : [];

  return (
    <View style={{ gap: 10 }}>
      <TextInput
        value={suche}
        onChangeText={setSuche}
        placeholder={`Stadt suchen, z. B. ${beispiel}`}
        placeholderTextColor={farben.grau}
        autoCorrect={false}
        style={styles.eingabe}
      />
      <View style={styles.liste}>
        {treffer.slice(0, 6).map((o) => (
          <Chip key={o.name} text={o.name} aktiv={false} onPress={() => { aendern(o); setSuche(''); }} />
        ))}
        {s !== '' && treffer.length === 0 && <Text style={styles.klein}>Kein Ort gefunden. Probier die nächstgrößere Stadt.</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  eingabe: {
    height: 48, borderRadius: 14, paddingHorizontal: 14, backgroundColor: farben.weiss,
    borderWidth: 1, borderColor: farben.linie, fontSize: 15, color: farben.text,
  },
  liste: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  klein: { fontSize: 13, color: farben.grau },
  gewaehlt: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14, borderRadius: 14,
    backgroundColor: farben.bordeauxHell,
  },
  gewaehltText: { fontSize: 16, fontWeight: '600', color: farben.bordeaux },
  aendern: { fontSize: 14, color: farben.bordeaux, textDecorationLine: 'underline' },
});
